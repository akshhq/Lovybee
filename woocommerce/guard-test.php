<?php
if (PHP_SAPI !== 'cli') exit;
define('ABSPATH', __DIR__);
$callbacks=[];
function add_filter($hook, $callback, ...$args) {
    global $callbacks;
    $callbacks[$hook]=$callback;
}
function apply_filters($name,$value,$order) {
    global $callbacks, $proof;
    if ($name==='lovybee_reconciled_payment') return $proof;
    return $callbacks[$name]($value,$order);
}
function add_action(...$args) {}
function wp_get_environment_type(){ return 'production'; }
function home_url(){ return 'https://store.lovybee.com'; }
require __DIR__.'/lovybee-guard.php';
function ensure($pass){ if (!$pass) throw new RuntimeException('Guard test failed'); }
$order = new class {
    function get_total(){return '499.50';}
    function get_id(){return 12;}
    function get_currency(){return 'INR';}
    function is_paid(){return true;}
    function has_status($status){return true;}
    function get_transaction_id(){return 'synthetic-payment';}
    function get_payment_method(){return 'razorpay';}
    function get_total_refunded(){return 0;}
    function get_shipping_postcode(){return '111111';}
};
$proof=['mode'=>'live','status'=>'captured','currency'=>'INR','woo_id'=>12,
    'payment_id'=>'synthetic-payment','order_verified'=>true,'amount_refunded'=>0,'amount'=>49950];
ensure(lovybee_store_mode()==='closed');
ensure($callbacks['wp_robots'](['index'=>true,'follow'=>true])===['noindex'=>true,'nofollow'=>true]);
ensure($callbacks['wp_headers'](['Vary'=>'Origin'])===['Vary'=>'Origin','X-Robots-Tag'=>'noindex, nofollow']);
ensure($callbacks['woocommerce_structured_data_product'](['@type'=>'Product'])===[]);
ensure(!lovybee_reserve_dispatch($order,[]));
ensure(lovybee_capture_matches($order,$proof));
foreach(['mode'=>'test','status'=>'authorized','currency'=>'USD','woo_id'=>13,'payment_id'=>'wrong',
    'order_verified'=>false,'amount_refunded'=>1,'amount'=>49949] as $key=>$value) {
    ensure(!lovybee_capture_matches($order,[$key=>$value]+$proof));
}
ensure($callbacks['woocommerce_available_payment_gateways'](['razorpay'=>1])===[]);
ensure($callbacks['pre_wp_mail'](null)===false);
// Everything below is a PHP CLI simulation with no DB, network, WordPress or gateway.
define('LOVYBEE_STORE_MODE','live');
ensure(lovybee_store_mode()==='closed');
ensure($callbacks['wp_robots'](['index'=>true,'follow'=>true])===['noindex'=>true,'nofollow'=>true]);
ensure($callbacks['wp_headers'](['Vary'=>'Origin'])===['Vary'=>'Origin','X-Robots-Tag'=>'noindex, nofollow']);
ensure($callbacks['woocommerce_structured_data_product'](['@type'=>'Product'])===[]);
define('LOVYBEE_LAUNCH_APPROVED',true);
ensure($callbacks['woocommerce_available_payment_gateways'](['razorpay'=>1,'cod'=>1])===['razorpay'=>1]);
$parcel=['order_id'=>12,'grams'=>110,'length_mm'=>55,'width_mm'=>50,'height_mm'=>30,
    'serviceable'=>true,'approved'=>true,'rate_verified'=>true];
ensure(!lovybee_reserve_dispatch($order,$parcel));
define('LOVYBEE_DISPATCH_APPROVED',true);
$wpdb=new class {
    public $options='simulated';
    public $seen=[];
    function prepare($query,$key){return $key;}
    function query($key){
        if(isset($this->seen[$key]))return 0;
        $this->seen[$key]=true;
        return 1;
    }
};
foreach(['grams'=>0,'serviceable'=>false,'rate_verified'=>false,'approved'=>false,'order_id'=>13] as $key=>$bad)
    ensure(!lovybee_reserve_dispatch($order,[$key=>$bad]+$parcel));
$proof['status']='failed';
ensure(!lovybee_reserve_dispatch($order,$parcel));
$proof['status']='captured';
ensure(lovybee_reserve_dispatch($order,$parcel));
ensure(!lovybee_reserve_dispatch($order,$parcel));
echo "Closed store, payment evidence and single dispatch reservation checks passed.\n";
