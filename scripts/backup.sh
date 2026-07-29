#!/bin/bash
# CloudVault AI Database Backup Script

BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/cloudvault_backup_$TIMESTAMP.sql"

mkdir -p $BACKUP_DIR

echo "🔄 Starting database backup..."
pg_dump "$DATABASE_URL" > "$BACKUP_FILE"

if [ $? -eq 0 ]; then
    echo "✅ Backup created: $BACKUP_FILE"
    # Compress backup
    gzip "$BACKUP_FILE"
    echo "📦 Backup compressed: $BACKUP_FILE.gz"
else
    echo "❌ Backup failed"
    exit 1
fi
