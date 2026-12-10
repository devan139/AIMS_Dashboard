from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from app.config import Settings, get_settings
from app.db import check_database_health
from app.schemas import HealthResponse

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check(settings: Settings = Depends(get_settings)):
    connected, detail = check_database_health(settings)
    payload = HealthResponse(
        status="ok" if connected else "degraded",
        api="ok",
        database="connected" if connected else "error",
        database_name=settings.db_name,
        host=settings.db_host,
        port=settings.db_port,
        detail=detail,
    )
    if not connected:
        return JSONResponse(status_code=503, content=payload.model_dump())
    return payload
