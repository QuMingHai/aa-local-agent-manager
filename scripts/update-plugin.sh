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

if [ -x "$PLUGIN_DIR/scripts/backup.sh" ]; then
  echo "[update] creating backup snapshot"
  "$PLUGIN_DIR/scripts/backup.sh" || true
fi

if [ -d "$PLUGIN_DIR/.git" ]; then
  echo "[update] pulling latest changes"
  git -C "$PLUGIN_DIR" pull --ff-only
else
  echo "[update] current directory is not a git clone, skip git pull"
fi

echo "[update] relinking plugin"
"$OPENCLAW_BIN" plugins install --link "$PLUGIN_DIR"
"$OPENCLAW_BIN" plugins enable aa-local-agent-manager || true
"$OPENCLAW_BIN" gateway restart

echo "[update] done"
