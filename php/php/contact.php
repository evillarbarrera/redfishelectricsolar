<?php

declare(strict_types=1);

use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\PHPMailer;

function loadEnv(string $path): void
{
    if (!file_exists($path)) {
        return;
    }

    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#') || !str_contains($trimmed, '=')) {
            continue;
        }

        [$key, $value] = explode('=', $trimmed, 2);
        $key = trim($key);
        $value = trim($value);
        $value = trim($value, '"\'');
        putenv(sprintf('%s=%s', $key, $value));
        $_ENV[$key] = $value;
    }
}

function env(string $key, string $default = ''): string
{
    $value = getenv($key);
    if ($value === false || $value === '') {
        $value = $_ENV[$key] ?? $default;
    }

    return trim((string) $value);
}

loadEnv(__DIR__ . '/.env');
loadEnv(__DIR__ . '/env');

function requirePhpMailer(): void
{
    $candidates = [
        __DIR__ . '/vendor/autoload.php',
        __DIR__ . '/lib/phpmailer/src/Exception.php',
        __DIR__ . '/lib/phpmailer/src/PHPMailer.php',
        __DIR__ . '/lib/phpmailer/src/SMTP.php',
        __DIR__ . '/lib/PHPMailer/src/Exception.php',
        __DIR__ . '/lib/PHPMailer/src/PHPMailer.php',
        __DIR__ . '/lib/PHPMailer/src/SMTP.php',
    ];

    if (file_exists($candidates[0])) {
        require $candidates[0];
        return;
    }

    if (
        file_exists($candidates[1]) &&
        file_exists($candidates[2]) &&
        file_exists($candidates[3])
    ) {
        require $candidates[1];
        require $candidates[2];
        require $candidates[3];
        return;
    }

    if (
        file_exists($candidates[4]) &&
        file_exists($candidates[5]) &&
        file_exists($candidates[6])
    ) {
        require $candidates[4];
        require $candidates[5];
        require $candidates[6];
        return;
    }

    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode([
        'ok' => false,
        'error' => 'PHPMailer source files are missing. Copy PHPMailer src files into php/lib/phpmailer/src/ or php/lib/PHPMailer/src/.'
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['health']) && $_GET['health'] === '1') {
    header('Content-Type: application/json');
    echo json_encode(['ok' => true, 'message' => 'Contact API is running. Use POST to submit the form.']);
    exit;
}

$requestMethod = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

if (!in_array($requestMethod, ['POST', 'GET'], true)) {
    http_response_code(405);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

requirePhpMailer();

$raw = file_get_contents('php://input');
$contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
$data = null;

if (str_contains($contentType, 'application/json')) {
    $data = json_decode($raw ?: '', true);
}

if (!is_array($data) && !empty($_POST)) {
    $data = $_POST;
}

if (!is_array($data) && $requestMethod === 'GET' && !empty($_GET)) {
    $data = $_GET;
}

if (!is_array($data) && is_string($raw) && $raw !== '') {
    parse_str($raw, $parsed);
    if (is_array($parsed) && !empty($parsed)) {
        $data = $parsed;
    }
}

if (is_array($data) && isset($data['payload']) && is_string($data['payload']) && $data['payload'] !== '') {
    $decodedPayload = base64_decode($data['payload'], true);
    if ($decodedPayload !== false) {
        $decodedJson = json_decode($decodedPayload, true);
        if (is_array($decodedJson)) {
            $data = $decodedJson;
        }
    }
}

if ($requestMethod === 'GET' && (!is_array($data) || !isset($data['payload']))) {
    http_response_code(405);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false, 'error' => 'Method not allowed. Use POST for form submissions.']);
    exit;
}

if (!is_array($data)) {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false, 'error' => 'Invalid request payload']);
    exit;
}

$name = trim((string) ($data['name'] ?? ''));
$email = trim((string) ($data['email'] ?? ''));
$phone = trim((string) ($data['phone'] ?? ''));
$service = trim((string) ($data['service'] ?? ''));
$message = trim((string) ($data['message'] ?? ''));

