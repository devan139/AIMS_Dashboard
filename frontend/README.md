# AIMS Shooting Performance Dashboard — Frontend

React + TypeScript + Vite + Tailwind CSS + Recharts companion dashboard for the AIMS Shooting Simulation FastAPI backend.

## 1. Install Dependencies

From `D:\AIMS Shooting Simulation\AIMS_Dashboard\frontend`:

```powershell
npm install
```

## 2. Configure API Base URL

Copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

Default `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## 3. Run Locally

Ensure the FastAPI backend is running on `http://127.0.0.1:8000`, then start Vite:

```powershell
npm run dev
```

Open `http://127.0.0.1:5173`.
