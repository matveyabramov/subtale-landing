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

if [[ "$phase" == prepare ]]; then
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
