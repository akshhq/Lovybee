<?php
/**
 * Plugin Name: LovyBee same-site payment adapter
 * Requires WooCommerce and the official Razorpay Standard Checkout gateway.
 * Independent approval lock; no keys in this file. Woo and the gateway own orders/webhooks.
 */
defined('ABSPATH') || exit;

function lovybee_native_enabled(): bool {
    return function_exists('lovybee_store_mode') && lovybee_store_mode() !== 'closed'
        && defined('LOVYBEE_NATIVE_CHECKOUT_APPROVED') && LOVYBEE_NATIVE_CHECKOUT_APPROVED === true;
}
function lovybee_native_origin(): string {
    return wp_get_environment_type()==='production' ? 'https://lovybee.com' : 'https://staging.lovybee.com';
}
function lovybee_native_gateway() {
    if (!lovybee_native_enabled() || !function_exists('WC') || !WC()) return null;
    $gateway=WC()->payment_gateways()->payment_gateways()['razorpay'] ?? null;
    if (!$gateway || !is_a($gateway,'WC_Razorpay') || $gateway->enabled!=='yes') return null;
    foreach (['getSetting','getDefaultCheckoutArguments','generate_razorpay_form','getRazorpayApiInstance'] as $method) {
        if (!is_callable([$gateway,$method])) return null;
    }
    $key=$gateway->getSetting('key_id');
    if (!is_string($key) || !preg_match(lovybee_store_mode()==='live'?'/^rzp_live_[A-Za-z0-9]{8,80}$/D':'/^rzp_test_[A-Za-z0-9]{8,80}$/D',$key)
        || !is_string($gateway->getSetting('key_secret')) || strlen($gateway->getSetting('key_secret'))<8
        || $gateway->getSetting('payment_action')!=='capture' || $gateway->getSetting('route_enable')==='yes'
        || (function_exists('is1ccEnabled') && is1ccEnabled())) return null;
    return $gateway;
}
function lovybee_native_paise($order): int {
    if ($order->get_currency()!=='INR' || !preg_match('/^([0-9]{1,10})(?:\.([0-9]{1,2}))?$/D',(string)$order->get_total(),$m)) return 0;
    return ((int)$m[1])*100+(int)str_pad($m[2]??'',2,'0');
}
function lovybee_native_order_access($order,array $body): bool {
    return $order && is_int($body['order_id']??null) && $body['order_id']===$order->get_id()
        && is_string($body['order_key']??null) && preg_match('/^wc_order_[A-Za-z0-9]{8,80}$/D',$body['order_key'])
        && hash_equals($order->get_order_key(),$body['order_key'])
        && $order->get_customer_id()===0 && $order->get_payment_method()==='razorpay'
        && $order->has_status(['pending','on-hold','processing','completed'])
        && is_int($body['expected_total']??null) && $body['expected_total']===lovybee_native_paise($order)
        && $body['expected_total']>0;
}
function lovybee_native_signature(string $storedId,array $body,string $secret): bool {
    return preg_match('/^order_[A-Za-z0-9]{8,80}$/D',$storedId)
        && is_string($body['provider_order']??null) && hash_equals($storedId,$body['provider_order'])
        && is_string($body['payment_id']??null) && preg_match('/^pay_[A-Za-z0-9]{8,80}$/D',$body['payment_id'])
        && is_string($body['signature']??null) && preg_match('/^[a-f0-9]{64}$/D',$body['signature'])
        && hash_equals(hash_hmac('sha256',$storedId.'|'.$body['payment_id'],$secret),$body['signature']);
}
function lovybee_native_provider_order($order,$provider,string $id): bool {
    return ($provider['id']??null)===$id && ($provider['currency']??null)==='INR'
        && ($provider['amount']??null)===lovybee_native_paise($order)
        && ($provider['receipt']??null)===(string)$order->get_id();
}
function lovybee_native_capture($order,$provider,$payment,string $id): bool {
    return lovybee_native_provider_order($order,$provider,$id) && ($provider['status']??null)==='paid'
        && ($provider['amount_paid']??null)===lovybee_native_paise($order)
        && ($provider['amount_due']??null)===0 && ($payment['order_id']??null)===$id
        && ($payment['currency']??null)==='INR' && ($payment['status']??null)==='captured'
        && ($payment['amount']??null)===lovybee_native_paise($order) && ($payment['amount_refunded']??null)===0
        && is_string($payment['id']??null) && preg_match('/^pay_[A-Za-z0-9]{8,80}$/D',$payment['id']);
}
function lovybee_native_error(int $status=503) {
    return new WP_Error('lovybee_payment_unavailable','Unable to confirm secure payment. Do not retry if charged.',['status'=>$status]);
}
function lovybee_native_request($request) {
    if ($request->get_header('origin')!==lovybee_native_origin()) return lovybee_native_error(403);
    $gateway=lovybee_native_gateway();
    if (!$gateway) return lovybee_native_error();
    if (strlen($request->get_body())>4096 || !str_starts_with(strtolower((string)$request->get_header('content-type')),'application/json'))
        return lovybee_native_error(400);
    $body=$request->get_json_params();
    if (!is_array($body) || !is_int($body['order_id']??null) || $body['order_id']<=0 ||
        !in_array($body['action']??null,['prepare','verify','status'],true)) return lovybee_native_error(400);
    $order=wc_get_order($body['order_id']);
    if (!lovybee_native_order_access($order,$body)) return lovybee_native_error(403);
    $lock='lovybee_native_order_'.$order->get_id();
    if (!add_option($lock,time(),'','no')) return lovybee_native_error(409);
    try {
        $rate='lovybee_native_rate_'.$order->get_id();
        $count=(int)get_transient($rate);
        if ($count>=15) return lovybee_native_error(429);
        set_transient($rate,$count+1,60);
        $order=wc_get_order($body['order_id']);
        if (!lovybee_native_order_access($order,$body)) return lovybee_native_error(403);
        $api=$gateway->getRazorpayApiInstance();
        $args=$gateway->getDefaultCheckoutArguments($order);
        $id=$args['order_id']??'';
        if ($body['action']==='prepare') {
            if ($order->is_paid() || !$order->needs_payment()) return lovybee_native_error(409);
            // The official gateway creates/reuses the provider order, its binding and webhook record.
            // Its HTML / redirect is deliberately not used or returned.
            if (!$id) {
                // Never repeat an ambiguous creation request. Operator review is safer than a duplicate charge.
                if ($order->get_meta('_lovybee_prepare_started')) return lovybee_native_error(409);
                $order->update_meta_data('_lovybee_prepare_started',time());
                $order->save();
                $gateway->generate_razorpay_form($order->get_id());
                $order=wc_get_order($body['order_id']);
                $args=$gateway->getDefaultCheckoutArguments($order);
                $id=$args['order_id']??'';
            }
            if (!is_string($id)||!preg_match('/^order_[A-Za-z0-9]{8,80}$/D',$id)) return lovybee_native_error();
            $provider=$api->order->fetch($id);
            if (!lovybee_native_provider_order($order,$provider,$id) || !in_array($provider['status']??null,['created','attempted'],true)
                || ($provider['amount_paid']??null)!==0 || ($provider['amount_due']??null)!==lovybee_native_paise($order)) return lovybee_native_error(409);
            // An authorized payment may still capture. Do not open a second collection attempt.
            foreach (($provider->payments()['items']??[]) as $transaction) {
                if (in_array($transaction['status']??null,['authorized','captured'],true)) return lovybee_native_error(409);
            }
            return new WP_REST_Response(['key'=>$gateway->getSetting('key_id'),'provider_order'=>$id,'amount'=>lovybee_native_paise($order),'currency'=>'INR'],200);
        }
        if (!is_string($id)||!preg_match('/^order_[A-Za-z0-9]{8,80}$/D',$id)) return lovybee_native_error(409);
        $provider=$api->order->fetch($id);
        if (!lovybee_native_provider_order($order,$provider,$id)) return lovybee_native_error(409);
        if ($body['action']==='verify') {
            if (!lovybee_native_signature($id,$body,$gateway->getSetting('key_secret'))) return lovybee_native_error(403);
            $candidates=[$api->payment->fetch($body['payment_id'])];
        } else {
            $candidates=$provider->payments()['items']??[];
        }
        foreach ($candidates as $payment) {
            if (!lovybee_native_capture($order,$provider,$payment,$id)) continue;
            // Payment can also have been reconciled by the official signed webhook; never overwrite a different transaction.
            if ($order->get_transaction_id() && $order->get_transaction_id()!==$payment['id']) return lovybee_native_error(409);
            if (!$order->is_paid()) $order->payment_complete($payment['id']);
            $order=wc_get_order($order->get_id());
            if (!$order->is_paid() || $order->get_transaction_id()!==$payment['id'] || !$order->has_status(['processing','completed']))
                return lovybee_native_error();
            return new WP_REST_Response(['status'=>'captured','amount'=>lovybee_native_paise($order),'currency'=>'INR'],200);
        }
        return new WP_REST_Response(['status'=>'pending'],200);
    } catch (Throwable $e) {
        // No exception text, keys, order credentials or customer details in HTTP responses.
        return lovybee_native_error();
    } finally {
        delete_option($lock);
    }
}
add_action('rest_api_init',static function(){
    register_rest_route('lovybee/v1','/payment-status',[
        'methods'=>'GET','permission_callback'=>'__return_true',
        'callback'=>static function($request){
            return new WP_REST_Response(['available'=>$request->get_header('origin')===lovybee_native_origin()&&lovybee_native_gateway()!==null],200);
        }
    ]);
    register_rest_route('lovybee/v1','/payment',[
        'methods'=>'POST','permission_callback'=>'__return_true','callback'=>'lovybee_native_request'
    ]);
});
// Fulfilment must reconcile provider state independently; no browser-only paid flag.
add_filter('lovybee_reconciled_payment',static function($previous,$order){
    try {
        if (lovybee_store_mode()!=='live'||$order->get_payment_method()!=='razorpay'||$order->get_customer_id()!==0||!$order->get_transaction_id()) return $previous;
        $gateway=lovybee_native_gateway(); if (!$gateway) return $previous;
        $args=$gateway->getDefaultCheckoutArguments($order); $id=$args['order_id']??'';
        if (!is_string($id)||!preg_match('/^order_[A-Za-z0-9]{8,80}$/D',$id)) return null;
        $api=$gateway->getRazorpayApiInstance(); $provider=$api->order->fetch($id); $payment=$api->payment->fetch($order->get_transaction_id());
        if (!lovybee_native_capture($order,$provider,$payment,$id)) return null;
        return ['mode'=>'live','status'=>'captured','currency'=>'INR','woo_id'=>$order->get_id(),
            'payment_id'=>$payment['id'],'order_verified'=>true,'amount_refunded'=>0,'amount'=>lovybee_native_paise($order)];
    } catch(Throwable $e) {return null;}
},20,2);

// Guest Store API mutation throttle. Dedicated Woo site only; never trust arbitrary
// forwarded client-IP headers. Review the effective address behind site's proxy.
add_filter('woocommerce_store_api_rate_limit_options',static function($options){
    if (!lovybee_native_enabled()) return $options;
    return ['enabled'=>true,'proxy_support'=>false,'limit'=>50,'seconds'=>10];
});
