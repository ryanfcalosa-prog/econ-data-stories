#!/usr/bin/env bash
# One-time setup of the molikit renderer on the Spark. Everything stays inside ~/shorts-lab:
# Node.js (official arm64/x64 tarball) in .node/, Playwright + Chromium in molikit/ and .pw-browsers/,
# the Fluent Emoji object pack in molikit/assets/. No sudo, no system changes.
set -euo pipefail
LAB="$(cd "$(dirname "$0")/.." && pwd)"
cd "$LAB"
NODE_VER=v22.12.0
ARCH=$(uname -m); case "$ARCH" in aarch64|arm64) NA=arm64;; x86_64) NA=x64;; *) echo "unknown arch $ARCH"; exit 1;; esac
if ! command -v node >/dev/null 2>&1 && [ ! -x "$LAB/.node/bin/node" ]; then
  echo "installing Node.js $NODE_VER ($NA) into $LAB/.node"
  mkdir -p .node && curl -fsSL "https://nodejs.org/dist/$NODE_VER/node-$NODE_VER-linux-$NA.tar.xz" | tar xJ --strip-components=1 -C .node
fi
export PATH="$LAB/.node/bin:$PATH"
export PLAYWRIGHT_BROWSERS_PATH="$LAB/.pw-browsers"
cd molikit
[ -f package.json ] || echo '{"name":"molikit","private":true}' > package.json
npm install --no-audit --no-fund playwright@1 >/dev/null
npx playwright install chromium
cd "$LAB"
python3 tools/build_fluent_pack.py
node molikit/dump_catalog.js
echo "molikit ready. Before each run:  export PATH=$LAB/.node/bin:\$PATH PLAYWRIGHT_BROWSERS_PATH=$LAB/.pw-browsers"
