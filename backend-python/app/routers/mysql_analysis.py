from fastapi import APIRouter
from app.services import mysql_service

router = APIRouter(tags=["mysql-analysis"])

@router.get("/slow-queries")
def get_slow_queries():
    return mysql_service.analyze_slow_queries()

@router.get("/storage-forecast")
def get_storage_forecast(capacity_gb: float = 500.0):
    return mysql_service.forecast_storage(capacity_gb)

@router.get("/index-analysis")
def get_index_analysis():
    return mysql_service.analyze_indexes()
