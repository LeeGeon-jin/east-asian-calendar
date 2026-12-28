#!/usr/bin/env bash
# Pure static export for offline Capacitor Android packaging.
# Moves the iOS calendar-import API route aside (incompatible with
# `output: "export"`), builds with STATIC_EXPORT=1, then restores it.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
API_DIR="$ROOT/src/app/api"
BACKUP_DIR="$ROOT/.static-export-api-backup"

cleanup() {
  if [[ -d "$BACKUP_DIR/api" ]]; then
    rm -rf "$API_DIR"
    mv "$BACKUP_DIR/api" "$API_DIR"
    rmdir "$BACKUP_DIR" 2>/dev/null || true
  fi
}
trap cleanup EXIT

mkdir -p "$BACKUP_DIR"
rm -rf "$BACKUP_DIR/api"
mv "$API_DIR" "$BACKUP_DIR/api"
STATIC_EXPORT=1 npx next build
echo "Static export OK (API route restored)."
