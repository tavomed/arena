#!/bin/bash
# Git pull and restart if changes detected
set -euo pipefail

cd /opt/arena

# Fetch and check for changes
git fetch origin main --quiet
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" != "$REMOTE" ]; then
    echo "[sync] Changes detected: $LOCAL → $REMOTE"
    git pull origin main --quiet
    
    # Reinstall deps if requirements.txt changed
    if git diff "$LOCAL" "$REMOTE" --name-only | grep -q "requirements.txt"; then
        echo "[sync] requirements.txt changed, updating deps..."
        .venv/bin/pip install -r requirements.txt --quiet
    fi
    
    # Restart the app
    sudo systemctl restart arena.service
    echo "[sync] App restarted with $(git log -1 --format='%h %s')"
else
    # No output on no-change to keep logs clean
    :
fi
