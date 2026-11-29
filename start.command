#!/bin/sh
# Double-click this on a Mac to start Webia from this folder (or USB stick).
cd "$(dirname "$0")" || exit 1
case "$(uname -m)" in
  arm64) BIN=bin/webia-serve-mac-arm64 ;;
  *) BIN=bin/webia-serve-mac-x64 ;;
esac
# A fresh copy of the source has no programs yet: build them if Go is here.
if [ ! -f "$BIN" ] && [ -f scripts/build.sh ] && command -v go >/dev/null 2>&1; then
  echo "First start: building Webia's program (this takes a minute)..."
  sh scripts/build.sh
fi
if [ ! -f "$BIN" ]; then
  echo "Webia's program for this Mac is missing ($BIN)."
  echo "Copy the USB kit again, or install Go (https://go.dev/dl) and start this once more."
  read -r _
  exit 1
fi
# Files copied from the internet or a stick can carry a quarantine flag; clear it
# for Webia's own program so macOS lets it start.
xattr -d com.apple.quarantine "$BIN" 2>/dev/null
chmod +x "$BIN" 2>/dev/null
exec "$BIN" "$@"
