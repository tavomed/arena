# Rumbo al 5to Partido — Deployment Guide

## Architecture

**Server-based**: All game state (players, scores, modules, codes) lives in a SQLite database on the server. Players connect via browser to the same URL -- the leaderboard, proctor controls, and all state are shared across all devices.

```
Browser (any device) --> HTTPS --> Server (FastAPI + SQLite)
                                      |
                              Serves static files + API
```

### Tech Stack
- **Backend**: Python 3.10+ / FastAPI / SQLite
- **Frontend**: React 18 (CDN, no build step) + vanilla JS

### Module Codes (defaults, proctor can change at runtime)

| Module | Default Code | Status |
|--------|-------------|--------|
| Cisco ISE | `ISE2026` | Full content (30 Qs, 6 tickets, 4 briefs, 10 scenarios) |
| Secure Firewall | `FW2026` | Placeholder (3 Qs, 1 ticket, 1 brief, 1 scenario) |
| Secure Access | `SSE2026` | Placeholder (3 Qs, 1 ticket, 1 brief, 1 scenario) |
| **Master (all modules)** | `RUMBO2026` | Activates all modules at once |

### 4 Competition Phases

1. **Reconocimiento de Campo** (Speed Quiz -- 25 min)
2. **VAR** (Troubleshooting -- 30 min)
3. **Game Plan** (Design + BOM -- 60 min)
4. **Zona Mixta** (Objection Handling -- 20 min)

---

## Files

```
server.py                 # FastAPI backend (API + static file serving)
requirements.txt          # Python dependencies
api.js                    # Frontend API client (replaces localStorage)
index.html                # Main HTML + all CSS
modules/
  registry.js             # Module registry (GAME_MODULES, registerModule)
  ise.js                  # ISE module definition
  firewall.js             # Secure Firewall module definition
  secure-access.js        # Secure Access module definition
data-quiz.js              # 30 ISE quiz questions
data-tickets.js           # 6 ISE trouble tickets
data-briefs.js            # 4 ISE customer briefs
data-curveballs.js        # 10 ISE Zona Mixta scenarios
app-part1.js              # Registration, Module Selection, Leaderboard, Quiz Phase
app-part2.js              # VAR, Game Plan, Zona Mixta, Proctor Dashboard, Main App
```

---

## Quick Start (Local)

```bash
cd ise-rumbo-5to-partido
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python server.py
```

Open `http://localhost:8000` in your browser. API docs at `http://localhost:8000/docs`.

Other devices on the same network: `http://YOUR_IP:8000`.

---

## Deploy on AWS EC2

### 1. Launch Instance
- AMI: Amazon Linux 2023 or Ubuntu 22.04
- Instance type: `t3.micro` (sufficient for 50 players)
- Security group: Allow inbound TCP 80 and 443 (HTTPS)

### 2. Install & Setup

```bash
# SSH into the instance
ssh ec2-user@YOUR_EC2_IP

# Install Python
sudo yum install python3 python3-pip -y   # Amazon Linux
# or: sudo apt install python3 python3-pip python3-venv -y  # Ubuntu

# Upload files (from local machine)
scp -r ise-rumbo-5to-partido/ ec2-user@YOUR_EC2_IP:~/

# Setup on server
cd ~/ise-rumbo-5to-partido
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Run on port 80 (requires sudo or CAP_NET_BIND)
sudo PORT=80 .venv/bin/python server.py
```

### 3. Run as Background Service (systemd)

```bash
sudo tee /etc/systemd/system/rumbo5to.service << 'EOF'
[Unit]
Description=Rumbo al 5to Partido
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/home/ec2-user/ise-rumbo-5to-partido
Environment=PORT=80
ExecStart=/home/ec2-user/ise-rumbo-5to-partido/.venv/bin/python server.py
Restart=always

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl enable rumbo5to
sudo systemctl start rumbo5to
```

### 4. HTTPS (Optional but Recommended)

Use nginx as reverse proxy with Let's Encrypt:

```bash
sudo yum install nginx certbot python3-certbot-nginx -y
```

```nginx
# /etc/nginx/conf.d/rumbo5to.conf
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo certbot --nginx -d your-domain.com
```

---

## Proctor / Facilitator

### Login
Enter any module code or master code on the registration page, then click "Entrar como Facilitador".

### Dashboard (accessible from any device)
The proctor sees:
- **Code Management**: Change activation codes at runtime (persisted on server)
- **Team Summary**: Score totals per team
- **Player Management**: Click any player row to expand:
  - Reset individual power-ups or all power-ups
  - Re-queue any quiz question (subtracts points, player re-answers)
- **Quiz answers**: Gold "RESPUESTA" badges on correct options
- **Zona Mixta scoring**: Award points per team (Debil +100, Parcial +250, Solida +500)

### Key Difference from Previous Version
The proctor can now manage **any player on any device** -- all data lives on the server.

---

## Database

- **Location**: `rumbo5to.db` (SQLite, same directory as server.py)
- **Backup**: `cp rumbo5to.db rumbo5to.db.backup`
- **Reset all data**: Stop server, delete `rumbo5to.db`, restart server
- **Override location**: `R5P_DB_PATH=/path/to/db.sqlite .venv/bin/python server.py`

---

## API Reference

Full interactive API docs available at `http://YOUR_SERVER/docs` (Swagger UI).

Key endpoints:
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/register` | Register player or proctor |
| GET | `/api/leaderboard` | Sorted player scores |
| GET | `/api/all-players` | All players with full data (proctor) |
| POST | `/api/activate-module` | Activate a game module |
| POST | `/api/set-module-code` | Change activation code |
| POST | `/api/save-quiz-progress` | Save quiz answers |
| POST | `/api/reset-power-up` | Reset player power-up |
| POST | `/api/requeue-question` | Re-queue a quiz question |
| POST | `/api/award-points` | Award points to a player |

---

## Event Day Checklist

1. Start the server: `.venv/bin/python server.py`
2. Verify URL accessible from all participant devices
3. Enter master code `RUMBO2026` and click "Entrar como Facilitador"
4. (Optional) Change codes from the Proctor Dashboard
5. Share the module activation code with players
6. Players register on their own devices -- leaderboard updates in real-time
7. Start Phase 1 (Reconocimiento de Campo), click "Iniciar Timer"
8. Progress through phases using tab navigation
9. In Phase 4 (Zona Mixta), award points to teams
10. Final scores visible on the shared leaderboard
