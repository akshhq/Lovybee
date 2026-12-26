<?php
/**
 * Plugin Name: LovyBee public shelves
 * Description: Optional hourly merchandising lists. Install only on an approved WooCommerce host.
 */
defined('ABSPATH') || exit;

// A trusted server integration must positively identify captured LIVE payments.
// Missing provenance (including historic, test and manually marked orders) contributes nothing.
function lovybee_sales_ids($orders, $since, $until) {
    $units = [];
    foreach ($orders as $order) {
        $paid = $order->get_date_paid();
        if (!$paid || $paid->getTimestamp() < $since || $paid->getTimestamp() > $until
            || !$order->has_status(['processing','completed']) || !$order->is_paid()
            || $order->get_payment_method() !== 'razorpay'
            || $order->get_total() <= $order->get_total_refunded()
            || apply_filters('lovybee_verified_live_payment', false, $order) !== true) continue;
        $net = [];
        $allocated = 0;
        foreach ($order->get_items('line_item') as $line_id => $line) {
            $id = (int) $line->get_product_id(); // Parent product, across finishes.
            $refund = abs((int) $order->get_qty_refunded_for_item($line_id));
            $allocated += $refund;
            $qty = max(0, (int) $line->get_quantity() - $refund);
            if ($id && $qty && $line->get_total() > 0) $net[$id] = ($net[$id] ?? 0) + $qty;
        }
        // Exclude orders with unallocated money-only refunds rather than guessing quantities.
        if ($order->get_total_refunded() > 0 && !$allocated) continue;
        foreach ($net as $id => $qty) $units[$id] = ($units[$id] ?? 0) + $qty;
    }
    $ids = array_keys(array_filter($units, static fn($n) => $n >= 2));
    usort($ids, static fn($a,$b) => ($units[$b] <=> $units[$a]) ?: ($a <=> $b));
    return $ids;
}

function lovybee_paid_pages($since,$until) {
    for ($page = 1; $page <= 100; ++$page) {
        $orders = wc_get_orders([
            'type'=>'shop_order', 'status'=>['wc-processing','wc-completed'],
            'date_paid'=>$since.'...'.$until, 'limit'=>100, 'page'=>$page,
            'orderby'=>'ID', 'order'=>'ASC',
        ]);
        yield from $orders;
        if (count($orders) < 100) return;
    }
    throw new RuntimeException('Sales window too large for the scheduled job.');
}

function lovybee_refresh_shelves() {
    if (!function_exists('wc_get_orders')) return;
    $now = time();
    $since = $now - 30 * DAY_IN_SECONDS;
    try {
        $sales = wp_get_environment_type() === 'production'
            ? lovybee_sales_ids(lovybee_paid_pages($since,$now), $since,$now) : [];
        $new = get_posts([
            'post_type'=>'product', 'post_status'=>'publish', 'has_password'=>false,
            'fields'=>'ids', 'posts_per_page'=>500, 'orderby'=>['date'=>'DESC','ID'=>'ASC'],
            'date_query'=>[['column'=>'post_date_gmt','after'=>gmdate('Y-m-d H:i:s',$since),
                'before'=>gmdate('Y-m-d H:i:s',$now),'inclusive'=>true]],
        ]);
        set_transient('lovybee_shelves_v1', ['arrivals'=>$new, 'best'=>$sales], 2 * HOUR_IN_SECONDS);
    } catch (Throwable $e) {
        delete_transient('lovybee_shelves_v1');
    }
}
add_action('lovybee_shelf_tick', 'lovybee_refresh_shelves');
register_activation_hook(__FILE__, static function () {
    if (!wp_next_scheduled('lovybee_shelf_tick')) wp_schedule_event(time()+60, 'hourly', 'lovybee_shelf_tick');
});
register_deactivation_hook(__FILE__, static function () {
    wp_clear_scheduled_hook('lovybee_shelf_tick');
    delete_transient('lovybee_shelves_v1');
});

function lovybee_public_shelves() {
    $stored = get_transient('lovybee_shelves_v1');
    $result = ['arrivals'=>[], 'best'=>[]];
    if (!$stored || !function_exists('wc_get_product')) return $result;
    foreach ($result as $key => $_) {
        if ($key === 'best' && wp_get_environment_type() !== 'production') continue;
        foreach (array_slice($stored[$key],0,500) as $id) {
            $p = wc_get_product($id);
            if ($p && $p->get_status() === 'publish' && $p->get_catalog_visibility() === 'visible'
                && $p->is_type(['simple','variable']) && (string) get_post_field('post_password',$id) === ''
                && $p->is_visible()) $result[$key][] = (int) $id;
        }
    }
    if (count($result['best']) < 2) $result['best'] = [];
    return $result;
}
add_action('rest_api_init', static function () {
    register_rest_route('lovybee/v1', '/shelves', [
        'methods'=>'GET', 'callback'=>'lovybee_public_shelves', 'permission_callback'=>'__return_true',
    ]);
});
