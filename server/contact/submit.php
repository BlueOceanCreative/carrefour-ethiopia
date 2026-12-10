<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function clean(string $value, int $max): string
{
    $value = trim(str_replace(["\r", "\n"], ' ', $value));
    if (strlen($value) > $max) {
        $value = substr($value, 0, $max);
    }
    return $value;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(405, ['success' => false, 'code' => 'METHOD_NOT_ALLOWED']);
}

$length = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($length > 20000) {
    respond(400, ['success' => false, 'code' => 'VALIDATION_ERROR']);
}

$raw = file_get_contents('php://input') ?: '';
$input = json_decode($raw, true);
if (!is_array($input)) {
    respond(400, ['success' => false, 'code' => 'VALIDATION_ERROR']);
}

$fileConfig = [];
$configFile = __DIR__ . '/config.php';
if (is_file($configFile)) {
    $loaded = require $configFile;
    if (is_array($loaded)) {
        $fileConfig = $loaded;
    }
}

function fileValue(array $file, string $key): string
{
    return isset($file[$key]) ? trim((string) $file[$key]) : '';
}

function envValue(string $name): string
{
    $value = getenv($name);
    return is_string($value) ? trim($value) : '';
}

function firstValue(string ...$values): string
{
    foreach ($values as $value) {
        if ($value !== '') {
            return $value;
        }
    }
    return '';
}

$secret = firstValue(fileValue($fileConfig, 'turnstile_secret'), envValue('TURNSTILE_SECRET_KEY'));
$smtpHost = firstValue(fileValue($fileConfig, 'smtp_host'), envValue('SMTP_HOST'));
$smtpPort = (int) (firstValue(fileValue($fileConfig, 'smtp_port'), envValue('SMTP_PORT'), '587'));
$smtpUser = firstValue(fileValue($fileConfig, 'smtp_username'), envValue('SMTP_USERNAME'));
$smtpPass = firstValue(fileValue($fileConfig, 'smtp_password'), envValue('SMTP_PASSWORD'));
$fromEmail = firstValue(fileValue($fileConfig, 'from_email'), envValue('SMTP_FROM_EMAIL'));
$fromName = firstValue(fileValue($fileConfig, 'from_name'), envValue('SMTP_FROM_NAME'), 'Carrefour Ethiopia');

$fileRecipients = (isset($fileConfig['recipients']) && is_array($fileConfig['recipients']))
    ? $fileConfig['recipients']
    : [];
$sharedInbox = firstValue(fileValue($fileRecipients, 'general'), envValue('CONTACT_RECIPIENT'));
$recipients = [
    'general' => $sharedInbox,
    'feedback' => firstValue(fileValue($fileRecipients, 'feedback'), $sharedInbox),
    'store' => firstValue(fileValue($fileRecipients, 'store'), $sharedInbox),
    'complaint' => firstValue(fileValue($fileRecipients, 'complaint'), $sharedInbox),
    'partnership' => firstValue(fileValue($fileRecipients, 'partnership'), $sharedInbox),
    'supplier' => firstValue(fileValue($fileRecipients, 'supplier'), envValue('SUPPLIER_RECIPIENT'), $sharedInbox),
    'career' => firstValue(fileValue($fileRecipients, 'career'), envValue('CAREERS_RECIPIENT'), $sharedInbox),
    'other' => firstValue(fileValue($fileRecipients, 'other'), $sharedInbox),
];

if ($secret === '' || $smtpHost === '' || $fromEmail === '') {
    respond(503, ['success' => false, 'code' => 'NOT_CONFIGURED']);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$bucket = sys_get_temp_dir() . '/carrefour-contact-' . hash('sha256', $ip);
$now = time();
$hits = [];
if (is_file($bucket)) {
    $decoded = json_decode((string) file_get_contents($bucket), true);
    if (is_array($decoded)) {
        $hits = array_values(array_filter($decoded, fn ($ts) => is_int($ts) && $ts > $now - 3600));
    }
}
if (count($hits) >= 5) {
    respond(429, ['success' => false, 'code' => 'RATE_LIMITED']);
}

$name = clean((string) ($input['name'] ?? ''), 120);
$email = clean((string) ($input['email'] ?? ''), 160);
$phone = clean((string) ($input['phone'] ?? ''), 30);
$inquiry = (string) ($input['inquiry'] ?? '');
$storeId = clean((string) ($input['storeId'] ?? ''), 80);
$message = trim((string) ($input['message'] ?? ''));
$privacy = (bool) ($input['privacy'] ?? false);
$token = (string) ($input['turnstileToken'] ?? '');
$fields = [];

if (strlen($name) < 2) {
    $fields['name'] = 'REQUIRED';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $fields['email'] = 'INVALID_EMAIL';
}
if (strlen($message) < 10 || strlen($message) > 3000) {
    $fields['message'] = 'INVALID_MESSAGE';
}
if (!$privacy) {
    $fields['privacy'] = 'PRIVACY_REQUIRED';
}
if (!isset($recipients[$inquiry])) {
    $fields['inquiry'] = 'INVALID_INQUIRY';
}
if ($fields) {
    respond(400, ['success' => false, 'code' => 'VALIDATION_ERROR', 'fields' => $fields]);
}

$verify = file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, stream_context_create([
    'http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
        'content' => http_build_query(['secret' => $secret, 'response' => $token, 'remoteip' => $ip]),
        'timeout' => 8,
    ],
]));
$verifyBody = json_decode((string) $verify, true);
if (!is_array($verifyBody) || empty($verifyBody['success'])) {
    respond(403, ['success' => false, 'code' => 'TURNSTILE_FAILED']);
}

$to = $recipients[$inquiry];
if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
    respond(503, ['success' => false, 'code' => 'NOT_CONFIGURED']);
}

$autoload = __DIR__ . '/vendor/autoload.php';
if (!is_file($autoload)) {
    respond(503, ['success' => false, 'code' => 'NOT_CONFIGURED']);
}
require $autoload;

try {
    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = $smtpHost;
    $mail->Port = $smtpPort;
    $mail->SMTPAuth = true;
    $mail->Username = $smtpUser;
    $mail->Password = $smtpPass;
    $mail->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $mail->CharSet = 'UTF-8';
    $mail->setFrom($fromEmail, $fromName);
    $mail->addAddress($to);
    $mail->addReplyTo($email, $name);
    $mail->Subject = 'Carrefour Ethiopia — Customer inquiry';
    $mail->Body = implode("\n", [
        'Name: ' . $name,
        'Email: ' . $email,
        'Phone: ' . ($phone !== '' ? $phone : '—'),
        'Inquiry: ' . $inquiry,
        'Store: ' . ($storeId !== '' ? $storeId : '—'),
        '',
        $message,
        '',
        'Submitted through the Carrefour Ethiopia website.',
    ]);
    $mail->send();
} catch (Throwable $exception) {
    respond(503, ['success' => false, 'code' => 'DELIVERY_FAILED']);
}

$hits[] = $now;
file_put_contents($bucket, json_encode($hits), LOCK_EX);
respond(200, ['success' => true, 'code' => 'MESSAGE_ACCEPTED']);
