#!/bin/sh
set -eu

if [ "${1:-}" = "" ]; then
  echo "Usage: $0 <backup-dir>" >&2
  exit 1
fi

BACKUP_DIR="$1"
STATE_DIR="${OPENCLAW_STATE_DIR:-$HOME/.openclaw}"
PLUGIN_DIR="${2:-$HOME/openclaw-plugins/aa-local-agent-manager}"

if [ ! -f "$BACKUP_DIR/.openclaw.tar.gz" ]; then
  echo "Missing $BACKUP_DIR/.openclaw.tar.gz" >&2
  exit 1
fi

rm -rf "$STATE_DIR"
mkdir -p "$(dirname "$STATE_DIR")"
tar -C "$(dirname "$STATE_DIR")" -xzf "$BACKUP_DIR/.openclaw.tar.gz"

PLUGIN_ARCHIVE=""
if [ -f "$BACKUP_DIR/aa-local-agent-manager.tar.gz" ]; then
  PLUGIN_ARCHIVE="$BACKUP_DIR/aa-local-agent-manager.tar.gz"
elif [ -f "$BACKUP_DIR/agent-manager.tar.gz" ]; then
  PLUGIN_ARCHIVE="$BACKUP_DIR/agent-manager.tar.gz"
fi

if [ "$PLUGIN_ARCHIVE" != "" ]; then
  rm -rf "$PLUGIN_DIR"
  mkdir -p "$(dirname "$PLUGIN_DIR")"
  tar -C "$(dirname "$PLUGIN_DIR")" -xzf "$PLUGIN_ARCHIVE"
fi

echo "Restored from $BACKUP_DIR"
