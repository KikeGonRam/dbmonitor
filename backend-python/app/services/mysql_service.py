"""
MySQL Analysis Service
Análisis de slow queries, storage trends e índices usando Pandas.
"""
import random
from datetime import datetime, timedelta

import numpy as np
import pandas as pd

from app.models.schemas import (
    SlowQueryStats, StorageForecast, StorageTrendPoint,
    MysqlIndexAnalysis, IndexRecommendation,
)


# ── Simulated slow query log (replace with real DB query) ──────────────────
def _mock_slow_query_df(n: int = 50) -> pd.DataFrame:
    users = ["app_user", "admin", "readonly", "etl_job"]
    dbs   = ["shop_db", "analytics", "users_db", "logs"]
    rows  = [
        {
            "query_id":    f"q{i:04d}",
            "duration_ms": random.randint(1500, 30_000),
            "database":    random.choice(dbs),
            "user":        random.choice(users),
            "executed_at": datetime.utcnow() - timedelta(minutes=random.randint(0, 360)),
        }
        for i in range(n)
    ]
    return pd.DataFrame(rows)


def analyze_slow_queries(engine: str = "mysql") -> SlowQueryStats:
    df = _mock_slow_query_df()

    p95 = float(np.percentile(df["duration_ms"], 95))

    top = (
        df.nlargest(5, "duration_ms")[["query_id", "duration_ms", "database", "user"]]
        .to_dict(orient="records")
    )
    by_db   = df.groupby("database").size().to_dict()
    by_user = df.groupby("user").size().to_dict()

    return SlowQueryStats(
        avg_duration_ms=float(df["duration_ms"].mean()),
        max_duration_ms=float(df["duration_ms"].max()),
        p95_duration_ms=p95,
        total_queries=len(df),
        top_offenders=top,
        by_database=by_db,
        by_user=by_user,
    )


# ── Storage Forecast ───────────────────────────────────────────────────────
def _mock_storage_series(days: int = 30) -> pd.DataFrame:
    start = 60.0  # GB
    rows  = []
    for i in range(days):
        rows.append({
            "date":    datetime.utcnow() - timedelta(days=days - i),
            "used_gb": start + i * random.uniform(0.3, 1.2),
        })
    return pd.DataFrame(rows)


def forecast_storage(capacity_gb: float = 500.0) -> StorageForecast:
    df = _mock_storage_series()
    df["day_num"] = range(len(df))

    # Linear regression via numpy
    coeffs   = np.polyfit(df["day_num"], df["used_gb"], 1)
    slope    = float(coeffs[0])   # GB per day
    current  = float(df["used_gb"].iloc[-1])
    remaining = capacity_gb - current
    # Nunca negativo: si el uso ya supera la capacidad, quedan 0 días.
    days_left = max(int(remaining / slope), 0) if slope > 0 else None

    trend = [
        StorageTrendPoint(
            timestamp=str(row["date"].isoformat()),
            used_gb=round(float(row["used_gb"]), 2),
            growth_rate=round(slope, 3),
        )
        for _, row in df.iterrows()
    ]

    rec = (
        f"Al ritmo actual ({slope:.2f} GB/día), el almacenamiento se llenará en {days_left} días."
        if days_left is not None and days_left < 90
        else "El almacenamiento está dentro de parámetros normales."
    )

    return StorageForecast(
        current_gb=round(current, 2),
        days_until_full=days_left,
        trend=trend,
        recommendation=rec,
    )


# ── Index Analysis (simulated) ─────────────────────────────────────────────
def analyze_indexes() -> MysqlIndexAnalysis:
    unused = [
        {"table": "orders", "index": "idx_old_status", "last_used": None, "size_mb": 12.4},
        {"table": "sessions", "index": "idx_user_temp", "last_used": None, "size_mb": 3.1},
    ]
    missing = [
        IndexRecommendation(
            table="orders", column="created_at",
            reason="Frequent range queries without index",
            impact="high",
        ),
        IndexRecommendation(
            table="products", column="category_id",
            reason="Used in WHERE clause but no index found",
            impact="medium",
        ),
    ]
    duplicates = [
        {"table": "users", "indexes": ["idx_email", "idx_email_v2"], "recommendation": "Drop idx_email_v2"},
    ]
    return MysqlIndexAnalysis(
        unused_indexes=unused,
        missing_indexes=missing,
        duplicate_indexes=duplicates,
        total_index_size_mb=round(sum(u["size_mb"] for u in unused) + random.uniform(50, 200), 1),
    )
