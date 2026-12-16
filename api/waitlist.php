<?php
declare(strict_types=1);

namespace Subtale;

ini_set('display_errors', '0');
ini_set('zend.exception_ignore_args', '1');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, string $code): never
{
    http_response_code($status);
    echo json_encode(['status' => $code]);
    exit;
}

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        header('Allow: POST');
        respond(405, 'method');
    }
    require dirname(__DIR__, 2) . '/waitlist-app/storage.php';
    $config = settings();
    $version = $config['consent_version'] ?? '';
    if (($config['enabled'] ?? false) !== true || !is_string($version)
        || !preg_match('/^[0-9][A-Za-z0-9._-]{0,63}$/D', $version)) {
        respond(503, 'closed');
    }
    if (($_SERVER['HTTP_ORIGIN'] ?? '') !== 'https://subtale.ru') {
        respond(403, 'origin');
    }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
        respond(415, 'content');
    }
    if (($_SERVER['CONTENT_LENGTH'] ?? 0) > 4096) {
        respond(413, 'size');
    }
    $db = database($config);
    if (!allowRequest($db, $_SERVER['REMOTE_ADDR'], $config['rate_secret'])) {
        header('Retry-After: ' . (600 - time() % 600));
        respond(429, 'limited');
    }
    $body = file_get_contents('php://input', false, null, 0, 4097);
    if (strlen($body) > 4096) {
        respond(413, 'size');
    }
    $values = validate(json_decode($body, true, 4), $version);
    if ($values === null) {
        respond(422, 'invalid');
    }
    if (!register($db, $values, emailEnabled($config))) {
        respond(409, 'conflict');
    }
    respond(200, 'saved');
} catch (\Throwable) {
    respond(503, 'unavailable');
}
