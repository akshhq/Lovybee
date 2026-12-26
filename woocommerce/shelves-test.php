<?php
// Run with PHP CLI only. No database, orders or network.
if (PHP_SAPI !== 'cli' && PHP_SAPI !== 'wasm' && PHP_SAPI !== 'embed') exit;
define('ABSPATH', __DIR__);
function add_action(...$args) {}
function register_activation_hook(...$args) {}
function register_deactivation_hook(...$args) {}
function apply_filters($key,$default,$order) { return $order->verified; }
require __DIR__.'/lovybee-shelves.php';
class TestOrder {
    function __construct(public $id,public $qty,public $refund=0,public $status='completed',
                         public $verified=true,public $at=10) {}
    function get_date_paid(){return new DateTimeImmutable('@'.$this->at);}
    function is_paid(){return true;}
    function get_payment_method(){return 'razorpay';}
    function has_status($allowed){return in_array($this->status,$allowed,true);}
    function get_total(){return 100;}
    function get_total_refunded(){return $this->refund*5;}
    function get_items($type){return [$this];}
    function get_qty_refunded_for_item($line){return -$this->refund;}
    function get_quantity(){return $this->qty;}
    function get_product_id(){return $this->id;}
}
$orders=[new TestOrder(5,5,2),new TestOrder(1,2),new TestOrder(1,1),
         new TestOrder(9,10,0,'processing'),new TestOrder(7,5,5),new TestOrder(11,1),
         new TestOrder(2,80,0,'failed'),new TestOrder(3,40,0,'cancelled'),
         new TestOrder(6,30,0,'completed',false),new TestOrder(8,50,0,'completed',true,1)];
if (lovybee_sales_ids($orders,5,15)!==[9,1,5]) throw new Exception('Unexpected sales order');
echo "PASS sales exclusions, refund quantities, parent totals, ties and window\n";
