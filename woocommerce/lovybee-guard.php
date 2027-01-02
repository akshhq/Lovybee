<?php
/**
 * Plugin Name: LovyBee store guard
 * Dedicated Woo site only. Install as a must-use plugin before importing products.
 * The official Woo gateway owns checkout, signature verification and order transitions.
 */
defined('ABSPATH') || exit;

// This dedicated backend is never the canonical storefront. Do not redirect
// sessions, block assets, or modify REST, payment or webhook payloads.
add_filter('wp_robots', static function(array $rules): array {
    unset($rules['index'], $rules['follow']);
    return ['noindex'=>true, 'nofollow'=>true] + $rules;
}, PHP_INT_MAX);
add_filter('wp_headers', static function(array $headers): array {
    $headers['X-Robots-Tag'] = 'noindex, nofollow';
    return $headers;
}, PHP_INT_MAX);
add_filter('woocommerce_structured_data_product', static function() {
    return [];
}, PHP_INT_MAX);

function lovybee_store_mode(): string {
    $configured = defined('LOVYBEE_STORE_MODE') ? LOVYBEE_STORE_MODE : '';
    $env = wp_get_environment_type();
    if ($configured === 'test' && $env === 'staging' && home_url() === 'https://staging.lovybee.com') return 'test';
    if ($configured === 'live' && $env === 'production' && home_url() === 'https://store.lovybee.com'
        && defined('LOVYBEE_LAUNCH_APPROVED') && LOVYBEE_LAUNCH_APPROVED === true) return 'live';
    return 'closed';
}

add_filter('woocommerce_available_payment_gateways', static function($gateways) {
    if (lovybee_store_mode() === 'closed') return [];
    return array_intersect_key($gateways, ['razorpay'=>true]);
}, PHP_INT_MAX);
add_action('woocommerce_after_checkout_validation', static function($data, $errors) {
    if (lovybee_store_mode() === 'closed' || ($data['payment_method'] ?? '') !== 'razorpay') {
        $errors->add('lovybee_closed', 'Online checkout is currently unavailable.');
    }
}, PHP_INT_MAX, 2);
add_filter('rest_pre_dispatch', static function($result, $server, $request) {
    if (preg_match('#^/wc/store/(?:v[0-9]+/)?checkout(?:/|$)#i', $request->get_route())
        && lovybee_store_mode() === 'closed') {
        return new WP_Error('lovybee_closed', 'Checkout unavailable.', ['status'=>403]);
    }
    return $result;
}, PHP_INT_MAX, 3);
// Do not send any mail, including administrative mail, until a sink/sender is approved.
add_filter('pre_wp_mail', static function($result) {
    return lovybee_store_mode() !== 'closed' && defined('LOVYBEE_MAIL_APPROVED')
        && LOVYBEE_MAIL_APPROVED === true
        && (wp_get_environment_type() !== 'production' || (function_exists('lovybee_orders_mail_ready') && lovybee_orders_mail_ready())) ? $result : false;
}, PHP_INT_MAX);

