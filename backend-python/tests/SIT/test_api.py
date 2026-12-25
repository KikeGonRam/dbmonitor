"""Pruebas de la API del motor de análisis (datos simulados, sin bases de datos reales)."""
import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
ENGINES = ["mysql", "mongo"]


def test_health_responde_ok():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "service": "dbmonitor-python-engine"}


def test_ruta_inexistente_devuelve_404():
    assert client.get("/no-existe").status_code == 404


def _assert_estadisticas_coherentes(d: dict, total: int):
    assert d["total_queries"] == total
    assert 0 < d["avg_duration_ms"] <= d["max_duration_ms"]
    assert d["p95_duration_ms"] <= d["max_duration_ms"]
    assert len(d["top_offenders"]) == 5
    duraciones = [o["duration_ms"] for o in d["top_offenders"]]
    assert duraciones == sorted(duraciones, reverse=True)
    assert duraciones[0] == d["max_duration_ms"]
    assert sum(d["by_database"].values()) == total
    assert sum(d["by_user"].values()) == total


def test_mysql_slow_queries_es_coherente():
    r = client.get("/mysql/slow-queries")
    assert r.status_code == 200
    _assert_estadisticas_coherentes(r.json(), total=50)


def test_mongo_slow_operations_es_coherente():
    r = client.get("/mongo/slow-operations")
    assert r.status_code == 200
    _assert_estadisticas_coherentes(r.json(), total=40)


@pytest.mark.parametrize("motor", ENGINES)
class TestStorageForecast:
    def test_devuelve_30_puntos_con_crecimiento_positivo(self, motor):
        d = client.get(f"/{motor}/storage-forecast").json()
        assert len(d["trend"]) == 30
        assert d["current_gb"] > 0
        assert all(p["growth_rate"] > 0 for p in d["trend"])
        assert d["days_until_full"] >= 0

    def test_capacidad_grande_se_considera_normal(self, motor):
        d = client.get(f"/{motor}/storage-forecast", params={"capacity_gb": 100_000}).json()
        assert d["days_until_full"] > 90
        assert "normales" in d["recommendation"]

    def test_disco_ya_lleno_da_cero_dias_y_alerta(self, motor):
        """Antes salía un número negativo y, con 0, el mensaje decía 'parámetros normales'."""
        d = client.get(f"/{motor}/storage-forecast", params={"capacity_gb": 1}).json()
        assert d["days_until_full"] == 0
        assert "normales" not in d["recommendation"]

    def test_capacidad_no_numerica_devuelve_422(self, motor):
        assert client.get(f"/{motor}/storage-forecast", params={"capacity_gb": "mucha"}).status_code == 422


def test_mysql_index_analysis_estructura():
    d = client.get("/mysql/index-analysis").json()
    assert d["unused_indexes"] and d["missing_indexes"] and d["duplicate_indexes"]
    assert {m["impact"] for m in d["missing_indexes"]} <= {"high", "medium", "low"}
    assert d["total_index_size_mb"] >= sum(u["size_mb"] for u in d["unused_indexes"])


def test_mongo_doc_analysis_usa_parametros_y_valores_por_defecto():
    por_defecto = client.get("/mongo/doc-analysis").json()
    assert (por_defecto["database"], por_defecto["collection"]) == ("orders", "orders")

    d = client.get("/mongo/doc-analysis", params={"database": "tienda", "collection": "productos"}).json()
    assert (d["database"], d["collection"]) == ("tienda", "productos")
    assert 0 < d["avg_doc_size_bytes"] <= d["max_doc_size_bytes"]
    assert 0 <= d["large_docs_pct"] <= 100
    assert d["recommendation"]


def test_cors_solo_permite_el_origen_de_la_api_node():
    permitido = client.options(
        "/health",
        headers={"Origin": "http://localhost:4000", "Access-Control-Request-Method": "GET"},
    )
    assert permitido.headers.get("access-control-allow-origin") == "http://localhost:4000"

    ajeno = client.options(
        "/health",
        headers={"Origin": "http://sitio-ajeno.example", "Access-Control-Request-Method": "GET"},
    )
    assert "access-control-allow-origin" not in ajeno.headers
