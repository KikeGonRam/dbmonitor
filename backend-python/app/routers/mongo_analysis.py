from fastapi import APIRouter
from app.services import mongo_service

router = APIRouter(tags=["mongo-analysis"])

@router.get("/slow-operations")
def get_slow_operations():
    return mongo_service.analyze_slow_operations()

@router.get("/storage-forecast")
def get_storage_forecast(capacity_gb: float = 500.0):
    return mongo_service.forecast_storage(capacity_gb)

@router.get("/doc-analysis")
def get_doc_analysis(database: str = "orders", collection: str = "orders"):
    return mongo_service.analyze_documents(database, collection)
