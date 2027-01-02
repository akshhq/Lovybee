"""Real loopback STARTTLS + AUTH + SMTP DATA acceptance. No production email.
Usage: python scripts/test-contact-smtp.py path/to/php path/to/phpmailer/src
Requires Python cryptography and PHP openssl extension.
"""
from datetime import datetime, timedelta, timezone
from email import policy
from email.parser import BytesParser
from pathlib import Path
import base64
import ipaddress
import socketserver
import ssl
import subprocess
import sys
import tempfile
import threading
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.x509.oid import NameOID

PHP = Path(sys.argv[1]).resolve()
SOURCE = Path(sys.argv[2]).resolve()
ROOT = Path(__file__).resolve().parents[1]

PHP_TEST = r"""
<?php
define('ABSPATH', __DIR__.'/');
define('LOVYBEE_CONTACT_ORIGIN','https://lovybee.com');
define('LOVYBEE_CONTACT_MAIL_APPROVED',true);
define('LOVYBEE_SUPPORT_MAIL_SECRET','synthetic-only');
function wp_get_environment_type(){return 'production';}
function home_url(){return 'https://store.lovybee.com';}
function wp_salt(){return 'isolated-tests';}
function add_action(...$args){}
function add_filter(...$args){}
function get_transient($key){return $GLOBALS['cache'][$key]??false;}
function set_transient($key,$value,$ttl){$GLOBALS['cache'][$key]=$value;}
function add_option($key,$value,$base,$autoload){if(isset($GLOBALS['lock'][$key]))return false;$GLOBALS['lock'][$key]=$value;return true;}
function delete_option($key){unset($GLOBALS['lock'][$key]);}
class WP_REST_Response {function __construct(public $data,public $status){}}
class Request {
  function __construct(public $data, public $origin='https://lovybee.com'){}
  function get_body(){return json_encode($this->data);}
  function get_header($key){return $key==='origin'?$this->origin:'application/json';}
}
require $argv[1].'/PHPMailer.php';
require $argv[1].'/SMTP.php';
require $argv[1].'/Exception.php';
require $argv[2].'/woocommerce/lovybee-mail.php';
require $argv[2].'/woocommerce/lovybee-contact.php';
// Inject only the loopback transport destination and trusted test CA. Production plugin
// constructs the same PHPMailer message/config; no real backend or real mailbox is accessed.
function apply_filters($filter,$previous,$data,$key){
  global $argv;
  $mailer=new \PHPMailer\PHPMailer\PHPMailer(true);
  lovybee_prepare_contact_mail($mailer,$data,$key);
  if ($mailer->Host !== 'mail.panchamigrouptechnologies.com' || $mailer->Port !== 587) throw new Exception('wrong production transport');
  $mailer->Host='127.0.0.1';
  $mailer->Port=(int)$argv[3];
  $mailer->SMTPOptions['ssl']['cafile']=$argv[4];
  return $mailer->send();
}
$valid=['name'=>'Synthetic Visitor','email'=>'visitor@example.test','phone'=>'+1 202 555 0142',
'enquiryType'=>'Custom 3D Creation','message'=>"Request a lamp.\nDimensions - 100 mm\nQuantity - 2"];
function status($expected,$data,$origin='https://lovybee.com'){
  $response=lovybee_contact_submit(new Request($data,$origin));
  if($response->status!==$expected || $response->data['accepted']!==($expected===202)) throw new Exception('unexpected response '.$response->status);
}
status(403,$valid,'https://bad.example.test');
status(422,['email'=>'not-an-email']+$valid);
status(202,$valid);
status(202,$valid);
status(503,['message'=>'Delivery failure request']+$valid);
status(202,['message'=>'Delivery failure request']+$valid);
echo "Endpoint validation, duplicate suppression, SMTP rejection and retry passed.\n";
"""

