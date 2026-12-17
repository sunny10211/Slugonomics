#!/usr/bin/env bash
# Korean and Chinese fonts for rendering the ko/zh versions (Noto Sans KR/SC, SIL OFL).
# They are only needed on the machine that renders, so they are not committed.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p fonts && cd fonts
for p in noto-sans-kr noto-sans-sc; do
  [ -d "$p" ] && continue
  npm pack "@fontsource/$p" >/dev/null 2>&1 && tar xzf fontsource-$p-*.tgz && mv package "$p" && rm fontsource-$p-*.tgz
done
echo "fonts ready in video/fonts/"