if ($name === '' || $email === '' || $phone === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false, 'error' => 'Missing or invalid required fields']);
    exit;
}

$host = env('SMTP_HOST');
$user = env('SMTP_USER');
$pass = env('SMTP_PASS');
$toEmail = env('MAIL_TO_EMAIL', 'lucas98roma@gmail.com, e.villarbarrera@gmail.com');
$fromEmail = env('MAIL_FROM_EMAIL', $user);
$fromName = env('MAIL_FROM_NAME', 'RedFish Electric Solar');
$port = (int) env('SMTP_PORT', '465');
$secure = strtolower(env('SMTP_SECURE', 'ssl'));

if ($host === '' || $user === '' || $pass === '') {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false, 'error' => 'SMTP configuration is incomplete']);
    exit;
}

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = $host;
    $mail->SMTPAuth = true;
    $mail->Username = $user;
    $mail->Password = $pass;

    if ($secure === 'ssl' || $secure === 'smtps' || $port === 465) {
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    } else {
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    }

    $mail->Port = $port;
    $mail->CharSet = 'UTF-8';

    if ($fromEmail === '' || $fromEmail !== $user) {
        $fromEmail = $user;
    }

    $mail->setFrom($fromEmail, $fromName);
    $mail->Sender = $fromEmail;
    $recipientList = preg_split('/[,;]+/', $toEmail);
    $addedCount = 0;
    foreach ($recipientList as $recipient) {
        $cleanRecipient = trim($recipient);
        if ($cleanRecipient !== '' && filter_var($cleanRecipient, FILTER_VALIDATE_EMAIL)) {
            $mail->addAddress($cleanRecipient);
            $addedCount++;
        }
    }
    if ($addedCount === 0) {
        $mail->addAddress($user);
    }
    $mail->addReplyTo($email, $name);

    $subject = sprintf('New Contact Request - %s', $name);
    $textBody = sprintf(
        "Name: %s\nEmail: %s\nPhone: %s\nService: %s\n\nMessage:\n%s",
        $name,
        $email,
        $phone,
        $service !== '' ? $service : 'N/A',
        $message
    );

    $htmlBody = sprintf(
        '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>New Contact Request</title></head>' .
        '<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; margin: 0; padding: 20px; background-color: #f4f6f8;">' .
        '<div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;">' .
        '<h2 style="color: #0f172a; margin-top: 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">New Contact Request</h2>' .
        '<p><strong>Name:</strong> %s</p>' .
        '<p><strong>Email:</strong> <a href="mailto:%s" style="color: #2563eb;">%s</a></p>' .
        '<p><strong>Phone:</strong> <a href="tel:%s" style="color: #2563eb;">%s</a></p>' .
        '<p><strong>Service:</strong> %s</p>' .
        '<p><strong>Message:</strong></p>' .
        '<div style="background: #f8fafc; padding: 14px; border-radius: 6px; border-left: 4px solid #0284c7; white-space: pre-wrap;">%s</div>' .
        '<p style="margin-top: 24px; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 12px;">This request was submitted via redfishelectricsolar.com</p>' .
        '</div></body></html>',
        htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        htmlspecialchars($email, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        htmlspecialchars($email, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        htmlspecialchars($phone, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        htmlspecialchars($phone, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        htmlspecialchars($service !== '' ? $service : 'N/A', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')
    );

    $mail->isHTML(true);
    $mail->Subject = $subject;
    $mail->Body = $htmlBody;
    $mail->AltBody = $textBody;

    $sent = $mail->send();

    if (!$sent) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['ok' => false, 'error' => $mail->ErrorInfo !== '' ? $mail->ErrorInfo : 'SMTP send failed']);
        exit;
    }

    header('Content-Type: application/json');
    echo json_encode(['ok' => true]);
} catch (Exception $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false, 'error' => $mail->ErrorInfo ?: $e->getMessage()]);
}
