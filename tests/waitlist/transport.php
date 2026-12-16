<?php
declare(strict_types=1);

namespace Subtale;

require 'waitlist-app/notifications.php';

// Resolve only the expected production URLs to disposable local TLS fixtures.
function curl_init(string $url): \CurlHandle
{
    global $argv;
    $local = match ($url) {
        'https://api.telegram.org/bot1:fixture/sendMessage' => "https://127.0.0.1:$argv[2]/bot1:fixture/sendMessage",
        'smtps://smtp.timeweb.ru:465' => "smtps://127.0.0.1:$argv[2]",
    };
    $handle = \curl_init($local);
    \curl_setopt_array($handle, [CURLOPT_CAINFO => $argv[1], CURLOPT_PROXY => '']);
    return $handle;
}

$config = ['bot_token' => '1:fixture', 'chat_id' => '7', 'smtp_password' => 'fixture'];
foreach (['telegram', 'email'] as $channel) {
    if (!deliver($channel, 7, $config) || deliver($channel, 7, $config)) {
        throw new \RuntimeException("Unexpected $channel status");
    }
}