// Catalogue reads remain public. Native guest checkout is separately gated,
// uses Woo Cart-Token (never session cookies), and permits only exact routes.
function lovybee_native_cors_route(string $route,string $method): bool {
    if (!function_exists('lovybee_native_enabled') || !lovybee_native_enabled()) return false;
    if (preg_match('#^/(?:wc/store/v1/cart|lovybee/v1/payment-status)/?$#D',$route))
        return in_array($method,['GET','OPTIONS'],true);
    if (preg_match('#^/(?:wc/store/v1/(?:cart/(?:add-item|update-customer|apply-coupon|select-shipping-rate)|checkout)|lovybee/v1/payment)/?$#D',$route))
        return in_array($method,['POST','OPTIONS'],true);
    return false;
}
add_filter('rest_pre_serve_request', static function($served, $response, $request) {
    $route = $request->get_route();
    if (!preg_match('#^/(?:wc/store/|lovybee/v1/(?:shelves|payment(?:-status)?)(?:/|$))#', $route)) return $served;
    header_remove('Access-Control-Allow-Origin');
    header_remove('Access-Control-Allow-Credentials');
    header_remove('Access-Control-Allow-Headers');
    header_remove('Access-Control-Expose-Headers');
    header('Cache-Control: private, no-store, max-age=0');
    header('Vary: Origin', false);
    $allowed = wp_get_environment_type() === 'production' ? 'https://lovybee.com' : 'https://staging.lovybee.com';
    if ($request->get_header('origin') === $allowed && in_array($request->get_method(), ['GET','OPTIONS'], true)
        && preg_match('#^/(?:wc/store/v1/products(?:/[0-9]+)?|lovybee/v1/shelves)/?$#', $route)) {
        header('Access-Control-Allow-Origin: '.$allowed);
        header('Access-Control-Allow-Methods: GET, OPTIONS');
        header('Access-Control-Expose-Headers: X-WP-TotalPages');
    } elseif ($request->get_header('origin') === $allowed && lovybee_native_cors_route($route,$request->get_method())) {
        header('Access-Control-Allow-Origin: '.$allowed);
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Cart-Token');
        header('Access-Control-Expose-Headers: Cart-Token');
    }
    return $served;
}, PHP_INT_MAX, 3);

// Accept only server-reconciled evidence, never a query parameter or an order status alone.
// No adapter by default. The reviewed gateway adapter must independently bind both order IDs.
function lovybee_capture_matches($order, $proof): bool {
    if (!is_array($proof) || ($proof['mode'] ?? '') !== 'live' || ($proof['status'] ?? '') !== 'captured'
        || ($proof['currency'] ?? '') !== 'INR' || $order->get_currency() !== 'INR'
        || ($proof['woo_id'] ?? 0) !== $order->get_id() || !$order->get_transaction_id()
        || ($proof['payment_id'] ?? '') !== $order->get_transaction_id()
        || ($proof['order_verified'] ?? false) !== true || ($proof['amount_refunded'] ?? null) !== 0
        || !$order->is_paid() || !$order->has_status(['processing','completed'])
        || $order->get_payment_method() !== 'razorpay' || $order->get_total_refunded() > 0) return false;
    $total = (string)$order->get_total();
    if (!preg_match('/^([0-9]{1,10})(?:\\.([0-9]{1,2}))?$/D', $total, $match)) return false;
    $paise = (int)$match[1]*100 + (int)str_pad($match[2] ?? '',2,'0');
    return $paise > 0 && ($proof['amount'] ?? null) === $paise;
}
add_filter('lovybee_verified_live_payment', static function($previous, $order) {
    return lovybee_store_mode() === 'live' && lovybee_capture_matches($order,
        apply_filters('lovybee_reconciled_payment', null, $order));
}, PHP_INT_MAX, 2);

// Future connector boundary. Reserve once, following explicit approval. Never calls a courier.
// Do not delete on timeout. Resolve an ambiguous attempt against provider records manually.
function lovybee_reserve_dispatch($order, array $parcel): bool {
    if (lovybee_store_mode() !== 'live' || !defined('LOVYBEE_DISPATCH_APPROVED') || LOVYBEE_DISPATCH_APPROVED !== true
        || !$order->has_status('processing') || !apply_filters('lovybee_verified_live_payment', false, $order)
        || ($parcel['serviceable'] ?? null) !== true || ($parcel['approved'] ?? null) !== true
        || ($parcel['rate_verified'] ?? null) !== true || ($parcel['order_id'] ?? null) !== $order->get_id()
        || !preg_match('/^[1-9][0-9]{5}$/D', $order->get_shipping_postcode())) return false;
    foreach (['grams','length_mm','width_mm','height_mm'] as $field) {
        if (!is_int($parcel[$field] ?? null) || $parcel[$field] <= 0) return false;
    }
    global $wpdb;
    // A unique, non-autoloaded site option. Only the successful insert gets permission.
    return 1 === $wpdb->query($wpdb->prepare(
        "INSERT IGNORE INTO {$wpdb->options} (option_name,option_value,autoload) VALUES (%s,'pending','no')",
        'lovybee_dispatch_'.(int)$order->get_id()
    ));
}
