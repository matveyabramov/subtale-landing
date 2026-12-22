<?php
declare(strict_types=1);

// Stable short address for unclickable TikTok profile text.
// No input is accepted; the destination is intentionally fixed.
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('Location: https://subtale.ru/?utm_source=tiktok&utm_medium=social&utm_campaign=review_4d&utm_content=bio#example', true, 302);
exit;
