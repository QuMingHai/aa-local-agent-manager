#!/usr/bin/env bash
set -euo pipefail

PLUGIN_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OPENCLAW_BIN="${OPENCLAW_BIN:-openclaw}"

if ! command -v "$OPENCLAW_BIN" >/dev/null 2>&1; then
  if [ -x "$HOME/.npm-global/bin/openclaw" ]; then
    OPENCLAW_BIN="$HOME/.npm-global/bin/openclaw"
  else
    echo "openclaw 命令未找到。请先安装 OpenClaw CLI。" >&2
    exit 1
  fi
fi

echo "[install] linking plugin from: $PLUGIN_DIR"
"$OPENCLAW_BIN" plugins install --link "$PLUGIN_DIR"
"$OPENCLAW_BIN" plugins enable aa-local-agent-manager || true
"$OPENCLAW_BIN" gateway restart

echo "[install] done"
echo "[install] route: /plugins/aa-local-agent-manager"
