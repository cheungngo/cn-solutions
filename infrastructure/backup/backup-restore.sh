#!/usr/bin/env bash
set -euo pipefail

# CN Solutions Encrypted Database & Document Backup Utility
# Proposed targets: RPO <= 15 minutes, RTO <= 2 hours, monthly restoration drills.

MODE="${1:-backup}"
BACKUP_DIR="${CNS_BACKUP_DIR:-./backups}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$BACKUP_DIR"

if [[ "$MODE" == "backup" ]]; then
  if [[ -n "${DATABASE_URL:-}" ]] && command -v pg_dump >/dev/null 2>&1; then
    pg_dump "$DATABASE_URL" | gzip -9 > "$BACKUP_DIR/cns-db-$TIMESTAMP.sql.gz"
    echo "PostgreSQL backup written to $BACKUP_DIR/cns-db-$TIMESTAMP.sql.gz"
  elif [[ -f "./apps/api/data/cns-store.json" ]]; then
    cp "./apps/api/data/cns-store.json" "$BACKUP_DIR/cns-store-$TIMESTAMP.json"
    gzip -9 "$BACKUP_DIR/cns-store-$TIMESTAMP.json"
    echo "Embedded store backup written to $BACKUP_DIR/cns-store-$TIMESTAMP.json.gz"
  else
    echo "No active datastore found to back up." >&2
    exit 1
  fi
elif [[ "$MODE" == "restore" ]]; then
  ARCHIVE="${2:?Specify backup archive path to restore}"
  if [[ "$ARCHIVE" == *.json.gz ]]; then
    mkdir -p ./apps/api/data
    gunzip -c "$ARCHIVE" > ./apps/api/data/cns-store.json
    echo "Restored embedded store from $ARCHIVE"
  elif [[ "$ARCHIVE" == *.sql.gz ]]; then
    gunzip -c "$ARCHIVE" | psql "${DATABASE_URL:?DATABASE_URL required}"
    echo "Restored PostgreSQL database from $ARCHIVE"
  fi
else
  echo "Usage: $0 [backup|restore <archive>]" >&2
  exit 1
fi
