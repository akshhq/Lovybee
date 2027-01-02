<?php
/**
 * Plugin Name: LovyBee Mailcow transport
 * Dedicated Woo site only. Contact mail is independent of checkout and order mail.
 */
defined('ABSPATH') || exit;

const LOVYBEE_MAIL_HOST = 'mail.panchamigrouptechnologies.com';
const LOVYBEE_SUPPORT_ADDRESS = 'support@lovybee.com';
const LOVYBEE_ORDERS_ADDRESS = 'orders@lovybee.com';

function lovybee_mail_production(): bool {
    return wp_get_environment_type() === 'production' && home_url() === 'https://store.lovybee.com';
}
function lovybee_mail_secret(string $name): string {
    if (!defined($name)) return '';
    $value = constant($name);
    return is_string($value) ? $value : '';
}
function lovybee_contact_mail_ready(): bool {
    return lovybee_mail_production() && defined('LOVYBEE_CONTACT_MAIL_APPROVED')
        && LOVYBEE_CONTACT_MAIL_APPROVED === true && lovybee_mail_secret('LOVYBEE_SUPPORT_MAIL_SECRET') !== '';
}
function lovybee_orders_mail_ready(): bool {
    return lovybee_mail_production() && function_exists('lovybee_store_mode') && lovybee_store_mode() === 'live'
        && defined('LOVYBEE_MAIL_APPROVED') && LOVYBEE_MAIL_APPROVED === true
        && lovybee_mail_secret('LOVYBEE_ORDERS_MAIL_SECRET') !== '';
}
// Enforce authenticated STARTTLS and certificate verification; no plaintext fallback.
function lovybee_configure_mailer($mailer, string $mailbox, string $secret): void {
    $mailer->isSMTP();
    $mailer->Host = LOVYBEE_MAIL_HOST;
    $mailer->Port = 587;
    $mailer->SMTPSecure = 'tls';
    $mailer->SMTPAuth = true;
    $mailer->SMTPAutoTLS = true;
    $mailer->Username = $mailbox;
    $mailer->Password = $secret;
    $mailer->SMTPOptions = ['ssl' => ['verify_peer'=>true, 'verify_peer_name'=>true, 'allow_self_signed'=>false]];
    $mailer->SMTPDebug = 0;
    $mailer->Timeout = 8;
    $mailer->CharSet = 'UTF-8';
    $mailer->setFrom($mailbox, 'LovyBee', false);
    $mailer->Sender = $mailbox;
    $mailer->clearReplyTos();
}
function lovybee_prepare_contact_mail($mailer, array $data, string $key): void {
    lovybee_configure_mailer($mailer, LOVYBEE_SUPPORT_ADDRESS, lovybee_mail_secret('LOVYBEE_SUPPORT_MAIL_SECRET'));
    $mailer->addAddress(LOVYBEE_SUPPORT_ADDRESS, 'LovyBee Support');
    $mailer->addReplyTo($data['email'], $data['name']);
    $mailer->isHTML(false);
    $mailer->Subject = 'LovyBee website enquiry: ' . $data['enquiryType'];
    $mailer->Body = "Name: " . $data['name'] . "\nEmail: " . $data['email']
        . "\nPhone: " . ($data['phone'] ?? '') . "\nEnquiry: " . $data['enquiryType']
        . "\nReference: " . substr($key, -16) . "\n\n" . $data['message'];
}
// The endpoint reports success only after SMTP accepts DATA. Never send to a customer-supplied recipient.
// The plugin deliberately does not open the WordPress-wide wp_mail guard for contact enquiries.
function lovybee_contact_deliver($previous, array $data, string $key): bool {
    if (!lovybee_contact_mail_ready()) return false;
    try {
        require_once ABSPATH . WPINC . '/PHPMailer/Exception.php';
        require_once ABSPATH . WPINC . '/PHPMailer/PHPMailer.php';
        require_once ABSPATH . WPINC . '/PHPMailer/SMTP.php';
        $mailer = new \PHPMailer\PHPMailer\PHPMailer(true);
        lovybee_prepare_contact_mail($mailer, $data, $key);
        return $mailer->send() === true;
    } catch (Throwable $error) {
        // No customer information, credentials or server responses in logs.
        error_log('LovyBee contact SMTP delivery failed.');
        return false;
    }
}
add_filter('lovybee_accept_contact', 'lovybee_contact_deliver', 100, 3);

// WordPress/Woo transactional mail remains blocked until the store and sender are approved separately.
// Existing staging mail sink remains unchanged; never connect a staging site to the real mailbox.
add_filter('pre_wp_mail', static function($previous) {
    if (wp_get_environment_type() === 'production' && !lovybee_orders_mail_ready()) return false;
    return $previous;
}, PHP_INT_MAX);
add_action('phpmailer_init', static function($mailer) {
    if (!lovybee_orders_mail_ready()) return;
    lovybee_configure_mailer($mailer, LOVYBEE_ORDERS_ADDRESS, lovybee_mail_secret('LOVYBEE_ORDERS_MAIL_SECRET'));
    $mailer->addReplyTo(LOVYBEE_SUPPORT_ADDRESS, 'LovyBee Support');
}, PHP_INT_MAX);
