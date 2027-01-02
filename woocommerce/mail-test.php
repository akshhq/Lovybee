<?php
if (PHP_SAPI !== 'cli') exit;
define('ABSPATH', __DIR__);
$callbacks = [];
function add_action($hook,$callback,...$args){$GLOBALS['callbacks'][$hook]=$callback;}
function add_filter($hook,$callback,...$args){$GLOBALS['callbacks'][$hook]=$callback;}
function wp_get_environment_type(){return $GLOBALS['environment'];}
function home_url(){return $GLOBALS['home'];}
function lovybee_store_mode(){return $GLOBALS['mode'];}
function ensure($test){if (!$test) throw new RuntimeException('Mail test failed');}
#[AllowDynamicProperties]
class FakeMailer {
    public $from, $to, $reply, $html, $smtp = false;
    function isSMTP(){$this->smtp=true;}
    function setFrom($address,$name,$auto){$this->from=$address;}
    function clearReplyTos(){$this->reply=[];}
    function addAddress($address,$name){$this->to[]=$address;}
    function addReplyTo($address,$name){$this->reply[]=$address;}
    function isHTML($mode){$this->html=$mode;}
}
require __DIR__.'/lovybee-mail.php';
$environment='production'; $home='https://store.lovybee.com'; $mode='closed';
ensure(!lovybee_contact_mail_ready()); ensure(!lovybee_orders_mail_ready());
ensure($callbacks['pre_wp_mail'](null)===false);
define('LOVYBEE_CONTACT_MAIL_APPROVED',true);
define('LOVYBEE_SUPPORT_MAIL_SECRET','isolated-test-value');
define('LOVYBEE_ORDERS_MAIL_SECRET','isolated-orders-value');
ensure(lovybee_contact_mail_ready()); ensure(!lovybee_orders_mail_ready());
$visitor=['name'=>'Synthetic Visitor','email'=>'visitor@example.test','phone'=>'',
    'enquiryType'=>'General','message'=>"A synthetic request.\nLine two."];
$mailer=new FakeMailer;
lovybee_prepare_contact_mail($mailer,$visitor,'lb_mail_deadbeefdeadbeef');
ensure($mailer->smtp && $mailer->Host==='mail.panchamigrouptechnologies.com' && $mailer->Port===587);
ensure($mailer->SMTPAuth===true && $mailer->SMTPSecure==='tls' && $mailer->SMTPDebug===0);
ensure($mailer->SMTPOptions['ssl']===['verify_peer'=>true,'verify_peer_name'=>true,'allow_self_signed'=>false]);
ensure($mailer->from===LOVYBEE_SUPPORT_ADDRESS && $mailer->Sender===LOVYBEE_SUPPORT_ADDRESS
    && $mailer->Username===LOVYBEE_SUPPORT_ADDRESS && $mailer->to===[LOVYBEE_SUPPORT_ADDRESS]);
ensure($mailer->reply===['visitor@example.test'] && !$mailer->html && str_contains($mailer->Body,'Line two.'));
ensure(!str_contains($mailer->Subject,$visitor['email']));
define('LOVYBEE_MAIL_APPROVED',true);
ensure(!lovybee_orders_mail_ready()); $mode='live'; ensure(lovybee_orders_mail_ready());
$mailer=new FakeMailer; $callbacks['phpmailer_init']($mailer);
ensure($mailer->from===LOVYBEE_ORDERS_ADDRESS && $mailer->Username===LOVYBEE_ORDERS_ADDRESS
    && $mailer->Sender===LOVYBEE_ORDERS_ADDRESS && $mailer->reply===[LOVYBEE_SUPPORT_ADDRESS]);
ensure($callbacks['pre_wp_mail'](null)===null);
$environment='staging';
ensure(!lovybee_contact_mail_ready() && !lovybee_orders_mail_ready());
$mailer=new FakeMailer; $callbacks['phpmailer_init']($mailer); ensure(!$mailer->smtp);
ensure($callbacks['pre_wp_mail'](null)===null); // Independent staging sink, not real Mailcow.
$environment='production'; $home='https://wrong.example.test';
ensure(!lovybee_contact_mail_ready() && !lovybee_orders_mail_ready());
echo "Mailcow transport, TLS, fixed recipients, reply routing, closed checkout and production guards verified.\n";
