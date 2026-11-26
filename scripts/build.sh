#!/bin/sh
# Builds webia-serve for every computer a USB stick may meet, into bin/.
# Needs Go 1.24 or newer. Run from anywhere: sh scripts/build.sh
set -eu
cd "$(dirname "$0")/.."
VERSION="${VERSION:-$(git describe --tags --always --dirty 2>/dev/null || echo dev)}"
mkdir -p bin
for target in darwin/arm64:mac-arm64 darwin/amd64:mac-x64 linux/amd64:linux-x64 linux/arm64:linux-arm64 windows/amd64:windows-x64; do
  goos=${target%%/*}; rest=${target#*/}; goarch=${rest%%:*}; name=${rest#*:}
  ext=""; [ "$goos" = windows ] && ext=".exe"
  CGO_ENABLED=0 GOOS=$goos GOARCH=$goarch go build -trimpath -ldflags "-s -w -X main.version=$VERSION" -o "bin/webia-serve-$name$ext" ./serve
  echo "built bin/webia-serve-$name$ext"
done
