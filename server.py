#!/usr/bin/env python3
"""
Rumbo al 5to Partido — Backend Server
FastAPI + SQLite for shared game state across all players/devices.
Multi-tenant: support multiple concurrent game rooms.
"""

import json
import hashlib
import os
import random
import time
import sqlite3
import uuid
import secrets
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from contextlib import contextmanager
from pathlib import Path
from typing import Optional
from datetime import datetime, timedelta

from fastapi import FastAPI, HTTPException, UploadFile, File, Depends, Header, Request, Query
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel

# ── OpenAI for AI grading ───────────────────────────────────
try:
    from openai import OpenAI
    _openai_client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY", ""))
    _openai_available = bool(os.environ.get("OPENAI_API_KEY"))
except ImportError:
    _openai_client = None
    _openai_available = False

import bcrypt
import io, csv

# ── Config ──────────────────────────────────────────────────
DB_PATH = os.environ.get("R5P_DB_PATH", "rumbo5to.db")
STATIC_DIR = Path(__file__).parent

# SMTP config for password reset emails
SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD", "")
SMTP_FROM = os.environ.get("SMTP_FROM", "noreply@rumbo5to.local")
APP_URL = os.environ.get("APP_URL", "http://localhost:8000")

app = FastAPI(title="Rumbo al 5to Partido API", version="1.0.0")


# ── Database ────────────────────────────────────────────────
@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_db() as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS games (
                game_id TEXT PRIMARY KEY,
                name TEXT NOT NULL DEFAULT '',
                location TEXT NOT NULL DEFAULT '',
                created_by TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'active',
                created_at REAL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS players (
                game_id TEXT NOT NULL DEFAULT 'default',
                email TEXT NOT NULL,
                name TEXT NOT NULL,
                team TEXT NOT NULL DEFAULT '',
                score INTEGER DEFAULT 0,
                streak INTEGER DEFAULT 0,
                quiz_progress TEXT DEFAULT '[]',
                power_ups TEXT DEFAULT '{"packet":true,"phone":true,"posture":true,"reauth":true}',
                bom_uploads TEXT DEFAULT '{}',
                is_proctor INTEGER DEFAULT 0,
                is_captain INTEGER DEFAULT 0,
                current_module TEXT DEFAULT '',
                last_update REAL DEFAULT 0,
                PRIMARY KEY (game_id, email)
            );
            CREATE TABLE IF NOT EXISTS game_state (
                game_id TEXT NOT NULL DEFAULT 'default',
                key TEXT NOT NULL,
                value TEXT NOT NULL,
                PRIMARY KEY (game_id, key)
            );
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                game_id TEXT NOT NULL DEFAULT 'default',
                email TEXT NOT NULL,
                name TEXT NOT NULL DEFAULT '',
                type TEXT NOT NULL DEFAULT 'bug',
                context TEXT NOT NULL DEFAULT '',
                message TEXT NOT NULL,
                rating INTEGER DEFAULT 0,
                timestamp REAL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS flags (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                game_id TEXT NOT NULL DEFAULT 'default',
                reporter_email TEXT NOT NULL,
                reporter_name TEXT NOT NULL DEFAULT '',
                content_type TEXT NOT NULL,
                content_id TEXT NOT NULL,
                module TEXT NOT NULL DEFAULT '',
                reason TEXT NOT NULL,
                suggested_fix TEXT DEFAULT '',
                content_snapshot TEXT DEFAULT '',
                status TEXT DEFAULT 'open',
                admin_notes TEXT DEFAULT '',
                created_at REAL DEFAULT 0,
                updated_at REAL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS ticket_answers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                game_id TEXT NOT NULL DEFAULT 'default',
                email TEXT NOT NULL,
                ticket_id TEXT NOT NULL,
                module TEXT NOT NULL DEFAULT '',
                answer TEXT NOT NULL,
                ai_score INTEGER DEFAULT 0,
                ai_available INTEGER DEFAULT 1,
                ai_feedback TEXT DEFAULT '',
                proctor_score INTEGER DEFAULT -1,
                proctor_scored INTEGER DEFAULT 0,
                timestamp REAL DEFAULT 0,
                UNIQUE(game_id, email, ticket_id)
            );
            CREATE TABLE IF NOT EXISTS admin_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                display_name TEXT NOT NULL DEFAULT '',
                is_active INTEGER NOT NULL DEFAULT 1,
                must_change_pw INTEGER NOT NULL DEFAULT 1,
                created_at REAL DEFAULT 0,
                last_login_at REAL DEFAULT 0,
                password_changed_at REAL DEFAULT 0,
                role TEXT NOT NULL DEFAULT 'admin'
            );
            CREATE TABLE IF NOT EXISTS admin_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                admin_id INTEGER NOT NULL,
                token_hash TEXT NOT NULL UNIQUE,
                created_at REAL DEFAULT 0,
                expires_at REAL DEFAULT 0,
                last_seen_at REAL DEFAULT 0,
                revoked INTEGER DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS admin_password_resets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                admin_id INTEGER NOT NULL,
                token_hash TEXT NOT NULL UNIQUE,
                created_at REAL DEFAULT 0,
                expires_at REAL DEFAULT 0,
                used INTEGER DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS metrics_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ts REAL NOT NULL,
                game_id TEXT,
                actor_type TEXT,
                actor_id TEXT,
                event_type TEXT NOT NULL,
                payload TEXT DEFAULT '{}',
                ip TEXT DEFAULT ''
            );
            CREATE INDEX IF NOT EXISTS idx_metrics_ts ON metrics_events(ts);
            CREATE INDEX IF NOT EXISTS idx_metrics_game ON metrics_events(game_id, ts);
            CREATE INDEX IF NOT EXISTS idx_metrics_type ON metrics_events(event_type, ts);
        """)
        # Initialize default game state if not present
        defaults = {
            "active_modules": "[]",
            "custom_codes": "{}",
            "phase_timers": "{}",
            "game_phase": '"registration"',
            "draft_state": '{}',
            "gameplan_selections": '{}',
        }
        for key, val in defaults.items():
            db.execute(
                "INSERT OR IGNORE INTO game_state (game_id, key, value) VALUES (?, ?, ?)",
                ("default", key, val),
            )


init_db()


# ── Seed first admin ────────────────────────────────────────
def _seed_admin():
    with get_db() as db:
        existing = db.execute("SELECT id FROM admin_users WHERE email=?", ("josemed@cisco.com",)).fetchone()
        if not existing:
            pw_hash = bcrypt.hashpw(b"Rumbo2026!", bcrypt.gensalt()).decode()
            db.execute(
                "INSERT INTO admin_users (email, password_hash, display_name, is_active, must_change_pw, created_at, role) VALUES (?,?,?,?,?,?,?)",
                ("josemed@cisco.com", pw_hash, "Tavo Medina", 1, 1, time.time(), "superadmin")
            )
            print("  [SEED] Admin user josemed@cisco.com created (temp password: Rumbo2026!)")

_seed_admin()


# ── Pydantic Models ─────────────────────────────────────────
class CreateGameRequest(BaseModel):
    name: str = ""
    location: str = ""
    created_by: str = ""


class RegisterRequest(BaseModel):
    name: str
    email: str
    team: str = ""
    is_proctor: bool = False


class ActivateModuleRequest(BaseModel):
    module_id: str


class SetModuleCodeRequest(BaseModel):
    module_id: str
    code: str


class UpdateScoreRequest(BaseModel):
    email: str
    score: int
    streak: int


class AwardPointsRequest(BaseModel):
    email: str
    points: int


class SaveQuizProgressRequest(BaseModel):
    email: str
    quiz_progress: list
    score: int
    streak: int


class SavePowerUpsRequest(BaseModel):
    email: str
    power_ups: dict


class SetCurrentModuleRequest(BaseModel):
    email: str
    module_id: str


class ResetPowerUpRequest(BaseModel):
    email: str
    power_up_key: str


class RequeueQuestionRequest(BaseModel):
    email: str
    question_id: str
    points_to_subtract: int = 0


class SaveBomUploadRequest(BaseModel):
    email: str
    bom_uploads: dict


class SaveTriageAnswerRequest(BaseModel):
    email: str
    score: int
    streak: int


class TimerActionRequest(BaseModel):
    phase_id: str


class SetCaptainRequest(BaseModel):
    email: str
    team_id: str


class DraftPickRequest(BaseModel):
    captain_email: str
    player_email: str


class FeedbackRequest(BaseModel):
    email: str
    name: str = ""
    type: str = "bug"
    context: str = ""
    message: str = ""
    rating: int = 0


class AdvanceDraftRequest(BaseModel):
    pass


class SetGamePhaseRequest(BaseModel):
    phase: str


class CreateFlagRequest(BaseModel):
    reporter_email: str
    reporter_name: str = ""
    content_type: str
    content_id: str
    module: str = ""
    reason: str
    suggested_fix: str = ""
    content_snapshot: str = ""


class UpdateFlagRequest(BaseModel):
    status: str = ""
    admin_notes: str = ""


class GradeTicketRequest(BaseModel):
    email: str
    ticket_id: str
    answer: str
    ticket_question: str
    ticket_scenario: str = ""
    ticket_hint: str = ""
    ticket_solution: str
    max_points: int = 500


class SaveTicketAnswerRequest(BaseModel):
    email: str
    ticket_id: str
    module: str = ""
    answer: str
    ai_score: int = 0
    ai_available: bool = True
    ai_feedback: str = ""


class ProctorScoreRequest(BaseModel):
    email: str
    ticket_id: str
    score: int


class AdminLoginRequest(BaseModel):
    email: str
    password: str


class AdminChangePasswordRequest(BaseModel):
    current_password: str = ""
    new_password: str


class AdminCreateRequest(BaseModel):
    email: str
    display_name: str = ""


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordWithTokenRequest(BaseModel):
    token: str
    new_password: str


# ── Helper ──────────────────────────────────────────────────
def _get_state(key: str, game_id: str = "default") -> str:
    with get_db() as db:
        row = db.execute("SELECT value FROM game_state WHERE game_id=? AND key=?", (game_id, key)).fetchone()
        return row["value"] if row else "{}"


def _set_state(key: str, value: str, game_id: str = "default"):
    with get_db() as db:
        db.execute(
            "INSERT OR REPLACE INTO game_state (game_id, key, value) VALUES (?, ?, ?)",
            (game_id, key, value),
        )


def _player_dict(row) -> dict:
    return {
        "email": row["email"],
        "name": row["name"],
        "team": row["team"],
        "score": row["score"],
        "streak": row["streak"],
        "quizProgress": json.loads(row["quiz_progress"]),
        "powerUps": json.loads(row["power_ups"]),
        "bomUploads": json.loads(row["bom_uploads"]),
        "isProctor": bool(row["is_proctor"]),
        "isCaptain": bool(row["is_captain"]),
        "currentModule": row["current_module"],
        "lastUpdate": row["last_update"],
    }


# ── Admin Auth Helpers ──────────────────────────────────────
def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _log_metric(db, event_type: str, game_id: str = None, actor_type: str = None, actor_id: str = None, payload: dict = None, ip: str = ""):
    db.execute(
        "INSERT INTO metrics_events (ts, game_id, actor_type, actor_id, event_type, payload, ip) VALUES (?,?,?,?,?,?,?)",
        (time.time(), game_id, actor_type, actor_id, event_type, json.dumps(payload or {}), ip)
    )


def _send_reset_email(to_email: str, reset_token: str, display_name: str):
    """Send password reset email. Returns True on success, False on failure."""
    if not SMTP_USER or not SMTP_PASSWORD:
        print(f"  [WARN] SMTP not configured. Reset token for {to_email}: {reset_token}")
        return False
    
    reset_url = f"{APP_URL}?reset_token={reset_token}"
    
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0A0E17; color: #F0F0F0; padding: 30px; border-radius: 12px;">
        <h1 style="color: #FFD700; font-size: 24px; text-align: center;">⚽ Rumbo al 5° Partido</h1>
        <h2 style="color: #049FD9; text-align: center;">Restablecer Contraseña</h2>
        <p>Hola {display_name or to_email},</p>
        <p>Recibimos una solicitud para restablecer tu contraseña de administrador.</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="{reset_url}" style="background: linear-gradient(135deg, #006847, #00A86B); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-size: 16px; font-weight: bold;">
                Restablecer Contraseña
            </a>
        </div>
        <p style="color: #A0AEC0; font-size: 14px;">O copia este enlace en tu navegador:</p>
        <p style="color: #049FD9; font-size: 14px; word-break: break-all;">{reset_url}</p>
        <p style="color: #A0AEC0; font-size: 13px; margin-top: 20px;">Este enlace expira en 1 hora. Si no solicitaste este cambio, ignora este correo.</p>
        <hr style="border-color: rgba(255,255,255,0.1); margin: 20px 0;">
        <p style="color: #6B7280; font-size: 12px; text-align: center;">Rumbo al 5° Partido — Design Clinic 2026</p>
    </div>
    """
    
    msg = MIMEMultipart("alternative")
    msg["Subject"] = "🔑 Restablecer contraseña — Rumbo al 5° Partido"
    msg["From"] = SMTP_FROM
    msg["To"] = to_email
    
    # Plain text fallback
    text = f"Hola {display_name or to_email},\n\nPara restablecer tu contraseña visita:\n{reset_url}\n\nEste enlace expira en 1 hora."
    msg.attach(MIMEText(text, "plain"))
    msg.attach(MIMEText(html, "html"))
    
    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.sendmail(SMTP_FROM, to_email, msg.as_string())
        return True
    except Exception as e:
        print(f"  [ERROR] Failed to send reset email to {to_email}: {e}")
        return False


