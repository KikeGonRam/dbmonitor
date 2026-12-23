"""
MongoDB Analysis Service
Análisis de documentos, colecciones y tendencias usando Pandas.
"""
import random
from datetime import datetime, timedelta

import numpy as np
import pandas as pd

from app.models.schemas import (
    SlowQueryStats, StorageForecast, StorageTrendPoint, MongoDocAnalysis,
)


# ── Simulated slow operations log ─────────────────────────────────────────
def _mock_ops_df(n: int = 40) -> pd.DataFrame:
    collections = ["orders", "products", "users", "metrics", "audit"]
    ops = ["find", "aggregate", "update", "delete"]
    rows = [
        {
            "op_id":       f"op{i:04d}",
            "duration_ms": random.randint(1000, 25_000),
            "collection":  random.choice(collections),
            "operation":   random.choice(ops),
            "executed_at": datetime.utcnow() - timedelta(minutes=random.randint(0, 360)),
        }
        for i in range(n)
    ]
    return pd.DataFrame(rows)


def analyze_slow_operations() -> SlowQueryStats:
    df = _mock_ops_df()
    p95 = float(np.percentile(df["duration_ms"], 95))

    top = (
        df.nlargest(5, "duration_ms")[["op_id", "duration_ms", "collection", "operation"]]
        .to_dict(orient="records")
    )
    by_coll = df.groupby("collection").size().to_dict()
    by_op   = df.groupby("operation").size().to_dict()

    return SlowQueryStats(
        avg_duration_ms=float(df["duration_ms"].mean()),
        max_duration_ms=float(df["duration_ms"].max()),
        p95_duration_ms=p95,
        total_queries=len(df),
        top_offenders=top,
        by_database=by_coll,
        by_user=by_op,
    )


# ── Storage Forecast (MongoDB) ─────────────────────────────────────────────
def _mock_mongo_storage(days: int = 30) -> pd.DataFrame:
    start = 40.0
    rows  = []
    for i in range(days):
        rows.append({
            "date":    datetime.utcnow() - timedelta(days=days - i),
            "used_gb": start + i * random.uniform(0.5, 1.5),
        })
    return pd.DataFrame(rows)


def forecast_storage(capacity_gb: float = 500.0) -> StorageForecast:
    df = _mock_mongo_storage()
    df["day_num"] = range(len(df))

    coeffs  = np.polyfit(df["day_num"], df["used_gb"], 1)
    slope   = float(coeffs[0])
    current = float(df["used_gb"].iloc[-1])
    remaining = capacity_gb - current
    # Nunca negativo: si el uso ya supera la capacidad, quedan 0 días.
    days_left = max(int(remaining / slope), 0) if slope > 0 else None

    trend = [
        StorageTrendPoint(
            timestamp=row["date"].isoformat(),
            used_gb=round(float(row["used_gb"]), 2),
            growth_rate=round(slope, 3),
        )
        for _, row in df.iterrows()
    ]

    rec = (
        f"MongoDB creciendo {slope:.2f} GB/día. Llegarás al límite en {days_left} días."
        if days_left is not None and days_left < 90
        else "El almacenamiento de MongoDB está dentro de parámetros normales."
    )

    return StorageForecast(
        current_gb=round(current, 2),
        days_until_full=days_left,
        trend=trend,
        recommendation=rec,
    )


# ── Document Size Analysis ─────────────────────────────────────────────────
def analyze_documents(database: str = "orders", collection: str = "orders") -> MongoDocAnalysis:
    # Simulated doc size distribution
    sizes = np.random.lognormal(mean=7, sigma=1.2, size=1000).tolist()  # bytes
    avg   = float(np.mean(sizes))
    mx    = float(np.max(sizes))
    large = float(sum(1 for s in sizes if s > 1_048_576) / len(sizes) * 100)

    rec = (
        f"{large:.1f}% de documentos superan 1 MB. Considera dividir los campos grandes."
        if large > 5
        else "El tamaño de documentos está dentro del rango óptimo."
    )

    return MongoDocAnalysis(
        collection=collection,
        database=database,
        avg_doc_size_bytes=round(avg, 1),
        max_doc_size_bytes=round(mx, 1),
        field_count_avg=round(random.uniform(8, 25), 1),
        large_docs_pct=round(large, 2),
        recommendation=rec,
    )
