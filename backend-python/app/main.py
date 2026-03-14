from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import mysql_analysis, mongo_analysis, health
from app.config.settings import settings

app = FastAPI(
    title="DBMonitor Python Analysis Engine",
    description="Análisis de datos para MySQL y MongoDB",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.NODE_API_URL],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

app.include_router(health.router,          prefix="")
app.include_router(mysql_analysis.router,  prefix="/mysql")
app.include_router(mongo_analysis.router,  prefix="/mongo")