def _get_admin_from_token(authorization: str = Header(None)) -> dict:
    """FastAPI dependency: extract and validate admin from Bearer token."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Token requerido")
    token = authorization[7:]
    token_hash = _hash_token(token)
    with get_db() as db:
        sess = db.execute(
            "SELECT s.*, a.email, a.display_name, a.is_active, a.must_change_pw, a.role FROM admin_sessions s JOIN admin_users a ON s.admin_id = a.id WHERE s.token_hash=? AND s.revoked=0",
            (token_hash,)
        ).fetchone()
        if not sess:
            raise HTTPException(401, "Token invalido")
        if sess["expires_at"] < time.time():
            raise HTTPException(401, "Token expirado")
        if not sess["is_active"]:
            raise HTTPException(403, "Cuenta desactivada")
        # Update last_seen
        db.execute("UPDATE admin_sessions SET last_seen_at=? WHERE id=?", (time.time(), sess["id"]))
    return {"id": sess["admin_id"], "email": sess["email"], "display_name": sess["display_name"], "must_change_pw": sess["must_change_pw"], "role": sess["role"]}


def require_admin(admin: dict = Depends(_get_admin_from_token)):
    return admin


# ── Admin Auth Endpoints ────────────────────────────────────
@app.post("/api/admin/login")
def admin_login(req: AdminLoginRequest, request: Request):
    with get_db() as db:
        user = db.execute("SELECT * FROM admin_users WHERE email=?", (req.email,)).fetchone()
        if not user:
            raise HTTPException(401, "Credenciales incorrectas")
        if not user["is_active"]:
            raise HTTPException(403, "Cuenta desactivada")
        if not bcrypt.checkpw(req.password.encode(), user["password_hash"].encode()):
            _log_metric(db, "admin.login.failed", actor_type="admin", actor_id=req.email, ip=request.client.host if request.client else "")
            raise HTTPException(401, "Credenciales incorrectas")
        # Create session token
        token = secrets.token_urlsafe(48)
        token_hash = _hash_token(token)
        expires = time.time() + 86400 * 7  # 7 days
        db.execute(
            "INSERT INTO admin_sessions (admin_id, token_hash, created_at, expires_at, last_seen_at) VALUES (?,?,?,?,?)",
            (user["id"], token_hash, time.time(), expires, time.time())
        )
        db.execute("UPDATE admin_users SET last_login_at=? WHERE id=?", (time.time(), user["id"]))
        _log_metric(db, "admin.login.succeeded", actor_type="admin", actor_id=str(user["id"]), ip=request.client.host if request.client else "")
    return {
        "token": token, "expires_at": expires,
        "must_change_pw": bool(user["must_change_pw"]),
        "admin": {"id": user["id"], "email": user["email"], "display_name": user["display_name"], "role": user["role"]}
    }


@app.post("/api/admin/logout")
def admin_logout(admin: dict = Depends(require_admin), authorization: str = Header(None)):
    token = authorization[7:]
    token_hash = _hash_token(token)
    with get_db() as db:
        db.execute("UPDATE admin_sessions SET revoked=1 WHERE token_hash=?", (token_hash,))
        _log_metric(db, "admin.logout", actor_type="admin", actor_id=str(admin["id"]))
    return {"ok": True}


@app.get("/api/admin/me")
def admin_me(admin: dict = Depends(require_admin)):
    return admin


@app.post("/api/admin/change-password")
def admin_change_password(req: AdminChangePasswordRequest, admin: dict = Depends(require_admin)):
    if len(req.new_password) < 8:
        raise HTTPException(400, "La contraseña debe tener al menos 8 caracteres")
    with get_db() as db:
        user = db.execute("SELECT * FROM admin_users WHERE id=?", (admin["id"],)).fetchone()
        # If not forced change, verify current password
        if not user["must_change_pw"]:
            if not req.current_password:
                raise HTTPException(400, "Se requiere la contraseña actual")
            if not bcrypt.checkpw(req.current_password.encode(), user["password_hash"].encode()):
                raise HTTPException(401, "Contraseña actual incorrecta")
        new_hash = bcrypt.hashpw(req.new_password.encode(), bcrypt.gensalt()).decode()
        db.execute("UPDATE admin_users SET password_hash=?, must_change_pw=0, password_changed_at=? WHERE id=?",
                   (new_hash, time.time(), admin["id"]))
        _log_metric(db, "admin.password.changed", actor_type="admin", actor_id=str(admin["id"]),
                    payload={"forced": bool(user["must_change_pw"])})
    return {"ok": True}


@app.post("/api/admin/forgot-password")
def admin_forgot_password(req: ForgotPasswordRequest, request: Request):
    """Send password reset email if the email is registered as admin."""
    # Always return success (don't reveal if email exists)
    with get_db() as db:
        user = db.execute("SELECT * FROM admin_users WHERE email=? AND is_active=1", (req.email,)).fetchone()
        if user:
            # Generate reset token
            reset_token = secrets.token_urlsafe(48)
            token_hash = _hash_token(reset_token)
            expires = time.time() + 3600  # 1 hour
            # Invalidate any existing reset tokens for this user
            db.execute("UPDATE admin_password_resets SET used=1 WHERE admin_id=? AND used=0", (user["id"],))
            db.execute(
                "INSERT INTO admin_password_resets (admin_id, token_hash, created_at, expires_at) VALUES (?,?,?,?)",
                (user["id"], token_hash, time.time(), expires)
            )
            _log_metric(db, "admin.password_reset.requested", actor_type="admin", actor_id=str(user["id"]),
                        ip=request.client.host if request.client else "")
            # Send email
            sent = _send_reset_email(user["email"], reset_token, user["display_name"])
            if not sent:
                # SMTP not configured — return token in response for development
                return {"message": "SMTP no configurado. Token de reset (solo desarrollo): " + reset_token, "dev_token": reset_token}
    return {"message": "Si tu correo está registrado como administrador, recibirás un enlace para restablecer tu contraseña."}


@app.post("/api/admin/reset-password")
def admin_reset_password_with_token(req: ResetPasswordWithTokenRequest):
    """Reset password using a valid reset token."""
    if len(req.new_password) < 8:
        raise HTTPException(400, "La contraseña debe tener al menos 8 caracteres")
    token_hash = _hash_token(req.token)
    with get_db() as db:
        reset = db.execute(
            "SELECT r.*, a.email FROM admin_password_resets r JOIN admin_users a ON r.admin_id = a.id WHERE r.token_hash=? AND r.used=0",
            (token_hash,)
        ).fetchone()
        if not reset:
            raise HTTPException(400, "Token inválido o ya utilizado")
        if reset["expires_at"] < time.time():
            raise HTTPException(400, "Token expirado. Solicita uno nuevo.")
        # Update password
        new_hash = bcrypt.hashpw(req.new_password.encode(), bcrypt.gensalt()).decode()
        db.execute("UPDATE admin_users SET password_hash=?, must_change_pw=0, password_changed_at=? WHERE id=?",
                   (new_hash, time.time(), reset["admin_id"]))
        # Mark token as used
        db.execute("UPDATE admin_password_resets SET used=1 WHERE id=?", (reset["id"],))
        # Revoke all existing sessions for security
        db.execute("UPDATE admin_sessions SET revoked=1 WHERE admin_id=?", (reset["admin_id"],))
        _log_metric(db, "admin.password_reset.completed", actor_type="admin", actor_id=str(reset["admin_id"]))
    return {"ok": True, "message": "Contraseña actualizada. Inicia sesión con tu nueva contraseña."}


# ── Admin Management (admin-only) ──────────────────────────
@app.get("/api/admin/admins")
def list_admins(admin: dict = Depends(require_admin)):
    with get_db() as db:
        rows = db.execute("SELECT id, email, display_name, is_active, must_change_pw, created_at, last_login_at, role FROM admin_users ORDER BY created_at").fetchall()
    return [dict(r) for r in rows]


@app.post("/api/admin/admins")
def create_admin(req: AdminCreateRequest, admin: dict = Depends(require_admin)):
    temp_password = "Rumbo" + secrets.token_urlsafe(6)
    pw_hash = bcrypt.hashpw(temp_password.encode(), bcrypt.gensalt()).decode()
    with get_db() as db:
        existing = db.execute("SELECT id FROM admin_users WHERE email=?", (req.email,)).fetchone()
        if existing:
            raise HTTPException(409, "Ya existe un admin con esse email")
        db.execute(
            "INSERT INTO admin_users (email, password_hash, display_name, is_active, must_change_pw, created_at) VALUES (?,?,?,?,?,?)",
            (req.email, pw_hash, req.display_name or req.email.split("@")[0], 1, 1, time.time())
        )
        new_id = db.execute("SELECT last_insert_rowid()").fetchone()[0]
        _log_metric(db, "admin.created", actor_type="admin", actor_id=str(admin["id"]),
                    payload={"new_admin_email": req.email}, ip="")
    return {"admin_id": new_id, "email": req.email, "temp_password": temp_password}


@app.patch("/api/admin/admins/{admin_id}")
def update_admin(admin_id: int, admin: dict = Depends(require_admin)):
    # For now: toggle active / reset password
    with get_db() as db:
        target = db.execute("SELECT * FROM admin_users WHERE id=?", (admin_id,)).fetchone()
        if not target:
            raise HTTPException(404, "Admin no encontrado")
    return {"ok": True, "admin_id": admin_id}


@app.post("/api/admin/admins/{admin_id}/reset-password")
def reset_admin_password(admin_id: int, admin: dict = Depends(require_admin)):
    temp_password = "Rumbo" + secrets.token_urlsafe(6)
    pw_hash = bcrypt.hashpw(temp_password.encode(), bcrypt.gensalt()).decode()
    with get_db() as db:
        target = db.execute("SELECT * FROM admin_users WHERE id=?", (admin_id,)).fetchone()
        if not target:
            raise HTTPException(404, "Admin no encontrado")
        db.execute("UPDATE admin_users SET password_hash=?, must_change_pw=1 WHERE id=?", (pw_hash, admin_id))
        # Revoke all sessions for that admin
        db.execute("UPDATE admin_sessions SET revoked=1 WHERE admin_id=?", (admin_id,))
        _log_metric(db, "admin.password.reset", actor_type="admin", actor_id=str(admin["id"]),
                    payload={"target_admin_id": admin_id})
    return {"ok": True, "temp_password": temp_password}


# ── Metrics Reporting (admin-only) ──────────────────────────
@app.get("/api/admin/metrics/overview")
def metrics_overview(admin: dict = Depends(require_admin),
                     from_ts: float = Query(0), to_ts: float = Query(0)):
    if to_ts == 0:
        to_ts = time.time()
    if from_ts == 0:
        from_ts = to_ts - 86400 * 30  # last 30 days
    with get_db() as db:
        total_games = db.execute("SELECT COUNT(*) as c FROM games").fetchone()["c"]
        total_players = db.execute("SELECT COUNT(DISTINCT email) as c FROM players WHERE is_proctor=0").fetchone()["c"]
        total_events = db.execute("SELECT COUNT(*) as c FROM metrics_events WHERE ts BETWEEN ? AND ?", (from_ts, to_ts)).fetchone()["c"]
        avg_players = db.execute(
            "SELECT AVG(cnt) as avg_cnt FROM (SELECT game_id, COUNT(*) as cnt FROM players WHERE is_proctor=0 GROUP BY game_id)"
        ).fetchone()["avg_cnt"] or 0
        # Module popularity
        modules = db.execute(
            "SELECT current_module, COUNT(*) as cnt FROM players WHERE current_module != '' AND is_proctor=0 GROUP BY current_module ORDER BY cnt DESC"
        ).fetchall()
        # Recent games
        recent = db.execute("SELECT * FROM games ORDER BY created_at DESC LIMIT 10").fetchall()
        # Score distribution
        scores = db.execute("SELECT score FROM players WHERE is_proctor=0 AND score > 0").fetchall()
        score_list = [r["score"] for r in scores]
    return {
        "total_games": total_games,
        "total_players": total_players,
        "total_events": total_events,
        "avg_players_per_game": round(avg_players, 1),
        "module_popularity": [{"module": r["current_module"], "count": r["cnt"]} for r in modules],
        "recent_games": [dict(r) for r in recent],
        "score_stats": {
            "min": min(score_list) if score_list else 0,
            "max": max(score_list) if score_list else 0,
            "avg": round(sum(score_list) / len(score_list), 1) if score_list else 0,
            "count": len(score_list)
        },
        "period": {"from": from_ts, "to": to_ts}
    }


@app.get("/api/admin/metrics/my-overview")
def metrics_my_overview(admin: dict = Depends(require_admin),
                        from_ts: float = Query(0), to_ts: float = Query(0)):
    """Get metrics overview scoped to games created by this admin."""
    if to_ts == 0:
        to_ts = time.time()
    if from_ts == 0:
        from_ts = to_ts - 86400 * 30
    admin_email = admin["email"]
    with get_db() as db:
        my_games = db.execute("SELECT game_id FROM games WHERE created_by=?", (admin_email,)).fetchall()
        my_game_ids = [r["game_id"] for r in my_games]
        if not my_game_ids:
            return {
                "total_games": 0, "total_players": 0, "total_events": 0,
                "avg_players_per_game": 0, "module_popularity": [],
                "recent_games": [], "score_stats": {"min": 0, "max": 0, "avg": 0, "count": 0},
                "period": {"from": from_ts, "to": to_ts}, "scope": "my"
            }
        placeholders = ",".join(["?"] * len(my_game_ids))
        total_games = len(my_game_ids)
        total_players = db.execute(
            f"SELECT COUNT(DISTINCT email) as c FROM players WHERE is_proctor=0 AND game_id IN ({placeholders})", my_game_ids
        ).fetchone()["c"]
        total_events = db.execute(
            f"SELECT COUNT(*) as c FROM metrics_events WHERE ts BETWEEN ? AND ? AND game_id IN ({placeholders})",
            [from_ts, to_ts] + my_game_ids
        ).fetchone()["c"]
        avg_players = db.execute(
            f"SELECT AVG(cnt) as avg_cnt FROM (SELECT game_id, COUNT(*) as cnt FROM players WHERE is_proctor=0 AND game_id IN ({placeholders}) GROUP BY game_id)",
            my_game_ids
        ).fetchone()["avg_cnt"] or 0
        modules = db.execute(
            f"SELECT current_module, COUNT(*) as cnt FROM players WHERE current_module != '' AND is_proctor=0 AND game_id IN ({placeholders}) GROUP BY current_module ORDER BY cnt DESC",
            my_game_ids
        ).fetchall()
        recent = db.execute(
            f"SELECT * FROM games WHERE game_id IN ({placeholders}) ORDER BY created_at DESC LIMIT 10",
            my_game_ids
        ).fetchall()
        scores = db.execute(
            f"SELECT score FROM players WHERE is_proctor=0 AND score > 0 AND game_id IN ({placeholders})",
            my_game_ids
        ).fetchall()
        score_list = [r["score"] for r in scores]
    return {
        "total_games": total_games,
        "total_players": total_players,
        "total_events": total_events,
        "avg_players_per_game": round(avg_players, 1),
        "module_popularity": [{"module": r["current_module"], "count": r["cnt"]} for r in modules],
        "recent_games": [dict(r) for r in recent],
        "score_stats": {
            "min": min(score_list) if score_list else 0,
            "max": max(score_list) if score_list else 0,
            "avg": round(sum(score_list) / len(score_list), 1) if score_list else 0,
            "count": len(score_list)
        },
        "period": {"from": from_ts, "to": to_ts},
        "scope": "my"
    }



@app.get("/api/admin/metrics/timeseries")
def metrics_timeseries(admin: dict = Depends(require_admin),
                       metric: str = Query("games_created"),
                       from_ts: float = Query(0), to_ts: float = Query(0),
                       game_id: str = Query(None)):
    if to_ts == 0:
        to_ts = time.time()
    if from_ts == 0:
        from_ts = to_ts - 86400 * 30
    with get_db() as db:
        if metric == "games_created":
            rows = db.execute(
                "SELECT date(created_at, 'unixepoch') as day, COUNT(*) as value FROM games WHERE created_at BETWEEN ? AND ? GROUP BY day ORDER BY day",
                (from_ts, to_ts)
            ).fetchall()
        elif metric == "players_registered":
            q = "SELECT date(last_update, 'unixepoch') as day, COUNT(*) as value FROM players WHERE is_proctor=0 AND last_update BETWEEN ? AND ?"
            params = [from_ts, to_ts]
            if game_id:
                q += " AND game_id=?"
                params.append(game_id)
            q += " GROUP BY day ORDER BY day"
            rows = db.execute(q, params).fetchall()
        elif metric == "events":
            q = "SELECT date(ts, 'unixepoch') as day, COUNT(*) as value FROM metrics_events WHERE ts BETWEEN ? AND ?"
            params = [from_ts, to_ts]
            if game_id:
                q += " AND game_id=?"
                params.append(game_id)
            q += " GROUP BY day ORDER BY day"
            rows = db.execute(q, params).fetchall()
        else:
            rows = []
    return {"metric": metric, "data": [{"day": r["day"], "value": r["value"]} for r in rows]}


@app.get("/api/admin/metrics/events")
def metrics_events_list(admin: dict = Depends(require_admin),
                        from_ts: float = Query(0), to_ts: float = Query(0),
                        game_id: str = Query(None), event_type: str = Query(None),
                        limit: int = Query(100)):
    if to_ts == 0:
        to_ts = time.time()
    if from_ts == 0:
        from_ts = to_ts - 86400 * 7
    q = "SELECT * FROM metrics_events WHERE ts BETWEEN ? AND ?"
    params = [from_ts, to_ts]
    if game_id:
        q += " AND game_id=?"
        params.append(game_id)
    if event_type:
        q += " AND event_type=?"
        params.append(event_type)
    q += " ORDER BY ts DESC LIMIT ?"
    params.append(min(limit, 1000))
    with get_db() as db:
        rows = db.execute(q, params).fetchall()
    return [dict(r) for r in rows]


@app.get("/api/admin/metrics/per-game/{target_game_id}")
def metrics_per_game(target_game_id: str, admin: dict = Depends(require_admin)):
    with get_db() as db:
        game = db.execute("SELECT * FROM games WHERE game_id=?", (target_game_id,)).fetchone()
        if not game:
            raise HTTPException(404, "Game not found")
        players = db.execute("SELECT * FROM players WHERE game_id=? AND is_proctor=0", (target_game_id,)).fetchall()
        player_count = len(players)
        scores = [r["score"] for r in players]
        teams = {}
        for p in players:
            t = p["team"] or "sin_equipo"
            if t not in teams:
                teams[t] = {"count": 0, "total_score": 0}
            teams[t]["count"] += 1
            teams[t]["total_score"] += p["score"]
        modules = {}
        for p in players:
            m = p["current_module"] or "none"
            modules[m] = modules.get(m, 0) + 1
        events = db.execute(
            "SELECT event_type, COUNT(*) as cnt FROM metrics_events WHERE game_id=? GROUP BY event_type",
            (target_game_id,)
        ).fetchall()
    return {
        "game": dict(game),
        "player_count": player_count,
        "score_stats": {
            "min": min(scores) if scores else 0,
            "max": max(scores) if scores else 0,
            "avg": round(sum(scores) / len(scores), 1) if scores else 0
        },
        "teams": teams,
        "modules": modules,
        "events": [{"type": r["event_type"], "count": r["cnt"]} for r in events]
    }


@app.get("/api/admin/metrics/export.csv")
def metrics_export_csv(admin: dict = Depends(require_admin),
                       from_ts: float = Query(0), to_ts: float = Query(0),
                       game_id: str = Query(None)):
    if to_ts == 0:
        to_ts = time.time()
    if from_ts == 0:
        from_ts = to_ts - 86400 * 30
    q = "SELECT * FROM metrics_events WHERE ts BETWEEN ? AND ?"
    params = [from_ts, to_ts]
    if game_id:
        q += " AND game_id=?"
        params.append(game_id)
    q += " ORDER BY ts DESC"
    with get_db() as db:
        rows = db.execute(q, params).fetchall()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["id", "timestamp", "game_id", "actor_type", "actor_id", "event_type", "payload", "ip"])
    for r in rows:
        writer.writerow([r["id"], datetime.fromtimestamp(r["ts"]).isoformat(), r["game_id"], r["actor_type"], r["actor_id"], r["event_type"], r["payload"], r["ip"]])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=metrics_export.csv"}
    )


# ── Game Management (not scoped) ────────────────────────────
@app.post("/api/games")
def create_game(req: CreateGameRequest, authorization: str = Header(None)):
    """Create a new game room."""
    admin_email = ""
    if authorization and authorization.startswith("Bearer "):
        try:
            admin = _get_admin_from_token(authorization)
            admin_email = admin.get("email", "")
        except:
            pass
    game_id = uuid.uuid4().hex[:8].upper()
    with get_db() as db:
        db.execute("INSERT INTO games (game_id, name, location, created_by, status, created_at) VALUES (?,?,?,?,?,?)",
                   (game_id, req.name, req.location, admin_email or req.created_by, "active", time.time()))
        for key, val in [("active_modules", "[]"), ("custom_codes", "{}"), ("phase_timers", "{}"),
                         ("game_phase", '"registration"'), ("draft_state", "{}"), ("gameplan_selections", "{}")]:
            db.execute("INSERT INTO game_state (game_id, key, value) VALUES (?,?,?)", (game_id, key, val))
        _log_metric(db, "game.created", game_id=game_id, actor_type="admin", payload={"name": req.name})
    return {"game_id": game_id, "name": req.name, "location": req.location}


@app.get("/api/games")
def list_games():
    """List all game rooms."""
    with get_db() as db:
        rows = db.execute("SELECT * FROM games ORDER BY created_at DESC").fetchall()
    return [dict(r) for r in rows]


@app.delete("/api/games/{game_id}")
def delete_game(game_id: str):
    """Delete a game room and all its data (players, state, scores, flags, feedback)."""
    with get_db() as db:
        row = db.execute("SELECT * FROM games WHERE game_id=?", (game_id,)).fetchone()
        if not row:
            raise HTTPException(404, "Game not found")
        db.execute("DELETE FROM players WHERE game_id=?", (game_id,))
        db.execute("DELETE FROM game_state WHERE game_id=?", (game_id,))
        db.execute("DELETE FROM flags WHERE game_id=?", (game_id,))
        db.execute("DELETE FROM feedback WHERE game_id=?", (game_id,))
        db.execute("DELETE FROM games WHERE game_id=?", (game_id,))
        _log_metric(db, "game.deleted", game_id=game_id, actor_type="admin")
    return {"ok": True, "deleted": game_id}


@app.get("/api/games/{game_id}")
def get_game(game_id: str):
    """Get game info with player count."""
    with get_db() as db:
        row = db.execute("SELECT * FROM games WHERE game_id=?", (game_id,)).fetchone()
        if not row:
            raise HTTPException(404, "Game not found")
        player_count = db.execute("SELECT COUNT(*) as cnt FROM players WHERE game_id=?", (game_id,)).fetchone()["cnt"]
    result = dict(row)
    result["player_count"] = player_count
    return result


# ── Auth / Players ──────────────────────────────────────────
@app.post("/api/g/{game_id}/register")
def register(game_id: str, req: RegisterRequest):
    with get_db() as db:
        existing = db.execute(
            "SELECT email FROM players WHERE game_id=? AND email=?", (game_id, req.email)
        ).fetchone()
        if existing:
            row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
            return _player_dict(row)
        db.execute(
            """INSERT INTO players (game_id, email, name, team, is_proctor, last_update)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (game_id, req.email, req.name, req.team, int(req.is_proctor), time.time()),
        )
        _log_metric(db, "player.registered", game_id=game_id, actor_type="player", actor_id=req.email)
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    return _player_dict(row)


