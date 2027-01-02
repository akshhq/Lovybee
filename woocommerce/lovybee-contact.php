<?php
/**
 * Plugin Name: LovyBee contact
 * Disabled until an exact frontend origin and a server-side acceptor are configured.
 */
defined('ABSPATH') || exit;

function lovybee_contact_origin() {
    $origin = defined('LOVYBEE_CONTACT_ORIGIN') ? LOVYBEE_CONTACT_ORIGIN : '';
    $expected = wp_get_environment_type() === 'production'
        ? 'https://lovybee.com' : 'https://staging.lovybee.com';
    return $origin === $expected ? $origin : '';
}

// Readiness probe: reveals no config, credentials, user data or SMTP details.
function lovybee_contact_status($request) {
    $origin = lovybee_contact_origin();
    if (!$origin || $request->get_header('origin') !== $origin)
        return new WP_REST_Response(['enabled'=>false],403);
    $enabled = function_exists('lovybee_contact_mail_ready') && lovybee_contact_mail_ready();
    return new WP_REST_Response(['enabled'=>$enabled],200);
}

function lovybee_contact_submit($request) {
    $fail = static fn($code) => new WP_REST_Response(['accepted'=>false], $code);
    $origin = lovybee_contact_origin();
    if (!$origin || $request->get_header('origin') !== $origin) return $fail(403);
    if (!preg_match('~^application/json(?:;|$)~i', (string)$request->get_header('content-type'))) return $fail(415);
    if (strlen($request->get_body()) > 16384) return $fail(413);
    $data = json_decode($request->get_body(),true,4);
    if (!is_array($data) || array_diff(array_keys($data),['name','email','phone','message','enquiryType','website'])) return $fail(400);
    foreach ($data as $key=>$value) {
        if (!is_string($value) || str_contains($value,"\0")) return $fail(400);
        $data[$key] = trim($value);
    }
    $phone = $data['phone'] ?? '';
    $message = $data['message'] ?? '';
    $name = $data['name'] ?? '';
    if (!empty($data['website']) || strlen($name)<2 || strlen($name)>120 || preg_match('/[\r\n]/',$name)
        || strlen($data['email']??'')>254 || !filter_var($data['email']??'',FILTER_VALIDATE_EMAIL)
        || ($phone!=='' && (!preg_match('/^[+0-9 ()-]{7,18}$/D',$phone) || !preg_match('/^\d{7,15}$/D',preg_replace('/\D/','',$phone))))
        || !in_array($data['enquiryType']??'', ['Product Question','Custom 3D Creation','Wholesale / Gifting','Collaboration','General'],true)
        || strlen($message)<10 || strlen($message)>11000 || preg_match_all('~https?://~i',$message)>3) return $fail(422);
    // No client-supplied recipient, HTML, attachments or mail headers.
    unset($data['website']);
    ksort($data);
    $rate = 'lb_limit_'.hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'unknown',wp_salt());
    $count = (int)get_transient($rate);
    if ($count>=5) return $fail(429);
    set_transient($rate,$count+1,600);
    $key = 'lb_mail_'.hash_hmac('sha256',json_encode($data),wp_salt());
    if (!get_transient($key)) {
        // Atomic option insertion prevents overlapping identical submissions while SMTP is in flight.
        // The lock contains no customer data. On a crashed PHP worker, manually check delivery before
        // clearing the specific orphan lock; never automatically repeat an ambiguous delivery.
        $lock = $key . '_sending';
        if (!add_option($lock,time(),'',false)) return $fail(409);
        try {
            if (!get_transient($key)) {
                $ok = apply_filters('lovybee_accept_contact',false,$data,$key);
                if ($ok!==true) return $fail(503);
                set_transient($key,1,3600);
            }
        } catch (Throwable $e) { return $fail(503); }
        finally { delete_option($lock); }
    }
    return new WP_REST_Response(['accepted'=>true],202);
}
add_action('rest_api_init',static function(){
    register_rest_route('lovybee/v1','/contact',[
        ['methods'=>'GET','permission_callback'=>'__return_true','callback'=>'lovybee_contact_status'],
        ['methods'=>'POST','permission_callback'=>'__return_true','callback'=>'lovybee_contact_submit']
    ]);
});
add_filter('rest_pre_serve_request',static function($served,$result,$request){
    if ($request->get_route()!=='/lovybee/v1/contact') return $served;
    header_remove('Access-Control-Allow-Origin');
    header_remove('Access-Control-Allow-Credentials');
    header_remove('Access-Control-Allow-Methods');
    header_remove('Access-Control-Allow-Headers');
    header_remove('Access-Control-Expose-Headers');
    header('Cache-Control: private, no-store, max-age=0');
    header('Vary: Origin',false);
    $origin=lovybee_contact_origin();
    if ($origin && $request->get_header('origin')===$origin) {
        header('Access-Control-Allow-Origin: '.$origin);
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
    }
    return $served;
},100,3);
