<?php

declare(strict_types=1);

namespace PHPMailer\PHPMailer;

class PHPMailer
{
    public const ENCRYPTION_SMTPS = 'ssl';
    public const ENCRYPTION_STARTTLS = 'tls';

    public string $Host = '';
    public bool $SMTPAuth = false;
    public string $Username = '';
    public string $Password = '';
    public string $SMTPSecure = '';
    public int $Port = 25;
    public string $CharSet = 'UTF-8';
    public string $Subject = '';
    public string $Body = '';
    public string $AltBody = '';
    public string $ErrorInfo = '';
    public string $MessageID = '';
    public string $Sender = '';

    private bool $isHtml = false;
    private string $fromEmail = '';
    private string $fromName = '';
    private array $to = [];
    private array $replyTo = [];
    private string $lastResponse = '';

    public function __construct(bool $exceptions = false)
    {
    }

    public function isSMTP(): void
    {
    }

    public function setFrom(string $address, string $name = ''): void
    {
        $this->fromEmail = $address;
        $this->fromName = $name;
    }

    public function addAddress(string $address, string $name = ''): void
    {
        $this->to[] = [$address, $name];
    }

    public function addReplyTo(string $address, string $name = ''): void
    {
        $this->replyTo[] = [$address, $name];
    }

    public function isHTML(bool $isHtml = true): void
    {
        $this->isHtml = $isHtml;
    }

