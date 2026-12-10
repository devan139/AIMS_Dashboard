# AIMS Shooting Performance Dashboard — Backend

FastAPI backend for the companion Shooting Performance Dashboard, connecting read-only to the existing `aim_shooting_db` MySQL database.

## 1. Virtual Environment Setup

From `D:\AIMS Shooting Simulation\AIMS_Dashboard\backend`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

## 2. Install Dependencies

```powershell
pip install -r requirements.txt
```

## 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your MySQL credentials (never commit `.env`):

```powershell
Copy-Item .env.example .env
```

Supported variables (can also be supplied via OS environment variables):
- `AIMS_DB_HOST` (default `127.0.0.1`)
- `AIMS_DB_PORT` (default `3306`)
- `AIMS_DB_NAME` (default `aim_shooting_db`)
- `AIMS_DB_USER`
- `AIMS_DB_PASSWORD`
- `AIMS_DB_CONNECT_TIMEOUT` (default `5`)
- `CORS_ORIGINS` (comma-separated origins, default includes `http://localhost:5173` and `http://localhost:3000`)

## 4. Run Locally

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## 5. Verify Health Endpoint

Open `http://127.0.0.1:8000/api/health` in a browser or run:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
```
