<?php
declare(strict_types=1);

namespace Subtale;

use PDO;
use PDOException;
use Throwable;

function settings(): array
{
    $file = dirname(__DIR__) . '/private/waitlist.json';
    if (is_link(dirname($file)) || !is_file($file) || is_link($file)
        || (fileperms(dirname($file)) & 0077) !== 0 || (fileperms($file) & 0077) !== 0) {
        return [];
    }
    return json_decode(file_get_contents($file), true, 8, JSON_THROW_ON_ERROR);
}

function database(array $config): PDO
{
    if (!str_starts_with($config['dsn'] ?? '', 'mysql:')) {
        throw new \RuntimeException();
    }
    $db = new PDO($config['dsn'], $config['user'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 4,
    ]);
    $db->exec("SET time_zone = '+00:00', SESSION sql_mode = 'STRICT_ALL_TABLES'");
    return $db;
}

// Serialize increments per address, independently of any later signup rollback.
function allowRequest(PDO $db, string $address, string $secret): bool
{
    $ip = inet_pton($address);
    if ($ip === false || strlen($secret) < 32) {
        throw new \RuntimeException();
    }
    $window = intdiv(time(), 600);
    if (str_starts_with($ip, str_repeat("\0", 10) . "\xff\xff")) {
        $ip = substr($ip, 12);
    }
    // Group IPv6 addresses by /64. Never trust a client-supplied forwarding header.
    $bucket = hash_hmac('sha256', $window . ':' . substr($ip, 0, 8), $secret, true);
    $db->beginTransaction();
    try {
        $db->prepare('INSERT INTO request_limits (bucket, expires_at, hits) VALUES (?, FROM_UNIXTIME(?), 1)
                      ON DUPLICATE KEY UPDATE hits = LEAST(hits + 1, 6)')
            ->execute([$bucket, ($window + 1) * 600]);
        $query = $db->prepare('SELECT hits FROM request_limits WHERE bucket = ?');
        $query->execute([$bucket]);
        $hits = (int) $query->fetchColumn();
        $db->commit();
        return $hits <= 5;
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}

function socialKey(string $social): ?string
{
    if (preg_match('/^@?([a-z0-9_][a-z0-9_.-]{1,63})$/iD', $social, $match)
        || preg_match('~^(?:https?://)?(?:t\.me|telegram\.me)/([a-z0-9_]{2,64})/?$~iD', $social, $match)) {
        return '@' . strtolower($match[1]);
    }
    if (!filter_var($social, FILTER_VALIDATE_URL)) {
        return null;
    }
    $url = parse_url($social);
    if (!in_array(strtolower($url['scheme'] ?? ''), ['http', 'https'], true)
        || !str_contains($url['host'] ?? '', '.') || empty(trim($url['path'] ?? '', '/'))
        || isset($url['user']) || isset($url['port'])) {
        return null;
    }
    // Never request a submitted URL. Keep case-sensitive paths distinct.
    return strtolower($url['host']) . rtrim($url['path'], '/')
        . (isset($url['query']) ? '?' . $url['query'] : '');
}

function validate(mixed $input, string $version): ?array
{
    if (!is_array($input) || count($input) !== 6 || ($input['website'] ?? null) !== ''
        || ($input['consent'] ?? null) !== true || ($input['consentVersion'] ?? null) !== $version) {
        return null;
    }
    foreach (['name' => 100, 'email' => 254, 'social' => 255] as $key => $limit) {
        $value = $input[$key] ?? null;
        if (!is_string($value) || preg_match('/[\p{C}\p{Zl}\p{Zp}]/u', $value)
            || mb_strlen($value, 'UTF-8') > $limit) {
            return null;
        }
        $input[$key] = preg_replace('/^\s+|\s+$/u', '', $value);
    }
    $name = $input['name'];
    $email = strtolower($input['email']);
    $social = $input['social'];
    $key = socialKey($social);
    if (!preg_match('/\p{L}/u', $name) || ($email === '' && $social === '')
        || ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL))
        || ($social !== '' && $key === null)) {
        return null;
    }
    return [$name, $email ?: null, $social ?: null, $key, $version];
}

function emailEnabled(array $config): bool
{
    return ($config['email_enabled'] ?? false) === true
        && is_string($config['smtp_password'] ?? null)
        && trim($config['smtp_password']) !== '';
}

function register(PDO $db, array $values, bool $emailEnabled): bool
{
    $db->beginTransaction();
    try {
        $insert = $db->prepare('INSERT INTO applications
            (name, email, social, social_key, consent_version, created_at, consent_at)
            VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())');
        try {
            $insert->execute($values);
        } catch (PDOException $e) {
            if (($e->errorInfo[1] ?? null) !== 1062) {
                throw $e;
            }
            $db->rollBack();
            // A lost response can be retried. Never attach new details to an existing contact.
            [$name, $email, , $key, $version] = $values;
            $match = $db->prepare('SELECT 1 FROM applications
                WHERE email <=> ? AND social_key <=> ? AND name = ? AND consent_version = ?');
            $match->execute([$email, $key, $name, $version]);
            return (bool) $match->fetchColumn();
        }
        $id = $db->lastInsertId();
        $queue = $db->prepare('INSERT INTO notifications (application_id, channel, next_attempt)
                               VALUES (?, ?, UTC_TIMESTAMP())');
        $queue->execute([$id, 'telegram']);
        if ($emailEnabled) {
            $queue->execute([$id, 'email']);
        }
        return $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}
