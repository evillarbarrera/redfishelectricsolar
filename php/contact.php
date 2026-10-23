<?php

declare(strict_types=1);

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

$toEmails = env('MAIL_TO_EMAIL', 'lucas98roma@gmail.com, e.villarbarrera@gmail.com');
$fromEmail = env('MAIL_FROM_EMAIL', 'soporte@redfishelectricsolar.com');
$fromName = env('MAIL_FROM_NAME', 'RedFish Electric Solar');

$subject = sprintf('New Contact Request - %s', $name);

$body = "New Contact Request\n\n" .
    "Name: {$name}\n" .
    "Email: {$email}\n" .
    "Phone: {$phone}\n" .
    "Service: " . ($service !== '' ? $service : 'N/A') . "\n\n" .
    "Message:\n{$message}\n";

$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'From: ' . $fromName . ' <' . $fromEmail . '>';
$headers[] = 'Reply-To: ' . $email;
$headers[] = 'Content-Type: text/plain; charset=UTF-8';
$headers[] = 'X-Mailer: PHP/' . phpversion();

$sent = @mail($toEmails, $subject, $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false, 'error' => 'mail() failed to send']);
    exit;
}

$recipientList = array_values(array_filter(
    array_map('trim', preg_split('/[,;\s]+/', $toEmails)),
    fn($r) => $r !== '' && filter_var($r, FILTER_VALIDATE_EMAIL)
));

header('Content-Type: application/json');
echo json_encode([
    'ok' => true,
    'message' => 'Email sent successfully',
    'recipients' => $recipientList
]);
