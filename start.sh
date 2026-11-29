#!/bin/sh
# Run this on Linux to start Webia from this folder (or USB stick): sh start.sh
cd "$(dirname "$0")" || exit 1
case "$(uname -m)" in
  aarch64|arm64) BIN=bin/webia-serve-linux-arm64 ;;
  *) BIN=bin/webia-serve-linux-x64 ;;
esac
# A fresh copy of the source has no programs yet: build them if Go is here.
if [ ! -f "$BIN" ] && [ -f scripts/build.sh ] && command -v go >/dev/null 2>&1; then
  echo "First start: building Webia's program (this takes a minute)..."
  sh scripts/build.sh
fi
if [ ! -f "$BIN" ]; then
  echo "Webia's program for this computer is missing ($BIN)."
  exit 1
fi
# A stick formatted exFAT or FAT keeps no run permission: run a copy from /tmp then.
if [ ! -x "$BIN" ] && ! chmod +x "$BIN" 2>/dev/null; then
  TMP="${TMPDIR:-/tmp}/webia-serve-$$"
  cp "$BIN" "$TMP" && chmod +x "$TMP" && exec "$TMP" -root "$(pwd)" "$@"
fi
exec "./$BIN" "$@"
