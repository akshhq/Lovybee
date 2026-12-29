<?php
// CLI-only contract scenarios. No plugin hooks, HTTP, accounts, API keys or order writes.
if (PHP_SAPI !== 'cli') exit;
$checks = 0;
function check(bool $ok, string $name): void {
    global $checks;
    if (!$ok) throw new RuntimeException($name);
    $checks++;
}

// Public, deterministic HMAC fixture. Never configure this as a merchant credential.
function signature(string $bytes): string {
    return hash_hmac('sha256', $bytes, 'offline unit test');
}
function callbackValid(array $order, string $payment, string $signature): bool {
    return $payment !== '' && hash_equals(signature($order['id'].'|'.$payment), $signature);
}
// Model a transaction guarded by unique event, payment and fulfilment IDs.
// The snapshot stands in for authenticated server-side payment retrieval.
function reconcile(array &$order, string $body, string $mac, array $snapshot): bool {
    if (!hash_equals(signature($body),$mac)) return false;
    $event = json_decode($body,true);
    if (empty($event['id']) || isset($order['events'][$event['id']]) ||
        $event['payment'] !== $snapshot['payment'] ||
        $snapshot['order'] !== $order['id'] || $snapshot['amount'] !== $order['amount'] ||
        $snapshot['currency'] !== 'INR' || $snapshot['mode'] !== 'test' ||
        !is_int($snapshot['refund']) || $snapshot['refund'] < $order['refund'] ||
        $snapshot['refund'] > $order['amount'] ||
        ($order['paidBy'] && $order['paidBy'] !== $snapshot['payment'])) return false;
    $order['events'][$event['id']] = true;
    if ($snapshot['status'] !== 'captured') return false;
    if (!$order['paidBy']) {
        $order['paidBy'] = $snapshot['payment'];
        $order['stockUpdates']++;
        $order['notices'] = ['merchant'=>1,'buyer'=>1];
    }
    $order['refund'] = $snapshot['refund'];
    $order['hold'] = $order['refund'] > 0 || $order['cancelled'];
    return true;
}
function planShipment(array &$order, array $parcel): string {
    if (!$order['paidBy'] || $order['hold'] || $order['cancelled'] ||
        !$parcel['approved'] || !$parcel['serviceable'] || !$parcel['validAddress'] ||
        !preg_match('/^[1-9]\d{5}$/D',$parcel['pin']) ||
        min($parcel['grams'],$parcel['length'],$parcel['width'],$parcel['height'])<=0 ||
        !is_int($parcel['fee']) || $parcel['fee']<0) return 'hold';
    if ($order['shipment']) return 'reconcile';
    $order['shipment'] = 'pending';
    return 'intent only';
}
function canRead(array $order, int $viewer): bool {
    return $viewer>0 && $viewer===$order['owner'];
}

$order = ['owner'=>42,'id'=>'order-A','amount'=>2*49900,'refund'=>0,'events'=>[],
    'paidBy'=>null,'notices'=>[],'stockUpdates'=>0,'cancelled'=>false,'hold'=>true,'shipment'=>null];
$parcel = ['approved'=>true,'serviceable'=>true,'validAddress'=>true,'pin'=>'111111',
    'grams'=>100,'length'=>10,'width'=>10,'height'=>10,'fee'=>1];
$paid = ['order'=>'order-A','payment'=>'attempt-2','amount'=>99800,'currency'=>'INR',
    'mode'=>'test','status'=>'captured','refund'=>0];
$body = '{"id":"event-1","payment":"attempt-2"}';
$mac = signature($body);
check(!canRead($order,0) && !canRead($order,43) && canRead($order,42),'owner isolation');
check(callbackValid($order,'attempt-2',signature('order-A|attempt-2')),'checkout signature');
check(!callbackValid($order,'attempt-2',signature('order-B|attempt-2')),'order swap');
check(planShipment($order,$parcel)==='hold','callback alone cannot dispatch');
check(!reconcile($order,$body."\n",$mac,$paid),'raw byte mutation');
foreach (['amount'=>1,'currency'=>'USD','order'=>'order-B','payment'=>'wrong','mode'=>'live','refund'=>999999] as $key=>$bad) {
    check(!reconcile($order,$body,$mac,[$key=>$bad]+$paid),'mismatch '.$key);
}
foreach (['failed','authorized','cancelled'] as $status) {
    $event=json_encode(['id'=>$status,'payment'=>'attempt-1']);
    check(!reconcile($order,$event,signature($event),['status'=>$status,'payment'=>'attempt-1']+$paid)
        && planShipment($order,$parcel)==='hold' && !$order['notices'],$status);
}
check(reconcile($order,$body,$mac,$paid),'retry captured');
check(!reconcile($order,$body,$mac,$paid),'replay');
$second=str_replace('event-1','event-2',$body);
check(reconcile($order,$second,signature($second),$paid) && $order['stockUpdates']===1 &&
    array_sum($order['notices'])===2,'same capture across two events');
foreach (['approved'=>false,'serviceable'=>false,'validAddress'=>false,'grams'=>0,'width'=>0,
    'height'=>0,'length'=>0,'fee'=>-1,'pin'=>'000000'] as $key=>$bad) {
    check(planShipment($order,[$key=>$bad]+$parcel)==='hold','invalid '.$key);
}
$cancelled=['cancelled'=>true]+$order;
check(planShipment($cancelled,$parcel)==='hold','cancelled after payment');
check(planShipment($order,$parcel)==='intent only','eligible');
foreach (['pending','timeout','booked','cancelled','returned','RTO'] as $state) {
    $order['shipment']=$state;
    check(planShipment($order,$parcel)==='reconcile','no duplicate '.$state);
}
foreach ([100,99800] as $refund) {
    $event=str_replace('event-1','refund-'.$refund,$body);
    check(reconcile($order,$event,signature($event),['refund'=>$refund]+$paid)
        && planShipment($order,$parcel)==='hold','refund');
}
$late=str_replace('event-1','late',$body);
check(!reconcile($order,$late,signature($late),$paid),'late capture after refund');
echo "$checks offline contract checks passed\n";
