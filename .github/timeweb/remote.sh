#!/usr/bin/env bash
# Executed via SSH stdin. Never install deployment scripts under public_html.
set -euo pipefail
umask 077
phase=$1
dest=$2
shift 2
fail() { echo "$1" >&2; exit 1; }
[[ "$dest" == "/home/c/$(id -un)/Subtale/public_html" ]] || fail "Unexpected destination"
cd -P -- "$dest"
[[ "$PWD" == "$dest" && -w . && -x . && -O . ]] || fail "Unsafe destination or permissions"

if [[ "$phase" == backend ]]; then
  cd -P ..
  [[ "$PWD" == "${dest%/*}" && -O . && -w . ]] || fail "Unsafe site root"
  [[ ! -L waitlist-app ]] || fail "Refusing backend symlink"
  if [[ ! -e waitlist-app ]]; then
    mkdir -m 700 waitlist-app
  fi
  [[ -d waitlist-app && -O waitlist-app && -w waitlist-app && -x waitlist-app &&
     "$(stat -c %a waitlist-app)" == 700 ]] || fail "Unsafe backend directory"
  cd -P waitlist-app
  for file in storage.php notifications.php worker.php; do
    [[ ! -L "$file" && ( ! -e "$file" || ( -f "$file" && -O "$file" ) ) ]] || fail "Unsafe backend file"
  done
  exit 0
elif [[ "$phase" == closed ]]; then
  # Legacy workflow phase name. Validate the private configuration without
  # draining the queue or requiring an empty production database.
  cd -P ../waitlist-app
  [[ "$PWD" == "${dest%/*}/waitlist-app" ]] || fail "Unexpected backend path"
  php=/opt/php83/bin/php
  for file in storage.php notifications.php worker.php; do
    [[ "$(stat -c %a "$file")" == 600 ]] || fail "Unexpected backend permissions"
    "$php" -l "$file"
  done
  "$php" -d display_errors=0 -d log_errors=0 <<'PHP'
<?php
require 'storage.php';
try {
    $config = Subtale\settings();
    if (!is_bool($config['enabled'] ?? null) || ($config['email_enabled'] ?? null) !== false ||
        ($config['enabled'] && (($config['consent_version'] ?? null) !== '1.0' ||
         strlen($config['rate_secret'] ?? '') < 32))) {
        exit(1);
    }
    $db = Subtale\database($config);
    foreach (['applications', 'notifications', 'request_limits'] as $table) {
        $db->query("SELECT 1 FROM $table LIMIT 0");
    }
} catch (Throwable) {
    exit(1);
}
PHP
  echo "Configuration and database checked, SMTP off"
  exit 0
elif [[ "$phase" == check-api ]]; then
  api=https://subtale.ru/api/waitlist.php
  opts=(-sS --max-time 15 -w '%{http_code}')
  [[ "$(curl "${opts[@]}" "$api")" == '{"status":"method"}405' ]] || fail "Expected GET 405"
  # An invalid origin is rejected before any database write, including rate limits.
  expected=$(/opt/php83/bin/php -r 'require "../waitlist-app/storage.php";
    $config = Subtale\settings();
    if (!is_bool($config["enabled"] ?? null)) exit(1);
    echo $config["enabled"] ? "invalid" : "closed";')
  if [[ "$expected" == invalid ]]; then
    response='{"status":"invalid"}403'
  else
    response='{"status":"closed"}503'
  fi
  [[ "$(curl "${opts[@]}" -H 'Origin: https://example.invalid' -H 'Content-Type: application/json' -d '{}' "$api")" == "$response" ]] || fail "Unexpected registration state"
  echo "GET 405, POST rejected as expected"
  exit 0
elif [[ "$phase" == prepare ]]; then
  command -v rsync >/dev/null
  for file in "$@"; do
    [[ ! -L "$file" && ( ! -e "$file" || -f "$file" ) ]] || fail "Unsafe file: $file"
    while [[ "$file" == */* ]]; do
      file=${file%/*}
      [[ ! -L "$file" && ( ! -e "$file" || ( -d "$file" && -w "$file" && -x "$file" ) ) ]] || fail "Unsafe directory: $file"
    done
  done
elif [[ "$phase" == finish ]]; then
  [[ -s index.html && ! -L index.html ]] || fail "Invalid index.html"
else
  exit 1
fi

[[ ! -L index.htm ]] || fail "Refusing index.htm symlink"
if [[ -e index.htm ]]; then
  [[ -f index.htm ]] || fail "Invalid index.htm"
  # Only the original Timeweb placeholder inspected before the first release.
  echo '63b70421b1677a7f74c78b82de5df90b6120ab36ac28aaf4efc833c44cc26935  index.htm' | sha256sum --check -
  backup=../index.htm.timeweb-original
  [[ ! -L "$backup" ]] || fail "Refusing backup symlink"
  if [[ "$phase" == prepare && ! -e "$backup" ]]; then
    cp -n -- index.htm "$backup"
  fi
  [[ -f "$backup" ]] && cmp -- index.htm "$backup" || fail "Backup mismatch"
  if [[ "$phase" == finish ]]; then
    unlink index.htm
    echo "Stock page archived outside public_html"
  fi
fi
