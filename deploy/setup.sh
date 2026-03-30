#!/bin/bash
# ============================================================
# Arena — EC2 Setup Script
# Run as root on a fresh Amazon Linux 2023 or Ubuntu 22.04
# Usage: sudo bash setup.sh
# ============================================================
set -euo pipefail

APP_USER="rumbo"
APP_DIR="/opt/arena"
REPO_URL="https://github.com/tavomed/arena.git"
BRANCH="main"

echo "=== 1. System packages ==="
if command -v dnf &>/dev/null; then
    # Amazon Linux 2023
    dnf update -y
    dnf install -y python3.11 python3.11-pip git
    PYTHON=python3.11
elif command -v apt &>/dev/null; then
    # Ubuntu 22.04+
    apt update -y
    apt install -y python3 python3-pip python3-venv git
    PYTHON=python3
else
    echo "Unsupported OS"; exit 1
fi

echo "=== 2. Create app user ==="
id "$APP_USER" &>/dev/null || useradd -r -m -s /bin/bash "$APP_USER"

echo "=== 3. Clone repo ==="
if [ -d "$APP_DIR" ]; then
    echo "Directory exists, pulling latest..."
    cd "$APP_DIR"
    git pull origin "$BRANCH"
else
    git clone -b "$BRANCH" "$REPO_URL" "$APP_DIR"
fi
chown -R "$APP_USER:$APP_USER" "$APP_DIR"

echo "=== 4. Python virtualenv + dependencies ==="
cd "$APP_DIR"
sudo -u "$APP_USER" $PYTHON -m venv .venv
sudo -u "$APP_USER" .venv/bin/pip install --upgrade pip
sudo -u "$APP_USER" .venv/bin/pip install -r requirements.txt

echo "=== 5. Install systemd services ==="
cp deploy/arena.service /etc/systemd/system/
cp deploy/arena-sync.service /etc/systemd/system/
cp deploy/arena-sync.timer /etc/systemd/system/
cp deploy/arena-sudoers /etc/sudoers.d/arena
chmod 440 /etc/sudoers.d/arena
systemctl daemon-reload

echo "=== 6. Start app ==="
systemctl enable --now arena.service
echo "App running on port 8000"

echo "=== 7. Start auto-sync (every 30s) ==="
systemctl enable --now arena-sync.timer
echo "Auto-sync enabled"

echo "=== 8. Open firewall ==="
# Security group handles this on AWS, but just in case:
if command -v firewall-cmd &>/dev/null; then
    firewall-cmd --permanent --add-port=8000/tcp
    firewall-cmd --reload
elif command -v ufw &>/dev/null; then
    ufw allow 8000/tcp
fi

echo ""
echo "============================================================"
echo "  ✅ Arena deployed!"
echo "  URL: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo '<YOUR-IP>'):8000"
echo "  Logs: journalctl -u arena -f"
echo "  Sync: journalctl -u arena-sync -f"
echo "============================================================"
