from pydantic import BaseModel
from typing import Literal, Optional


# ── Shared ─────────────────────────────────────────────────────────────────
DbEngine  = Literal["mysql", "mongodb"]
TimeRange = Literal["1h", "6h", "24h", "7d", "30d"]


# ── Slow Query Analysis ────────────────────────────────────────────────────
class SlowQueryStats(BaseModel):
    avg_duration_ms:  float
    max_duration_ms:  float
    p95_duration_ms:  float
    total_queries:    int
    top_offenders:    list[dict]
    by_database:      dict[str, int]
    by_user:          dict[str, int]


# ── Storage Trend ─────────────────────────────────────────────────────────
class StorageTrendPoint(BaseModel):
    timestamp:    str
    used_gb:      float
    growth_rate:  float  # GB/day


class StorageForecast(BaseModel):
    current_gb:       float
    days_until_full:  Optional[int]
    trend:            list[StorageTrendPoint]
    recommendation:   str


# ── Connection Analysis ────────────────────────────────────────────────────
class ConnectionAnalysis(BaseModel):
    peak_connections:    int
    avg_connections:     float
    idle_ratio:          float  # 0–1
    top_users:           list[dict]
    top_databases:       list[dict]
    recommendation:      str


# ── MySQL Index Analysis ───────────────────────────────────────────────────
class IndexRecommendation(BaseModel):
    table:       str
    column:      str
    reason:      str
    impact:      Literal["high", "medium", "low"]


class MysqlIndexAnalysis(BaseModel):
    unused_indexes:      list[dict]
    missing_indexes:     list[IndexRecommendation]
    duplicate_indexes:   list[dict]
    total_index_size_mb: float


# ── MongoDB Document Analysis ─────────────────────────────────────────────
class MongoDocAnalysis(BaseModel):
    collection:        str
    database:          str
    avg_doc_size_bytes: float
    max_doc_size_bytes: float
    field_count_avg:   float
    large_docs_pct:    float  # % docs > 1MB
    recommendation:    str
