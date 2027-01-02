<?php
if (PHP_SAPI!=='cli') exit;
define('ABSPATH',__DIR__);
define('LOVYBEE_CONTACT_ORIGIN','https://staging.lovybee.com');
function wp_get_environment_type(){return 'staging';}
function wp_salt(){return 'isolated';}
function lovybee_contact_mail_ready(){return $GLOBALS['ready']??false;}
function add_action(...$args){}
function add_filter(...$args){}
function set_transient($key,$v,$ttl){$GLOBALS['cache'][$key]=$v;}
function add_option($key,$value,$deprecated,$autoload){if(isset($GLOBALS['locks'][$key]))return false;$GLOBALS['locks'][$key]=$value;return true;}
function delete_option($key){unset($GLOBALS['locks'][$key]);}
function get_transient($key){return $GLOBALS['cache'][$key]??false;}
function apply_filters(...$args){$GLOBALS['calls']++;return $GLOBALS['accept'];}
class WP_REST_Response {function __construct(public $data,public $status){}}
class Request {
    function __construct(public $data, public $origin=LOVYBEE_CONTACT_ORIGIN){}
    function get_body(){return json_encode($this->data);}
    function get_header($key){return $key==='origin'?$this->origin:'application/json';}
}
require __DIR__.'/lovybee-contact.php';
$valid=['name'=>'Synthetic Visitor','email'=>'person@example.test','enquiryType'=>'General','message'=>'Product question'];
$accept=false;$calls=0;$checks=0;$ready=false;
function status_check($ready, $origin, $code, $enabled) {
    $GLOBALS['ready']=$ready;
    $res=lovybee_contact_status(new Request([], $origin));
    if ($res->status!==$code || $res->data!==['enabled'=>$enabled] || $GLOBALS['calls']!==0)
        throw new Exception('readiness probe must not send mail');
    $GLOBALS['checks']++;
}
status_check(false,LOVYBEE_CONTACT_ORIGIN,200,false);
status_check(true,LOVYBEE_CONTACT_ORIGIN,200,true);
status_check(true,'https://invalid.example',403,false);
function check($status,$changes=[],$origin=LOVYBEE_CONTACT_ORIGIN){
    global $valid,$checks;
    $res=lovybee_contact_submit(new Request($changes+$valid,$origin));
    if ($res->status!==$status || $res->data['accepted']!==($status===202)) throw new Exception("contact gate");
    $checks++;
}
check(403,[],'https://invalid.example');
check(422,['email'=>'']);check(422,['phone'=>'123']);check(422,['website'=>'spam']);
check(400,['recipient'=>'x']);check(413,['message'=>str_repeat('x',17000)]);
check(503);
if (!empty($GLOBALS['locks'])) throw new Exception("lock released after failed send");
$accept=true;check(202);check(202);
if($calls!==2)throw new Exception("duplicate");
check(202);check(202);check(429);
echo "PASS $checks contact checks including retry and deduplication\n";
