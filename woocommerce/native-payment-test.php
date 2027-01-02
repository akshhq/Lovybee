<?php
if (PHP_SAPI!=='cli') exit;
define('ABSPATH',__DIR__);
function add_action(...$args){}
function add_filter(...$args){}
function lovybee_store_mode(){return 'closed';}
function wp_get_environment_type(){return 'production';}
require __DIR__.'/lovybee-native-payment.php';
function ensure($v){if(!$v)throw new RuntimeException('Native payment boundary test failed');}
$order=new class {
    function get_id(){return 14;}
    function get_total(){return '499.50';}
    function get_currency(){return 'INR';}
    function get_order_key(){return 'wc_order_AbcDef0123';}
    function get_customer_id(){return 0;}
    function get_payment_method(){return 'razorpay';}
    function has_status($statuses){return in_array('pending',$statuses,true);}
};
ensure(!lovybee_native_enabled());
ensure(lovybee_native_gateway()===null);
ensure(lovybee_native_paise($order)===49950);
$body=['order_id'=>14,'order_key'=>'wc_order_AbcDef0123','expected_total'=>49950];
ensure(lovybee_native_order_access($order,$body));
foreach(['order_id'=>15,'order_key'=>'wc_order_Invalid123','expected_total'=>49949] as $key=>$value)
    ensure(!lovybee_native_order_access($order,[$key=>$value]+$body));
ensure(!lovybee_native_order_access($order,['expected_total'=>'49950']+$body));
$providerId='order_SyntheticABC1';$paymentId='pay_SyntheticABC123';
$secret='isolated-unit-test-secret';
$sig=hash_hmac('sha256',$providerId.'|'.$paymentId,$secret);
$return=['provider_order'=>$providerId,'payment_id'=>$paymentId,'signature'=>$sig];
ensure(lovybee_native_signature($providerId,$return,$secret));
foreach(['provider_order'=>'order_Another123','payment_id'=>'pay_Another1234','signature'=>str_repeat('a',64)] as $key=>$value)
    ensure(!lovybee_native_signature($providerId,[$key=>$value]+$return,$secret));
ensure(!lovybee_native_signature('order_Other12345',$return,$secret));
$provider=['id'=>$providerId,'currency'=>'INR','amount'=>49950,'receipt'=>'14','status'=>'paid','amount_paid'=>49950,'amount_due'=>0];
$payment=['id'=>$paymentId,'order_id'=>$providerId,'currency'=>'INR','status'=>'captured','amount'=>49950,'amount_refunded'=>0];
ensure(lovybee_native_capture($order,$provider,$payment,$providerId));
foreach(['id'=>'order_Other12345','receipt'=>'15','amount'=>49949,'currency'=>'USD','status'=>'attempted','amount_due'=>1,'amount_paid'=>1] as $key=>$value)
    ensure(!lovybee_native_capture($order,[$key=>$value]+$provider,$payment,$providerId));
foreach(['order_id'=>'order_Other12345','status'=>'authorized','amount'=>49949,'currency'=>'USD','amount_refunded'=>50] as $key=>$value)
    ensure(!lovybee_native_capture($order,$provider,[$key=>$value]+$payment,$providerId));
echo "Native checkout closed mode, ownership, canonical signature, amount, refund, and captured-only checks passed.\n";
