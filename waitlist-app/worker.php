<?php
declare(strict_types=1);

namespace Subtale;

if (PHP_SAPI !== 'cli') {
    exit(1);
}
ini_set('display_errors', '0');
ini_set('zend.exception_ignore_args', '1');
try {
    require __DIR__ . '/storage.php';
    require __DIR__ . '/notifications.php';
    $config = settings();
    $db = database($config);
    $lock = fopen(dirname(__DIR__) . '/private/worker.lock', 'c');
    if (!flock($lock, LOCK_EX | LOCK_NB, $busy)) {
        exit($busy ? 0 : 1);
    }
    $db->exec('DELETE FROM request_limits WHERE expires_at <= UTC_TIMESTAMP() LIMIT 5000');
    if (($config['notifications'] ?? false) === true) {
        $failed = dispatch($db,
            fn(string $channel, int $count) => deliver($channel, $count, $config),
            emailEnabled($config)
        );
        if ($failed) {
            fwrite(STDERR, "Waitlist notification failures: $failed\n");
            exit(1);
        }
    }
} catch (\Throwable) {
    fwrite(STDERR, "Waitlist worker unavailable\n");
    exit(1);
}