@app.get("/api/g/{game_id}/player/{email}")
def get_player(game_id: str, email: str):
    with get_db() as db:
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, email)).fetchone()
        if not row:
            raise HTTPException(404, "Player not found")
    return _player_dict(row)


@app.get("/api/g/{game_id}/leaderboard")
def get_leaderboard(game_id: str):
    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM players WHERE game_id=? AND is_proctor=0 ORDER BY score DESC", (game_id,)
        ).fetchall()
    return [_player_dict(r) for r in rows]


# ── Score Management ────────────────────────────────────────
@app.post("/api/g/{game_id}/update-score")
def update_score(game_id: str, req: UpdateScoreRequest):
    with get_db() as db:
        db.execute(
            "UPDATE players SET score=?, streak=?, last_update=? WHERE game_id=? AND email=?",
            (req.score, req.streak, time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
        if not row:
            raise HTTPException(404, "Player not found")
    return _player_dict(row)


@app.post("/api/g/{game_id}/award-points")
def award_points(game_id: str, req: AwardPointsRequest):
    with get_db() as db:
        db.execute(
            "UPDATE players SET score=score+?, last_update=? WHERE game_id=? AND email=?",
            (req.points, time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
        if not row:
            raise HTTPException(404, "Player not found")
    return _player_dict(row)


# ── Quiz Progress ───────────────────────────────────────────
@app.post("/api/g/{game_id}/save-quiz-progress")
def save_quiz_progress(game_id: str, req: SaveQuizProgressRequest):
    with get_db() as db:
        db.execute(
            "UPDATE players SET quiz_progress=?, score=?, streak=?, last_update=? WHERE game_id=? AND email=?",
            (json.dumps(req.quiz_progress), req.score, req.streak, time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    return _player_dict(row)


# ── Power-Ups ───────────────────────────────────────────────
@app.post("/api/g/{game_id}/save-power-ups")
def save_power_ups(game_id: str, req: SavePowerUpsRequest):
    with get_db() as db:
        db.execute(
            "UPDATE players SET power_ups=?, last_update=? WHERE game_id=? AND email=?",
            (json.dumps(req.power_ups), time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    return _player_dict(row)


@app.post("/api/g/{game_id}/reset-power-up")
def reset_power_up(game_id: str, req: ResetPowerUpRequest):
    with get_db() as db:
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
        if not row:
            raise HTTPException(404, "Player not found")
        pups = json.loads(row["power_ups"])
        if req.power_up_key == "all":
            pups = {"packet": True, "phone": True, "posture": True, "reauth": True}
        else:
            pups[req.power_up_key] = True
        db.execute(
            "UPDATE players SET power_ups=?, last_update=? WHERE game_id=? AND email=?",
            (json.dumps(pups), time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    return _player_dict(row)


# ── Requeue Quiz Question ──────────────────────────────────
@app.post("/api/g/{game_id}/requeue-question")
def requeue_question(game_id: str, req: RequeueQuestionRequest):
    with get_db() as db:
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
        if not row:
            raise HTTPException(404, "Player not found")
        progress = json.loads(row["quiz_progress"])
        new_progress = [p for p in progress if p.get("qId") != req.question_id]
        new_score = max(0, row["score"] - req.points_to_subtract)
        db.execute(
            "UPDATE players SET quiz_progress=?, score=?, last_update=? WHERE game_id=? AND email=?",
            (json.dumps(new_progress), new_score, time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    return _player_dict(row)


# ── BOM Uploads ─────────────────────────────────────────────
@app.post("/api/g/{game_id}/save-bom-uploads")
def save_bom_uploads(game_id: str, req: SaveBomUploadRequest):
    with get_db() as db:
        db.execute(
            "UPDATE players SET bom_uploads=?, last_update=? WHERE game_id=? AND email=?",
            (json.dumps(req.bom_uploads), time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    return _player_dict(row)


# ── Module Activation (shared global state per game) ─────────────────────────
@app.get("/api/g/{game_id}/active-modules")
def get_active_modules(game_id: str):
    return json.loads(_get_state("active_modules", game_id))


@app.post("/api/g/{game_id}/activate-module")
def activate_module(game_id: str, req: ActivateModuleRequest):
    active = json.loads(_get_state("active_modules", game_id))
    if req.module_id not in active:
        active.append(req.module_id)
        _set_state("active_modules", json.dumps(active), game_id)
    return active


# ── Current Module Per Player ───────────────────────────────
@app.post("/api/g/{game_id}/set-current-module")
def set_current_module(game_id: str, req: SetCurrentModuleRequest):
    with get_db() as db:
        db.execute(
            "UPDATE players SET current_module=?, last_update=? WHERE game_id=? AND email=?",
            (req.module_id, time.time(), game_id, req.email),
        )
    return {"ok": True}


# ── Custom Codes (proctor-editable) ─────────────────────────
@app.get("/api/g/{game_id}/custom-codes")
def get_custom_codes(game_id: str):
    return json.loads(_get_state("custom_codes", game_id))


@app.post("/api/g/{game_id}/set-module-code")
def set_module_code(game_id: str, req: SetModuleCodeRequest):
    codes = json.loads(_get_state("custom_codes", game_id))
    codes[req.module_id] = req.code.upper()
    _set_state("custom_codes", json.dumps(codes), game_id)
    return codes


# ── All Players (proctor view with full data) ───────────────
@app.get("/api/g/{game_id}/all-players")
def get_all_players(game_id: str):
    """Returns all players including proctors, with full data. For proctor dashboard."""
    with get_db() as db:
        rows = db.execute("SELECT * FROM players WHERE game_id=? ORDER BY score DESC", (game_id,)).fetchall()
    return [_player_dict(r) for r in rows]


# ── Logout ──────────────────────────────────────────────────
@app.post("/api/g/{game_id}/logout/{email}")
def logout(game_id: str, email: str):
    with get_db() as db:
        db.execute(
            "UPDATE players SET current_module='' WHERE game_id=? AND email=?", (game_id, email)
        )
    return {"ok": True}


# ── Draft Reset ─────────────────────────────────────────────
@app.post("/api/g/{game_id}/reset-draft")
def reset_draft(game_id: str):
    """Reset only the draft: unassign teams, remove captains, back to registration phase."""
    with get_db() as db:
        db.execute(
            "UPDATE players SET team='', is_captain=0, last_update=? WHERE game_id=? AND is_proctor=0",
            (time.time(), game_id),
        )
        db.execute("UPDATE game_state SET value='\"registration\"' WHERE game_id=? AND key='game_phase'", (game_id,))
        db.execute("UPDATE game_state SET value='{}' WHERE game_id=? AND key='draft_state'", (game_id,))
    return {"ok": True, "message": "Draft reset — players kept, teams and captains cleared"}


# ── Draft Music (file upload) ───────────────────────────────
MUSIC_DIR = Path(__file__).parent / "uploads"
MUSIC_DIR.mkdir(exist_ok=True)

@app.get("/api/g/{game_id}/draft-music")
def get_draft_music(game_id: str):
    """Check if a draft music file exists."""
    game_music_dir = MUSIC_DIR / game_id
    files = list(game_music_dir.glob("draft-music.*")) if game_music_dir.exists() else []
    if files:
        return {"hasMusic": True, "filename": files[0].name}
    return {"hasMusic": False, "filename": ""}


@app.post("/api/g/{game_id}/draft-music/upload")
async def upload_draft_music(game_id: str, file: UploadFile = File(...)):
    """Upload audio/video file for draft music."""
    game_music_dir = MUSIC_DIR / game_id
    game_music_dir.mkdir(parents=True, exist_ok=True)
    for old in game_music_dir.glob("draft-music.*"):
        old.unlink()
    ext = Path(file.filename).suffix.lower() or ".mp3"
    allowed = {".mp3", ".m4a", ".ogg", ".wav", ".mp4", ".webm", ".aac"}
    if ext not in allowed:
        raise HTTPException(400, f"Formato no soportado: {ext}. Usa: {', '.join(allowed)}")
    dest = game_music_dir / f"draft-music{ext}"
    content = await file.read()
    dest.write_bytes(content)
    return {"ok": True, "filename": f"draft-music{ext}", "size": len(content)}


@app.delete("/api/g/{game_id}/draft-music")
def delete_draft_music(game_id: str):
    """Delete the draft music file."""
    game_music_dir = MUSIC_DIR / game_id
    if game_music_dir.exists():
        for f in game_music_dir.glob("draft-music.*"):
            f.unlink()
    return {"ok": True}


@app.get("/uploads/{filename}")
def serve_upload(filename: str):
    """Serve uploaded files."""
    fpath = MUSIC_DIR / filename
    if not fpath.exists():
        raise HTTPException(404, "File not found")
    return FileResponse(fpath)


# ── Feedback / Bug Reports ──────────────────────────────────
@app.post("/api/g/{game_id}/feedback")
def submit_feedback(game_id: str, req: FeedbackRequest):
    """Submit a bug report, suggestion, or end-game survey."""
    if not req.message and req.rating == 0:
        raise HTTPException(400, "Debe incluir un mensaje o una calificacion")
    with get_db() as db:
        db.execute(
            "INSERT INTO feedback (game_id, email, name, type, context, message, rating, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (game_id, req.email, req.name, req.type, req.context, req.message, req.rating, time.time()),
        )
    return {"ok": True}


@app.get("/api/g/{game_id}/feedback")
def get_all_feedback(game_id: str):
    """Get all feedback (proctor view)."""
    with get_db() as db:
        rows = db.execute("SELECT * FROM feedback WHERE game_id=? ORDER BY timestamp DESC", (game_id,)).fetchall()
        return [dict(r) for r in rows]


@app.get("/api/g/{game_id}/feedback/check-survey")
def check_survey(game_id: str, email: str):
    """Check if a player has already submitted the end-game survey."""
    with get_db() as db:
        row = db.execute(
            "SELECT id FROM feedback WHERE game_id=? AND email=? AND type='survey' LIMIT 1", (game_id, email)
        ).fetchone()
        return {"submitted": row is not None}


# ── Content Flagging ────────────────────────────────────────
@app.post("/api/g/{game_id}/flags")
def create_flag(game_id: str, req: CreateFlagRequest):
    """Create a content flag (proctor reports an issue with a question/ticket/scenario)."""
    if not req.reason.strip():
        raise HTTPException(400, "Debe incluir una razon para el flag")
    if req.content_type not in ('quiz', 'ticket', 'brief', 'curveball'):
        raise HTTPException(400, "Tipo de contenido invalido")
    now = time.time()
    with get_db() as db:
        cursor = db.execute(
            """INSERT INTO flags (game_id, reporter_email, reporter_name, content_type, content_id, module, reason, suggested_fix, content_snapshot, status, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)""",
            (game_id, req.reporter_email, req.reporter_name, req.content_type, req.content_id, req.module, req.reason, req.suggested_fix, req.content_snapshot, now, now),
        )
        flag_id = cursor.lastrowid
    return {"ok": True, "id": flag_id}


@app.get("/api/g/{game_id}/flags")
def get_flags(game_id: str, status: str = "", module: str = "", content_type: str = ""):
    """Get all flags, optionally filtered by status, module, or content_type."""
    with get_db() as db:
        query = "SELECT * FROM flags WHERE game_id=?"
        params = [game_id]
        if status:
            query += " AND status=?"
            params.append(status)
        if module:
            query += " AND module=?"
            params.append(module)
        if content_type:
            query += " AND content_type=?"
            params.append(content_type)
        query += " ORDER BY created_at DESC"
        rows = db.execute(query, params).fetchall()
    return [dict(r) for r in rows]


@app.patch("/api/g/{game_id}/flags/{flag_id}")
def update_flag(game_id: str, flag_id: int, req: UpdateFlagRequest):
    """Update flag status and/or admin notes (owner triage)."""
    with get_db() as db:
        row = db.execute("SELECT * FROM flags WHERE game_id=? AND id=?", (game_id, flag_id)).fetchone()
        if not row:
            raise HTTPException(404, "Flag no encontrado")
        updates = []
        params = []
        if req.status and req.status in ('open', 'fixed', 'wontfix'):
            updates.append("status=?")
            params.append(req.status)
        if req.admin_notes is not None:
            updates.append("admin_notes=?")
            params.append(req.admin_notes)
        if updates:
            updates.append("updated_at=?")
            params.append(time.time())
            params.append(game_id)
            params.append(flag_id)
            db.execute(f"UPDATE flags SET {', '.join(updates)} WHERE game_id=? AND id=?", params)
        row = db.execute("SELECT * FROM flags WHERE game_id=? AND id=?", (game_id, flag_id)).fetchone()
    return dict(row)


# ── AI Ticket Grading ───────────────────────────────────────
@app.post("/api/g/{game_id}/grade-ticket")
async def grade_ticket(game_id: str, req: GradeTicketRequest):
    """Grade a troubleshooting ticket response using OpenAI gpt-4o-mini."""
    if not req.answer.strip():
        raise HTTPException(400, "Respuesta vacia")
    
    if not _openai_available or not _openai_client:
        return {
            "score": 0,
            "max_points": req.max_points,
            "feedback": "Evaluación automática no disponible. Consulta con el facilitador para calificación manual.",
            "strengths": [],
            "missed": [],
            "ai_available": False
        }
    
    grading_prompt = f"""Eres un evaluador experto en ciberseguridad de Cisco evaluando respuestas de troubleshooting en una competencia de Sales Engineers.

TICKET DE TROUBLESHOOTING:
Pregunta: {req.ticket_question}
Escenario: {req.ticket_scenario[:1000] if req.ticket_scenario else 'No proporcionado'}
Pista: {req.ticket_hint or 'No proporcionada'}

SOLUCION ESPERADA:
{req.ticket_solution}

RESPUESTA DEL PARTICIPANTE:
{req.answer}

Evalua la respuesta del participante comparandola con la solucion esperada. Califica de 0 a {req.max_points} puntos.

Criterios de evaluacion (solo 3 niveles):
- 🔴 Debil (0-30% del puntaje): No identifica el problema raiz o la respuesta es incorrecta
- 🟡 Parcial (30-70% del puntaje): Identifica la direccion correcta pero faltan pasos clave de solucion
- 🟢 Solida (70-100% del puntaje): Diagnostico y solucion correctos, demuestra conocimiento tecnico

Desglose de evaluacion:
- Identificacion correcta del problema raiz: 40%
- Pasos de solucion apropiados: 35%
- Conocimiento tecnico demostrado: 25%
- Clasifica la respuesta en uno de los 3 niveles y asigna el puntaje correspondiente al rango

Responde UNICAMENTE en formato JSON valido (sin markdown, sin backticks):
{{"score": <numero 0-{req.max_points}>, "feedback": "<retroalimentacion en espanol, 2-3 oraciones>", "strengths": ["<punto fuerte 1>", "<punto fuerte 2>"], "missed": ["<area que falto 1>", "<area que falto 2>"]}}"""

    try:
        response = _openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "Eres un evaluador tecnico de Cisco. Responde SOLO en JSON valido, sin markdown."},
                {"role": "user", "content": grading_prompt}
            ],
            temperature=0.3,
            max_tokens=500
        )
        
        result_text = response.choices[0].message.content.strip()
        if result_text.startswith("```"):
            result_text = result_text.split("\n", 1)[-1]
            if result_text.endswith("```"):
                result_text = result_text[:-3].strip()
        
        result = json.loads(result_text)
        score = max(0, min(req.max_points, int(result.get("score", 0))))
        
        return {
            "score": score,
            "max_points": req.max_points,
            "feedback": result.get("feedback", ""),
            "strengths": result.get("strengths", []),
            "missed": result.get("missed", []),
            "ai_available": True
        }
        
    except json.JSONDecodeError:
        return {
            "score": 0,
            "max_points": req.max_points,
            "feedback": "Evaluación automática falló. Consulta con el facilitador para calificación manual.",
            "strengths": [],
            "missed": [],
            "ai_available": False
        }
    except Exception as e:
        return {
            "score": 0,
            "max_points": req.max_points,
            "feedback": "Error en evaluación IA. Consulta con el facilitador para calificación manual.",
            "strengths": [],
            "missed": [],
            "ai_available": False
        }


# ── Ticket Answer Management ────────────────────────────────
@app.post("/api/g/{game_id}/ticket-answer")
def save_ticket_answer(game_id: str, req: SaveTicketAnswerRequest):
    """Save a player's ticket answer (called after grading)."""
    with get_db() as db:
        db.execute("""
            INSERT INTO ticket_answers (game_id, email, ticket_id, module, answer, ai_score, ai_available, ai_feedback, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(game_id, email, ticket_id) DO UPDATE SET
                answer=excluded.answer, ai_score=excluded.ai_score, ai_available=excluded.ai_available,
                ai_feedback=excluded.ai_feedback, timestamp=excluded.timestamp
        """, (game_id, req.email, req.ticket_id, req.module, req.answer, req.ai_score,
              1 if req.ai_available else 0, req.ai_feedback, time.time()))
    return {"ok": True}


@app.get("/api/g/{game_id}/ticket-answers")
def get_ticket_answers(game_id: str, module: str = ""):
    """Get all ticket answers for proctor grading view, optionally filtered by module."""
    with get_db() as db:
        if module:
            rows = db.execute("""
                SELECT ta.*, p.name as player_name, p.team as player_team
                FROM ticket_answers ta
                JOIN players p ON ta.game_id = p.game_id AND ta.email = p.email
                WHERE ta.game_id = ? AND ta.module = ? AND p.is_proctor = 0
                ORDER BY ta.ticket_id, p.team, p.name
            """, (game_id, module)).fetchall()
        else:
            rows = db.execute("""
                SELECT ta.*, p.name as player_name, p.team as player_team
                FROM ticket_answers ta
                JOIN players p ON ta.game_id = p.game_id AND ta.email = p.email
                WHERE ta.game_id = ? AND p.is_proctor = 0
                ORDER BY ta.ticket_id, p.team, p.name
            """, (game_id,)).fetchall()
    return [dict(r) for r in rows]


@app.post("/api/g/{game_id}/ticket-answer/proctor-score")
def proctor_score_ticket(game_id: str, req: ProctorScoreRequest):
    """Proctor manually scores a ticket answer and adjusts player score."""
    with get_db() as db:
        row = db.execute("SELECT proctor_score, proctor_scored, ai_score, ai_available FROM ticket_answers WHERE game_id=? AND email=? AND ticket_id=?", 
                         (game_id, req.email, req.ticket_id)).fetchone()
        if not row:
            raise HTTPException(404, "Respuesta no encontrada")
        
        old_proctor_scored = row["proctor_scored"]
        old_proctor_score = row["proctor_score"] if old_proctor_scored else 0
        ai_score = row["ai_score"]
        ai_available = row["ai_available"]
        
        db.execute("UPDATE ticket_answers SET proctor_score=?, proctor_scored=1 WHERE game_id=? AND email=? AND ticket_id=?",
                   (req.score, game_id, req.email, req.ticket_id))
        
        if old_proctor_scored:
            delta = req.score - old_proctor_score
        else:
            delta = req.score - ai_score
        
        if delta != 0:
            db.execute("UPDATE players SET score = score + ? WHERE game_id=? AND email=?", (delta, game_id, req.email))
        
        player = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    
    return {"ok": True, "delta": delta, "new_total_score": dict(player)["score"] if player else 0}


# ── Quiz & Ticket Randomization ─────────────────────────────
@app.get("/api/g/{game_id}/quiz-assignment")
def get_quiz_assignment(game_id: str, email: str, module: str, total: int, count: int = 20):
    """Return a deterministic random subset of question indices for this player."""
    if count > total:
        count = total
    seed = int(hashlib.sha256((email + module).encode()).hexdigest(), 16)
    rng = random.Random(seed)
    indices = list(range(total))
    rng.shuffle(indices)
    return {"indices": indices[:count], "count": count, "total": total}


@app.get("/api/g/{game_id}/tickets-assignment")
def get_tickets_assignment(game_id: str, email: str, module: str, total: int, count: int = 6):
    """Return a deterministic random subset of ticket indices for this player."""
    if count > total:
        count = total
    seed = int(hashlib.sha256((email + module + "tickets").encode()).hexdigest(), 16)
    rng = random.Random(seed)
    indices = list(range(total))
    rng.shuffle(indices)
    return {"indices": indices[:count], "count": count, "total": total}


# ── Game Plan Scenario Selection ─────────────────────────────
class GamePlanSelectRequest(BaseModel):
    captain_email: str
    scenario_index: int


@app.get("/api/g/{game_id}/gameplan/status")
def get_gameplan_status(game_id: str):
    """Get Game Plan selection state: which scenarios are taken, turn order."""
    gp = json.loads(_get_state("gameplan_selections", game_id))
    with get_db() as db:
        rows = db.execute(
            "SELECT team, SUM(score) as total FROM players WHERE game_id=? AND is_proctor=0 AND team!='' GROUP BY team ORDER BY total ASC", (game_id,)
        ).fetchall()
    turn_order = [{"team_id": r["team"], "total_score": r["total"]} for r in rows]
    selected_teams = [s["team_id"] for s in gp.get("selections", [])]
    current_turn = None
    for t in turn_order:
        if t["team_id"] not in selected_teams:
            current_turn = t["team_id"]
            break
    return {
        "selections": gp.get("selections", []),
        "turn_order": turn_order,
        "current_turn": current_turn,
        "all_selected": current_turn is None and len(turn_order) > 0,
    }


@app.post("/api/g/{game_id}/gameplan/select")
def gameplan_select(game_id: str, req: GamePlanSelectRequest):
    """Captain selects a scenario for their team. Enforces turn order and exclusivity."""
    gp = json.loads(_get_state("gameplan_selections", game_id))
    if "selections" not in gp:
        gp["selections"] = []
    with get_db() as db:
        cap = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.captain_email)).fetchone()
        if not cap:
            raise HTTPException(404, "Capitan no encontrado")
        if not cap["is_captain"]:
            raise HTTPException(400, "Solo el capitan puede seleccionar escenario")
        team_id = cap["team"]
    selected_teams = [s["team_id"] for s in gp["selections"]]
    if team_id in selected_teams:
        raise HTTPException(400, "Tu equipo ya selecciono un escenario")
    taken_indices = [s["scenario_index"] for s in gp["selections"]]
    if req.scenario_index in taken_indices:
        raise HTTPException(400, "Ese escenario ya fue seleccionado por otro equipo")
    with get_db() as db:
        rows = db.execute(
            "SELECT team, SUM(score) as total FROM players WHERE game_id=? AND is_proctor=0 AND team!='' GROUP BY team ORDER BY total ASC", (game_id,)
        ).fetchall()
    turn_order = [r["team"] for r in rows]
    current_turn = None
    for t in turn_order:
        if t not in selected_teams:
            current_turn = t
            break
    if current_turn != team_id:
        raise HTTPException(400, "No es el turno de tu equipo. Turno actual: " + (current_turn or "?"))
    gp["selections"].append({
        "team_id": team_id,
        "captain_email": req.captain_email,
        "scenario_index": req.scenario_index,
        "timestamp": time.time(),
    })
    _set_state("gameplan_selections", json.dumps(gp), game_id)
    return {"ok": True, "selections": gp["selections"]}


# ── Post-Game Report ────────────────────────────────────────
@app.get("/api/g/{game_id}/report/post-game")
def get_post_game_report(game_id: str):
    """Generate comprehensive post-game statistics report."""
    now = time.time()
    report = {
        "meta": {
            "title": "Rumbo al 5to Partido — Reporte Post-Partido",
            "generated_at": now,
            "generated_at_human": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(now)),
        },
        "game_state": {},
        "teams": {},
        "players": [],
        "draft": {},
        "phases": {},
        "feedback": {},
        "awards": {},
        "claude_prompt": "",
    }

    with get_db() as db:
        game_phase = json.loads(_get_state("game_phase", game_id))
        active_modules = json.loads(_get_state("active_modules", game_id))
        phase_timers = json.loads(_get_state("phase_timers", game_id))
        draft_state = json.loads(_get_state("draft_state", game_id))

        report["game_state"] = {
            "current_phase": game_phase,
            "active_modules": active_modules,
            "phase_timers": phase_timers,
        }

        rows = db.execute(
            "SELECT * FROM players WHERE game_id=? AND is_proctor=0 ORDER BY score DESC", (game_id,)
        ).fetchall()
        players = [_player_dict(r) for r in rows]
        total_players = len(players)

        player_stats = []
        for p in players:
            qp = p.get("quizProgress", [])
            correct = sum(1 for q in qp if q.get("correct"))
            wrong = len(qp) - correct
            total_quiz_pts = sum(q.get("pts", 0) for q in qp if q.get("correct"))
            accuracy = round(correct / len(qp) * 100, 1) if qp else 0
            pups = p.get("powerUps", {})
            power_ups_used = sum(1 for v in pups.values() if not v)
            power_ups_total = len(pups)
            best_streak = 0
            current_streak = 0
            for q in qp:
                if q.get("correct"):
                    current_streak += 1
                    best_streak = max(best_streak, current_streak)
                else:
                    current_streak = 0

            player_stats.append({
                "name": p["name"],
                "email": p["email"],
                "team": p["team"],
                "is_captain": p["isCaptain"],
                "total_score": p["score"],
                "current_streak": p["streak"],
                "quiz": {
                    "attempted": len(qp),
                    "correct": correct,
                    "wrong": wrong,
                    "accuracy_pct": accuracy,
                    "total_points": total_quiz_pts,
                    "best_streak": best_streak,
                },
                "power_ups": {
                    "used": power_ups_used,
                    "total": power_ups_total,
                    "detail": pups,
                },
                "bom_uploads": p.get("bomUploads", {}),
            })
        report["players"] = player_stats

        team_data = {}
        for p in player_stats:
            tid = p["team"]
            if not tid:
                continue
            if tid not in team_data:
                team_data[tid] = {
                    "team_id": tid,
                    "total_score": 0,
                    "members": [],
                    "captain": None,
                    "quiz_correct": 0,
                    "quiz_attempted": 0,
                    "power_ups_used": 0,
                }
            team_data[tid]["total_score"] += p["total_score"]
            team_data[tid]["members"].append(p["name"])
            team_data[tid]["quiz_correct"] += p["quiz"]["correct"]
            team_data[tid]["quiz_attempted"] += p["quiz"]["attempted"]
            team_data[tid]["power_ups_used"] += p["power_ups"]["used"]
            if p["is_captain"]:
                team_data[tid]["captain"] = p["name"]
        for tid, td in team_data.items():
            td["quiz_accuracy_pct"] = round(
                td["quiz_correct"] / td["quiz_attempted"] * 100, 1
            ) if td["quiz_attempted"] > 0 else 0
        sorted_teams = sorted(team_data.values(), key=lambda t: t["total_score"], reverse=True)
        for i, t in enumerate(sorted_teams):
            t["rank"] = i + 1
        report["teams"] = {t["team_id"]: t for t in sorted_teams}

        report["draft"] = {
            "history": draft_state.get("history", []),
            "total_picks": draft_state.get("picks_made", 0),
            "rounds": draft_state.get("round", 0),
            "auto_picks": sum(1 for h in draft_state.get("history", []) if h.get("auto")),
            "manual_picks": sum(1 for h in draft_state.get("history", []) if not h.get("auto")),
        }

        phase_names = {
            "quiz": "Reconocimiento de Campo",
            "var": "VAR",
            "gameplan": "Game Plan",
            "zonamixta": "Zona Mixta",
        }
        phase_durations = {"quiz": 1500, "var": 1800, "gameplan": 3600, "zonamixta": 1200}
        phase_analysis = {}
        for pid, pname in phase_names.items():
            timer = phase_timers.get(pid, {})
            duration = timer.get("duration", phase_durations.get(pid, 0))
            remaining = timer.get("remaining", 0)
            if not timer.get("paused") and timer.get("end_time"):
                remaining = max(0, timer["end_time"] - now)
            used = max(0, duration - remaining)
            phase_analysis[pid] = {
                "name": pname,
                "duration_total_sec": duration,
                "time_used_sec": round(used),
                "time_remaining_sec": round(remaining),
                "pct_used": round(used / duration * 100, 1) if duration > 0 else 0,
            }
        report["phases"] = phase_analysis

        fb_rows = db.execute("SELECT * FROM feedback WHERE game_id=? ORDER BY timestamp DESC", (game_id,)).fetchall()
        feedback_list = [dict(r) for r in fb_rows]
        surveys = [f for f in feedback_list if f["type"] == "survey"]
        bugs = [f for f in feedback_list if f["type"] == "bug"]
        suggestions = [f for f in feedback_list if f["type"] == "sugerencia"]
        avg_rating = round(sum(f["rating"] for f in surveys) / len(surveys), 1) if surveys else 0
        report["feedback"] = {
            "total": len(feedback_list),
            "surveys": len(surveys),
            "bugs": len(bugs),
            "suggestions": len(suggestions),
            "avg_rating": avg_rating,
            "rating_distribution": {str(i): sum(1 for f in surveys if f["rating"] == i) for i in range(1, 6)},
            "all_feedback": feedback_list,
        }

        if player_stats:
            mvp = max(player_stats, key=lambda p: p["total_score"])
            best_accuracy = max(player_stats, key=lambda p: p["quiz"]["accuracy_pct"] if p["quiz"]["attempted"] >= 3 else 0)
            best_streak_player = max(player_stats, key=lambda p: p["quiz"]["best_streak"])
            power_up_master = max(player_stats, key=lambda p: p["power_ups"]["used"])
            report["awards"] = {
                "mvp": {"name": mvp["name"], "team": mvp["team"], "score": mvp["total_score"]},
                "best_accuracy": {"name": best_accuracy["name"], "team": best_accuracy["team"], "accuracy": best_accuracy["quiz"]["accuracy_pct"], "attempted": best_accuracy["quiz"]["attempted"]},
                "best_streak": {"name": best_streak_player["name"], "team": best_streak_player["team"], "streak": best_streak_player["quiz"]["best_streak"]},
                "power_up_master": {"name": power_up_master["name"], "team": power_up_master["team"], "used": power_up_master["power_ups"]["used"]},
            }
            if len(player_stats) >= 2:
                sorted_by_score = sorted(player_stats, key=lambda p: p["total_score"])
                report["awards"]["lowest_score"] = {"name": sorted_by_score[0]["name"], "team": sorted_by_score[0]["team"], "score": sorted_by_score[0]["total_score"]}

        report["claude_prompt"] = _build_claude_prompt(report, total_players)

    return report


def _build_claude_prompt(report, total_players):
    """Build a ready-to-paste Claude prompt for enriching the report."""
    return f"""Eres un comentarista deportivo de futbol que tambien es experto en Ciberseguridad de Cisco. Acabas de presenciar "Rumbo al 5to Partido", una competencia tipo Design Clinic donde {total_players} ingenieros de ventas (Sales Engineers) de Cisco Mexico compitieron en equipos con tematica de selecciones de futbol.

Los datos completos del partido estan en el JSON adjunto. Genera un reporte post-partido ESPECTACULAR que incluya:

## Formato del Reporte (estilo cronica deportiva + analisis tecnico)

1. **TITULAR IMPACTANTE** — Como portada de periodico deportivo. Menciona al equipo ganador y al MVP.

2. **FICHA TECNICA DEL PARTIDO**
   - Fecha, duracion, modulos jugados ({', '.join(report['game_state']['active_modules'])})
   - Total de jugadores y equipos
   - Rating promedio: {report['feedback']['avg_rating']}/5

3. **CRONICA DEL PARTIDO** (narrativa emocionante, 3-4 parrafos)
   - Usa metaforas de futbol: "gol de media cancha", "tarjeta roja al downtime", "penal contra Palo Alto"
   - Menciona momentos clave por fase (Quiz, VAR, Game Plan, Zona Mixta)
   - Incluye tension dramatica y humor

4. **TABLA DE POSICIONES FINAL** (formato tabla markdown)
   - Pos | Equipo | Puntos | Jugadores | Accuracy Quiz | Capitan

5. **PREMIOS POST-PARTIDO**
   - ⚽ Balon de Oro (MVP): {report['awards'].get('mvp', {}).get('name', 'TBD')}
   - 🧤 Guante de Oro (Mejor Accuracy): {report['awards'].get('best_accuracy', {}).get('name', 'TBD')}
   - 🔥 Racha Imparable: {report['awards'].get('best_streak', {}).get('name', 'TBD')}
   - 🃏 Power-Up Master: {report['awards'].get('power_up_master', {}).get('name', 'TBD')}
   - Inventa 2-3 premios creativos mas basados en los datos (ej: "Tarjeta Roja al Bug" para quien reporto mas bugs, "VAR MVP" para mejor en troubleshooting, etc.)

6. **ANALISIS POR FASE** (breve, con datos)
   - Reconocimiento de Campo (Quiz): preguntas contestadas, accuracy promedio
   - VAR (Troubleshooting): analisis de tickets
   - Game Plan (Diseno + BOM): completitud
   - Zona Mixta (Objeciones): highlights

7. **ANALISIS DEL DRAFT** — Narrativa sobre como se formaron los equipos. Menciona auto-picks vs picks estrategicos.

8. **DECLARACIONES POST-PARTIDO** (inventadas pero basadas en datos reales)
   - Cita del capitan ganador
   - Cita del MVP
   - Cita del equipo que quedo ultimo (motivacional)
   - Cita del "director tecnico" (facilitador)

9. **PROXIMOS PARTIDOS** — Sugerencias para la proxima edicion basadas en el feedback de los jugadores.

## Reglas de estilo:
- TODO en espanol de Mexico (pero terminos tecnicos como ISE, FTD, ZTNA en ingles)
- Tono: 70% divertido, 30% profesional
- Usa emojis estrategicamente (no en exceso)
- Incluye al menos 3 datos estadisticos reales del JSON
- Si hay feedback negativo, presentalo como "areas de mejora para la revancha"
- Maximo 2 paginas

Aqui estan los datos del partido (JSON):
[PEGA EL JSON AQUI]"""


# ── Full Game Reset ─────────────────────────────────────────
@app.post("/api/g/{game_id}/reset-game")
def reset_game(game_id: str):
    """Full reset: delete all players, deactivate modules, clear custom codes."""
    with get_db() as db:
        db.execute("DELETE FROM players WHERE game_id=?", (game_id,))
        db.execute(
            "UPDATE game_state SET value='[]' WHERE game_id=? AND key='active_modules'", (game_id,)
        )
        db.execute(
            "UPDATE game_state SET value='{}' WHERE game_id=? AND key='custom_codes'", (game_id,)
        )
        db.execute(
            "UPDATE game_state SET value='{}' WHERE game_id=? AND key='phase_timers'", (game_id,)
        )
        db.execute("UPDATE game_state SET value='\"registration\"' WHERE game_id=? AND key='game_phase'", (game_id,))
        db.execute("UPDATE game_state SET value='{}' WHERE game_id=? AND key='draft_state'", (game_id,))
        db.execute("UPDATE game_state SET value='{}' WHERE game_id=? AND key='gameplan_selections'", (game_id,))
        db.execute("DELETE FROM feedback WHERE game_id=?", (game_id,))
        db.execute("DELETE FROM flags WHERE game_id=?", (game_id,))
        db.execute("DELETE FROM games WHERE game_id=?", (game_id,))
    return {"ok": True, "message": "Game fully reset"}


# ── Phase Timers (global game phases per game) ──────────────
@app.get("/api/g/{game_id}/timer/status")
def get_timer_status(game_id: str):
    """Returns current state of ALL phase timers."""
    timers = json.loads(_get_state("phase_timers", game_id))
    now = time.time()
    result = {}
    for phase_id, t in timers.items():
        if t.get("paused"):
            result[phase_id] = {"running": False, "remaining": t.get("remaining", 0), "expired": t.get("remaining", 0) <= 0}
        else:
            end_time = t.get("end_time", 0)
            remaining = max(0, end_time - now)
            result[phase_id] = {"running": remaining > 0, "remaining": round(remaining), "expired": remaining <= 0}
    return result


@app.post("/api/g/{game_id}/timer/start")
def start_timer(game_id: str, req: TimerActionRequest):
    """Start or resume a phase timer. Only proctor should call this."""
    PHASE_DURATIONS = {"quiz": 1500, "var": 1800, "gameplan": 3600, "zonamixta": 1200}
    timers = json.loads(_get_state("phase_timers", game_id))
    now = time.time()
    existing = timers.get(req.phase_id, {})
    if existing.get("paused") and existing.get("remaining", 0) > 0:
        timers[req.phase_id] = {"end_time": now + existing["remaining"], "duration": existing.get("duration", PHASE_DURATIONS.get(req.phase_id, 1500)), "paused": False}
    elif not existing or existing.get("expired") or existing.get("remaining", 0) <= 0:
        duration = PHASE_DURATIONS.get(req.phase_id, 1500)
        timers[req.phase_id] = {"end_time": now + duration, "duration": duration, "paused": False}
    else:
        end_time = existing.get("end_time", 0)
        remaining = max(0, end_time - now)
        if remaining <= 0:
            duration = PHASE_DURATIONS.get(req.phase_id, 1500)
            timers[req.phase_id] = {"end_time": now + duration, "duration": duration, "paused": False}
    _set_state("phase_timers", json.dumps(timers), game_id)
    return {"ok": True, "phase_id": req.phase_id}


@app.post("/api/g/{game_id}/timer/pause")
def pause_timer(game_id: str, req: TimerActionRequest):
    """Pause a running timer."""
    timers = json.loads(_get_state("phase_timers", game_id))
    now = time.time()
    existing = timers.get(req.phase_id, {})
    if existing and not existing.get("paused"):
        end_time = existing.get("end_time", 0)
        remaining = max(0, end_time - now)
        timers[req.phase_id] = {"remaining": round(remaining), "duration": existing.get("duration", 0), "paused": True}
        _set_state("phase_timers", json.dumps(timers), game_id)
    return {"ok": True, "phase_id": req.phase_id}


# ── Game Phase ──────────────────────────────────────────────
@app.get("/api/g/{game_id}/game-phase")
def get_game_phase(game_id: str):
    return {"phase": json.loads(_get_state("game_phase", game_id))}


@app.post("/api/g/{game_id}/set-game-phase")
def set_game_phase(game_id: str, req: SetGamePhaseRequest):
    if req.phase not in ("registration", "draft", "playing"):
        raise HTTPException(400, "Invalid phase")
    with get_db() as db:
        _set_state("game_phase", json.dumps(req.phase), game_id)
        _log_metric(db, "game.phase.changed", game_id=game_id, payload={"new_phase": req.phase})
    return {"phase": req.phase}


# ── Captain Management ──────────────────────────────────────
@app.post("/api/g/{game_id}/set-captain")
def set_captain(game_id: str, req: SetCaptainRequest):
    """Mark a player as captain of a specific team."""
    with get_db() as db:
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
        if not row:
            raise HTTPException(404, "Player not found")
        db.execute(
            "UPDATE players SET is_captain=1, team=?, last_update=? WHERE game_id=? AND email=?",
            (req.team_id, time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
    return _player_dict(row)


@app.post("/api/g/{game_id}/remove-captain")
def remove_captain(game_id: str, req: SetCaptainRequest):
    """Remove captain status from a player."""
    with get_db() as db:
        db.execute(
            "UPDATE players SET is_captain=0, team='', last_update=? WHERE game_id=? AND email=?",
            (time.time(), game_id, req.email),
        )
        row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.email)).fetchone()
        if not row:
            raise HTTPException(404, "Player not found")
    return _player_dict(row)


# ── Draft System ────────────────────────────────────────────
@app.get("/api/g/{game_id}/draft/status")
def get_draft_status(game_id: str):
    """Get current draft state including whose turn it is."""
    draft = json.loads(_get_state("draft_state", game_id))
    if not draft:
        return {"active": False}
    now = time.time()
    pick_deadline = draft.get("pick_deadline", 0)
    if draft.get("active") and pick_deadline > 0 and now > pick_deadline:
        _auto_pick(draft, game_id)
        draft = json.loads(_get_state("draft_state", game_id))
    return draft


@app.post("/api/g/{game_id}/draft/start")
def start_draft(game_id: str):
    """Start the draft. Requires exactly 5 captains assigned."""
    with get_db() as db:
        captains = db.execute(
            "SELECT * FROM players WHERE game_id=? AND is_captain=1 ORDER BY last_update", (game_id,)
        ).fetchall()
        if len(captains) != 5:
            raise HTTPException(400, f"Need exactly 5 captains, have {len(captains)}")
        teams = [c["team"] for c in captains]
        if len(set(teams)) != 5:
            raise HTTPException(400, "Each captain must have a unique team")
        undrafted = db.execute(
            "SELECT email FROM players WHERE game_id=? AND is_captain=0 AND is_proctor=0 AND team=''", (game_id,)
        ).fetchall()

    captain_order = [_player_dict(c)["email"] for c in captains]
    draft_state = {
        "active": True,
        "captain_order": captain_order,
        "current_pick_index": 0,
        "round": 1,
        "picks_made": 0,
        "total_undrafted": len(undrafted),
        "max_manual_rounds": 2,
        "pick_deadline": time.time() + 30,
        "pick_duration": 30,
        "history": [],
    }
    _set_state("draft_state", json.dumps(draft_state), game_id)
    _set_state("game_phase", json.dumps("draft"), game_id)
    return draft_state


def _get_current_captain(draft):
    """Get current captain email based on snake order."""
    order = draft["captain_order"]
    n = len(order)
    round_num = draft.get("round", 1)
    idx = draft.get("current_pick_index", 0)
    if round_num % 2 == 1:
        return order[idx % n]
    else:
        return order[(n - 1) - (idx % n)]


def _auto_pick(draft, game_id):
    """Auto-assign a random undrafted player to current captain's team."""
    captain_email = _get_current_captain(draft)
    current_round = draft.get("round", 1)
    max_manual = draft.get("max_manual_rounds", 2)
    with get_db() as db:
        captain_row = db.execute("SELECT team, name FROM players WHERE game_id=? AND email=?", (game_id, captain_email)).fetchone()
        if not captain_row:
            return
        team_id = captain_row["team"]
        undrafted = db.execute(
            "SELECT email, name FROM players WHERE game_id=? AND is_captain=0 AND is_proctor=0 AND team=''", (game_id,)
        ).fetchall()
        if not undrafted:
            draft["active"] = False
            _set_state("draft_state", json.dumps(draft), game_id)
            _set_state("game_phase", json.dumps("playing"), game_id)
            return
        picked = random.choice(undrafted)
        db.execute(
            "UPDATE players SET team=?, last_update=? WHERE game_id=? AND email=?",
            (team_id, time.time(), game_id, picked["email"]),
        )
    message = ""
    if current_round > max_manual:
        messages = _get_fichaje_messages(team_id, picked["name"])
        message = random.choice(messages)
    draft["history"].append({
        "captain": captain_email, "player": picked["email"],
        "player_name": picked["name"],
        "team": team_id, "round": current_round, "auto": True,
        "message": message,
    })
    draft["picks_made"] = draft.get("picks_made", 0) + 1
    _advance_draft_turn(draft, game_id)
    _set_state("draft_state", json.dumps(draft), game_id)


def _get_fichaje_messages(team_id, player_name):
    """Return fun transfer announcement messages based on team identity."""
    msgs = {
        "tri": [
            "🇲🇽 BOMBAZO! " + player_name + " se reporta con El Tri! A jugar en casa como el Azteca!",
            "🇲🇽 Fichaje de oro! " + player_name + " se pone la verde! Como Hugo Sanchez, viene a romperla!",
            "🇲🇽 " + player_name + " al Tri! Ya huele a victoria como Mexico 86!",
            "🇲🇽 Refuerzo de lujo! " + player_name + " llega al vestidor tricolor listo para dar batalla!",
        ],
        "canarinha": [
            "🇧🇷 GOLAÇO! " + player_name + " chega na Canarinha! Jogo bonito garantido!",
            "🇧🇷 Contratação de craque! " + player_name + " vem com samba no pe y magia en las manos!",
            "🇧🇷 " + player_name + " assinou com a Seleção! Como Pelé, viene a hacer historia!",
            "🇧🇷 Fichaje espectacular! " + player_name + " se viste de amarillo! Ordem e progresso no deal!",
        ],
        "azzurra": [
            "🇮🇹 GRANDE COLPO! " + player_name + " arriva alla Azzurra! Catenaccio garantito!",
            "🇮🇹 Che acquisto! " + player_name + " è il nuovo rinforzo azzurro! Eleganza italiana al equipo!",
            "🇮🇹 " + player_name + " firma con la Azzurra! Como Buffon: impenetrabile!",
            "🇮🇹 Fichaje da campione! " + player_name + " se une al catenaccio comercial!",
        ],
        "naranja": [
            "🇳🇱 ORANJE ALERT! " + player_name + " meldt zich bij de Naranja Mecanica! Total football!",
            "🇳🇱 Top transfer! " + player_name + " se une al futbol total! Cruyff sonrie desde arriba!",
            "🇳🇱 " + player_name + " draagt oranje! Cuando el proyecto se complica, el resuelve!",
            "🇳🇱 Fichaje mecanico! " + player_name + " activa el total football! Alles onder controle!",
        ],
        "ticos": [
            "🇨🇷 PURA VIDA! " + player_name + " se une a La Sele! Como Costa Rica en Brasil 2014: a dar la sorpresa!",
            "🇨🇷 Fichaje tico! " + player_name + " llega con la garra de Keylor Navas! Nada es imposible!",
            "🇨🇷 " + player_name + " es el nuevo fichaje de La Sele! Pura vida y puro talento!",
            "🇨🇷 Refuerzo sorpresa! " + player_name + " se reporta con La Sele! A nadie le gusta enfrentarnos!",
        ],
    }
    return msgs.get(team_id, [
        "⚽ " + player_name + " ha sido fichado! Bienvenido al equipo!",
        "⚽ Nuevo refuerzo: " + player_name + " se suma al plantel!",
    ])


def _advance_draft_turn(draft, game_id):
    """Advance to next captain in snake order."""
    n = len(draft["captain_order"])
    draft["current_pick_index"] = draft.get("current_pick_index", 0) + 1
    if draft["current_pick_index"] >= n:
        draft["current_pick_index"] = 0
        draft["round"] = draft.get("round", 1) + 1
    max_manual = draft.get("max_manual_rounds", 2)
    new_round = draft.get("round", 1)
    if new_round > max_manual:
        draft["pick_duration"] = 15
    with get_db() as db:
        undrafted = db.execute(
            "SELECT COUNT(*) as cnt FROM players WHERE game_id=? AND is_captain=0 AND is_proctor=0 AND team=''", (game_id,)
        ).fetchone()
    if undrafted["cnt"] == 0:
        draft["active"] = False
        draft["pick_deadline"] = 0
        _set_state("game_phase", json.dumps("playing"), game_id)
    else:
        draft["pick_deadline"] = time.time() + draft.get("pick_duration", 30)


@app.post("/api/g/{game_id}/draft/pick")
def draft_pick(game_id: str, req: DraftPickRequest):
    """Captain picks a player for their team."""
    draft = json.loads(_get_state("draft_state", game_id))
    if not draft.get("active"):
        raise HTTPException(400, "Draft is not active")
    current_captain = _get_current_captain(draft)
    if req.captain_email != current_captain:
        raise HTTPException(400, "Not your turn to pick")
    with get_db() as db:
        captain_row = db.execute("SELECT team FROM players WHERE game_id=? AND email=?", (game_id, req.captain_email)).fetchone()
        if not captain_row:
            raise HTTPException(404, "Captain not found")
        team_id = captain_row["team"]
        player_row = db.execute("SELECT * FROM players WHERE game_id=? AND email=?", (game_id, req.player_email)).fetchone()
        if not player_row:
            raise HTTPException(404, "Player not found")
        if player_row["team"] != "":
            raise HTTPException(400, "Player already assigned to a team")
        if player_row["is_captain"] or player_row["is_proctor"]:
            raise HTTPException(400, "Cannot pick captains or proctors")
        db.execute(
            "UPDATE players SET team=?, last_update=? WHERE game_id=? AND email=?",
            (team_id, time.time(), game_id, req.player_email),
        )
    draft["history"].append({
        "captain": req.captain_email, "player": req.player_email,
        "player_name": player_row["name"],
        "team": team_id, "round": draft["round"], "auto": False,
        "message": "",
    })
    draft["picks_made"] = draft.get("picks_made", 0) + 1
    _advance_draft_turn(draft, game_id)
    _set_state("draft_state", json.dumps(draft), game_id)
    return draft


@app.get("/api/g/{game_id}/teams")
def get_teams(game_id: str):
    """Get all teams with their members."""
    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM players WHERE game_id=? AND is_proctor=0 ORDER BY is_captain DESC, score DESC", (game_id,)
        ).fetchall()
    teams = {}
    for r in rows:
        p = _player_dict(r)
        team_id = p["team"]
        if not team_id:
            continue
        if team_id not in teams:
            teams[team_id] = {"id": team_id, "members": [], "totalScore": 0, "captain": None}
        teams[team_id]["members"].append(p)
        teams[team_id]["totalScore"] += p["score"]
        if p["isCaptain"]:
            teams[team_id]["captain"] = p
    return teams


@app.get("/api/g/{game_id}/undrafted")
def get_undrafted(game_id: str):
    """Get players not yet assigned to a team."""
    with get_db() as db:
        rows = db.execute(
            "SELECT * FROM players WHERE game_id=? AND is_captain=0 AND is_proctor=0 AND team='' ORDER BY name", (game_id,)
        ).fetchall()
    return [_player_dict(r) for r in rows]


# ── Static Files ────────────────────────────────────────────
@app.get("/")
def serve_index():
    return FileResponse(STATIC_DIR / "index.html")


app.mount("/modules", StaticFiles(directory=STATIC_DIR / "modules"), name="modules")
app.mount("/", StaticFiles(directory=STATIC_DIR), name="static")


# ── Run ─────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "0.0.0.0")
    print(f"\n  Rumbo al 5to Partido server starting on http://{host}:{port}")
    print(f"  API docs: http://{host}:{port}/docs")
    print(f"  Database: {DB_PATH}\n")
    uvicorn.run(app, host=host, port=port)
