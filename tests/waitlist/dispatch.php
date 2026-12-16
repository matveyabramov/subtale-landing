<?php
declare(strict_types=1);

namespace Subtale;

require $argv[1] . '/storage.php';
require $argv[1] . '/notifications.php';

function check(bool $ok): void
{
    if (!$ok) {
        throw new \RuntimeException('Notification test failed');
    }
}

$db = database(settings());
check(!emailEnabled(['smtp_password' => 'fixture']));
check(!emailEnabled(['email_enabled' => true]));
check(!emailEnabled(['email_enabled' => 'true', 'smtp_password' => 'fixture']));
$seen = [];
$failed = dispatch($db, function ($channel, $count) use (&$seen) {
    check($count === 3);
    $seen[] = $channel;
    if ($channel === 'email') {
        throw new \RuntimeException('Delivery failed');
    }
    return true;
});
check($failed === 0 && $seen === ['telegram', 'telegram', 'telegram']);
check((int) $db->query("SELECT attempts FROM notifications WHERE channel = 'email'")->fetchColumn() === 0);
check(dispatch($db, function () { throw new \RuntimeException(); }, true) === 1);
check((int) $db->query('SELECT COUNT(*) FROM notifications WHERE sent_at IS NOT NULL')->fetchColumn() === 3);
check((int) $db->query('SELECT COUNT(*) FROM notifications WHERE next_attempt > UTC_TIMESTAMP()')->fetchColumn() === 1);
$db->exec('UPDATE notifications SET next_attempt = UTC_TIMESTAMP(), attempts = 7 WHERE sent_at IS NULL');
check(dispatch($db, fn() => false, true) === 1);
check((int) $db->query('SELECT COUNT(*) FROM notifications WHERE next_attempt IS NOT NULL')->fetchColumn() === 0);
