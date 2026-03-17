#!/bin/sh
set -eu

STATE_DIR="${OPENCLAW_STATE_DIR:-$HOME/.openclaw}"
PLUGIN_DIR="${1:-$HOME/openclaw-plugins/aa-local-agent-manager}"
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="$HOME/openclaw-backups/aa-local-agent-manager-$STAMP"

mkdir -p "$BACKUP_DIR"

tar -C "$(dirname "$STATE_DIR")" -czf "$BACKUP_DIR/.openclaw.tar.gz" "$(basename "$STATE_DIR")"

if [ -d "$PLUGIN_DIR" ]; then
  tar -C "$(dirname "$PLUGIN_DIR")" -czf "$BACKUP_DIR/aa-local-agent-manager.tar.gz" "$(basename "$PLUGIN_DIR")"
fi

if command -v openclaw >/dev/null 2>&1; then
  openclaw --version >"$BACKUP_DIR/version.txt" || true
fi

printf '%s\n' "$BACKUP_DIR"