class SMTP(socketserver.StreamRequestHandler):
    def line(self, value):
        self.wfile.write(value.encode("ascii") + b"\r\n")
    def handle(self):
        encrypted = False
        authenticated = False
        mail = None
        recipients = []
        self.line("220 localhost synthetic SMTP")
        while True:
            line = self.rfile.readline(65536).strip()
            if not line:
                return
            command = line.upper()
            if command.startswith(b"EHLO"):
                self.line("250-localhost")
                self.line("250 AUTH LOGIN" if encrypted else "250 STARTTLS")
            elif command == b"STARTTLS":
                self.line("220 Start TLS")
                self.connection = self.server.context.wrap_socket(self.connection, server_side=True)
                self.rfile = self.connection.makefile("rb")
                self.wfile = self.connection.makefile("wb", buffering=0)
                encrypted = True
            elif command.startswith(b"AUTH LOGIN"):
                assert encrypted
                self.line("334 VXNlcm5hbWU6")
                assert base64.b64decode(self.rfile.readline().strip()) == b"support@lovybee.com"
                self.line("334 UGFzc3dvcmQ6")
                assert base64.b64decode(self.rfile.readline().strip()) == b"synthetic-only"
                authenticated = True
                self.line("235 authenticated")
            elif command.startswith(b"MAIL FROM:"):
                assert encrypted and authenticated
                mail = line.split(b"<",1)[1].split(b">",1)[0]
                recipients = []
                self.line("250 OK")
            elif command.startswith(b"RCPT TO:"):
                recipients.append(line.split(b"<",1)[1].split(b">",1)[0])
                self.line("250 OK")
            elif command == b"DATA":
                self.line("354 end with dot")
                chunks = []
                while True:
                    chunk = self.rfile.readline()
                    if chunk in (b".\r\n", b""):
                        break
                    chunks.append(chunk[1:] if chunk.startswith(b"..") else chunk)
                assert mail == b"support@lovybee.com"
                assert recipients == [b"support@lovybee.com"]
                msg = BytesParser(policy=policy.default).parsebytes(b"".join(chunks))
                assert msg["Reply-To"].addresses[0].addr_spec == "visitor@example.test"
                assert msg["From"].addresses[0].addr_spec == "support@lovybee.com"
                assert msg.get_content_type() == "text/plain"
                count = len(self.server.messages)
                self.server.messages.append(msg)
                self.line("451 synthetic rejection" if count == 1 else "250 accepted")
            elif command == b"RSET":
                self.line("250 OK")
            elif command == b"QUIT":
                self.line("221 bye")
                return
            else:
                self.line("500 unsupported command")


def cert_pair(folder):
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "127.0.0.1")])
    now = datetime.now(timezone.utc)
    cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name)
            .public_key(key.public_key()).serial_number(x509.random_serial_number())
            .not_valid_before(now - timedelta(minutes=1)).not_valid_after(now + timedelta(days=1))
            .add_extension(x509.SubjectAlternativeName([x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]), critical=False)
            .add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
            .sign(key, hashes.SHA256()))
    cert_path, key_path = folder/"local-cert.pem", folder/"local-key.pem"
    cert_path.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    key_path.write_bytes(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    return cert_path, key_path

with tempfile.TemporaryDirectory(prefix="lovybee-smtp-") as folder:
    folder = Path(folder)
    cert, key = cert_pair(folder)
    runner = folder/"run.php"
    runner.write_text(PHP_TEST.strip(), encoding="utf-8")
    with socketserver.ThreadingTCPServer(("127.0.0.1",0),SMTP) as server:
        server.daemon_threads = True
        server.messages = []
        server.context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        server.context.load_cert_chain(cert, key)
        worker=threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            flags = ["-d",f"extension_dir={PHP.parent/'ext'}","-d","extension=openssl"] if sys.platform == "win32" else []
            subprocess.run([str(PHP),*flags,str(runner),str(SOURCE),str(ROOT),str(server.server_address[1]),str(cert)],check=True,timeout=45)
            assert len(server.messages)==3, len(server.messages)
            assert "Quantity - 2" in server.messages[0].get_content()
            assert "Delivery failure request" in server.messages[2].get_content()
            print("PASS: loopback TLS + AUTH; fixed sender/recipient, customer Reply-To, custom details, rejection/retry and deduplication.")
        finally:
            server.shutdown()