    public function send(): bool
    {
        $this->ErrorInfo = '';

        if ($this->fromEmail === '' || $this->to === []) {
            $this->ErrorInfo = 'Missing from/to address';
            return false;
        }

        $smtpHost = $this->Host;
        $smtpPort = $this->Port;
        $smtpSecure = strtolower($this->SMTPSecure);
        $username = $this->Username;
        $password = $this->Password;

        if ($smtpHost === '') {
            $this->ErrorInfo = 'Missing SMTP host';
            return false;
        }

        $remote = $this->buildRemoteAddress($smtpHost, $smtpPort, $smtpSecure);
        $context = stream_context_create([
            'ssl' => [
                'verify_peer' => false,
                'verify_peer_name' => false,
                'allow_self_signed' => true,
            ],
        ]);

        $socket = @stream_socket_client($remote, $errno, $errstr, 30, STREAM_CLIENT_CONNECT, $context);

        if ($socket === false) {
            $this->ErrorInfo = sprintf('SMTP connection failed: %s', $errstr ?: (string) $errno);
            return false;
        }

        stream_set_timeout($socket, 30);

        try {
            if (!$this->expectResponse($socket, [220])) {
                return false;
            }

            if (!$this->sendCommand($socket, 'EHLO localhost', [250])) {
                return false;
            }

            if ($smtpSecure === 'tls') {
                if (!$this->sendCommand($socket, 'STARTTLS', [220])) {
                    return false;
                }
                if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                    $this->ErrorInfo = 'Failed to enable TLS';
                    return false;
                }
                if (!$this->sendCommand($socket, 'EHLO localhost', [250])) {
                    return false;
                }
            }

            if ($username !== '') {
                if (!$this->sendCommand($socket, 'AUTH LOGIN', [334])) {
                    return false;
                }
                if (!$this->sendCommand($socket, base64_encode($username), [334])) {
                    return false;
                }
                if (!$this->sendCommand($socket, base64_encode($password), [235])) {
                    return false;
                }
            }

            $envelopeFrom = $this->Sender !== '' ? $this->Sender : $this->fromEmail;

            if (!$this->sendCommand($socket, 'MAIL FROM:<' . $envelopeFrom . '>', [250])) {
                return false;
            }

            foreach ($this->to as $recipient) {
                if (!$this->sendCommand($socket, 'RCPT TO:<' . $recipient[0] . '>', [250, 251])) {
                    return false;
                }
            }

            if (!$this->sendCommand($socket, 'DATA', [354])) {
                return false;
            }

            $boundary = 'b1_' . md5(uniqid((string) time(), true));

            $headers = [];
            $headers[] = 'MIME-Version: 1.0';
            $headers[] = 'Date: ' . gmdate('D, d M Y H:i:s O');
            $headers[] = 'Message-ID: ' . $this->buildMessageId();
            $headers[] = 'From: ' . $this->formatAddress($this->fromEmail, $this->fromName);

            if ($this->replyTo !== []) {
                [$replyAddress, $replyName] = $this->replyTo[0];
                $headers[] = 'Reply-To: ' . $this->formatAddress($replyAddress, $replyName);
            }

            $headers[] = 'To: ' . implode(', ', array_map(fn(array $recipient): string => $this->formatAddress($recipient[0], $recipient[1]), $this->to));
            $headers[] = 'Subject: ' . $this->encodeHeader($this->Subject);

            if ($this->isHtml && $this->AltBody !== '') {
                $headers[] = 'Content-Type: multipart/alternative; boundary="' . $boundary . '"';

                $bodyParts = [];
                $bodyParts[] = '--' . $boundary;
                $bodyParts[] = 'Content-Type: text/plain; charset=' . $this->CharSet;
                $bodyParts[] = 'Content-Transfer-Encoding: 8bit';
                $bodyParts[] = '';
                $bodyParts[] = $this->normalizeBody($this->AltBody);
                $bodyParts[] = '';
                $bodyParts[] = '--' . $boundary;
                $bodyParts[] = 'Content-Type: text/html; charset=' . $this->CharSet;
                $bodyParts[] = 'Content-Transfer-Encoding: 8bit';
                $bodyParts[] = '';
                $bodyParts[] = $this->normalizeBody($this->Body);
                $bodyParts[] = '';
                $bodyParts[] = '--' . $boundary . '--';

                $messageBody = implode("\r\n", $bodyParts);
            } else {
                $headers[] = 'Content-Type: ' . ($this->isHtml ? 'text/html' : 'text/plain') . '; charset=' . $this->CharSet;
                $messageBody = $this->normalizeBody($this->Body !== '' ? $this->Body : $this->AltBody);
            }

            $message = implode("\r\n", $headers) . "\r\n\r\n" . $messageBody;
            $message = preg_replace('/^\./m', '..', $message) ?? $message;

            fwrite($socket, $message . "\r\n.\r\n");

            if (!$this->expectResponse($socket, [250])) {
                return false;
            }

            error_log('PHPMailer shim accepted by SMTP: ' . $this->lastResponse);

            $this->sendCommand($socket, 'QUIT', [221]);

            fclose($socket);
            return true;
        } catch (\Throwable $throwable) {
            $this->ErrorInfo = $throwable->getMessage();
            if (is_resource($socket)) {
                fclose($socket);
            }
            return false;
        }
    }

    private function buildRemoteAddress(string $host, int $port, string $secure): string
    {
        $scheme = $secure === 'ssl' || $port === 465 ? 'ssl://' : '';
        return sprintf('%s%s:%d', $scheme, $host, $port);
    }

    private function sendCommand($socket, string $command, array $expectedCodes): bool
    {
        fwrite($socket, $command . "\r\n");
        return $this->expectResponse($socket, $expectedCodes);
    }

    private function expectResponse($socket, array $expectedCodes): bool
    {
        $response = '';
        $code = 0;

        while (($line = fgets($socket, 512)) !== false) {
            $response .= $line;
            if (preg_match('/^(\d{3})([ -])/', $line, $matches) === 1) {
                $code = (int) $matches[1];
                if ($matches[2] === ' ') {
                    break;
                }
            }
        }

        if (!in_array($code, $expectedCodes, true)) {
            $this->lastResponse = trim($response);
            $this->ErrorInfo = $this->lastResponse !== '' ? $this->lastResponse : 'Unexpected SMTP response';
            return false;
        }

        $this->lastResponse = trim($response);
        return true;
    }

    private function normalizeBody(string $body): string
    {
        return str_replace(["\r\n", "\r"], "\n", $body);
    }

    private function buildMessageId(): string
    {
        if ($this->MessageID !== '') {
            return $this->MessageID;
        }

        $domain = 'localhost';
        if ($this->fromEmail !== '' && str_contains($this->fromEmail, '@')) {
            $domain = substr(strrchr($this->fromEmail, '@'), 1) ?: $domain;
        }

        return sprintf('<%s@%s>', bin2hex(random_bytes(12)), $domain);
    }

    private function formatAddress(string $address, string $name = ''): string
    {
        if ($name === '') {
            return $address;
        }

        return sprintf('%s <%s>', $this->encodeHeader($name), $address);
    }

    private function encodeHeader(string $value): string
    {
        if ($value === '') {
            return '';
        }

        return $value;
    }
}
