<?php
declare(strict_types=1);

namespace Subtale;

use PDO;
use Throwable;

const MAILBOX = 'hello@subtale.ru';

function deliver(string $channel, int $count, array $config): bool
{
    $message = "Новая заявка на бета-тест SUBTALE. Всего заявок: $count.";
    $options = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_FOLLOWLOCATION => false,
    ];
    if ($channel === 'telegram') {
        $token = $config['bot_token'] ?? '';
        $chat = $config['chat_id'] ?? '';
        if (!preg_match('/^\d+:[A-Za-z0-9_-]+$/D', $token) || !preg_match('/^[1-9]\d*$/D', $chat)) {
            return false;
        }
        $curl = curl_init("https://api.telegram.org/bot$token/sendMessage");
        $options[CURLOPT_POSTFIELDS] = http_build_query(['chat_id' => $chat, 'text' => $message]);
    } elseif ($channel === 'email') {
        $to = $config['recipient'] ?? MAILBOX;
        if (empty($config['smtp_password']) || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
            return false;
        }
        $mail = "From: SUBTALE <" . MAILBOX . ">\r\nTo: <$to>\r\n"
            . "Date: " . gmdate(DATE_RFC2822) . "\r\nSubject: SUBTALE - new beta signup\r\n"
            . "Message-ID: <" . bin2hex(random_bytes(16)) . "@subtale.ru>\r\n"
            . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n"
            . "Content-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($message));
        $stream = fopen('php://memory', 'w+');
        fwrite($stream, $mail);
        rewind($stream);
        $curl = curl_init('smtps://smtp.timeweb.ru:465');
        $options += [
            CURLOPT_USERNAME => MAILBOX,
            CURLOPT_PASSWORD => $config['smtp_password'],
            CURLOPT_MAIL_FROM => '<' . MAILBOX . '>',
            CURLOPT_MAIL_RCPT => ["<$to>"],
            CURLOPT_UPLOAD => true,
            CURLOPT_INFILE => $stream,
            CURLOPT_INFILESIZE => strlen($mail),
        ];
    } else {
        return false;
    }
    if (!curl_setopt_array($curl, $options)) {
        return false;
    }
    $response = curl_exec($curl);
    $code = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    if ($response === false) {
        return false;
    }
    return $channel === 'email' ? $code === 250
        : $code === 200 && (json_decode($response, true)['ok'] ?? false) === true;
}

// The cron entrypoint holds an exclusive lock. No transaction spans network I/O.
function dispatch(PDO $db, callable $send, bool $emailEnabled = false): int
{
    $jobs = $db->prepare("SELECT application_id, channel, attempts FROM notifications
        WHERE next_attempt <= UTC_TIMESTAMP() AND (channel = 'telegram' OR ? = 1)
        ORDER BY next_attempt, application_id LIMIT 10");
    $jobs->execute([(int) $emailEnabled]);
    $total = $db->prepare('SELECT COUNT(*) FROM applications
        WHERE EXISTS (SELECT 1 FROM applications WHERE id = ?)');
    $update = $db->prepare('UPDATE notifications SET attempts = attempts + 1,
        sent_at = IF(?, UTC_TIMESTAMP(), NULL), next_attempt = FROM_UNIXTIME(?)
        WHERE application_id = ? AND channel = ?');
    $failed = 0;
    $deadline = time() + 40;
    foreach ($jobs as $job) {
        if (time() >= $deadline) {
            break;
        }
        $total->execute([$job['application_id']]);
        $count = (int) $total->fetchColumn();
        if ($count === 0) {
            continue; // Removed while a previous job was being delivered.
        }
        try {
            $ok = $send($job['channel'], $count);
        } catch (Throwable) {
            $ok = false;
        }
        $next = null;
        if (!$ok) {
            ++$failed;
            if ($job['attempts'] < 7) {
                $next = time() + 60 * (2 ** $job['attempts']);
            }
        }
        $update->execute([(int) $ok, $next, $job['application_id'], $job['channel']]);
    }
    return $failed;
}
