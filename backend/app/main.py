from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import dashboard, health, sessions, shooters

settings = get_settings()

app = FastAPI(
    title="AIMS Shooting Performance Dashboard API",
    version="0.2.0",
    description="Read-only companion backend for the AIMS Shooting Simulation MySQL database.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(shooters.router)
app.include_router(dashboard.router)
app.include_router(sessions.router)
