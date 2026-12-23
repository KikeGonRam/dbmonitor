"""La configuración no debe traer credenciales escritas en el código."""
import re
import secrets
from pathlib import Path

from app.config import settings as settings_module
from app.config.settings import Settings


def test_no_hay_contrasena_por_defecto(monkeypatch):
    monkeypatch.delenv("MYSQL_PASSWORD", raising=False)
    assert Settings(_env_file=None).MYSQL_PASSWORD == ""


def test_el_codigo_fuente_no_define_ninguna_contrasena_por_defecto():
    fuente = Path(settings_module.__file__).read_text(encoding="utf-8")
    asignacion = re.search(r"MYSQL_PASSWORD\s*:\s*str\s*=\s*(\S+)", fuente)
    assert asignacion is not None
    assert asignacion.group(1) in ('""', "''")


def test_las_variables_de_entorno_tienen_prioridad(monkeypatch):
    valor = secrets.token_hex(8)
    monkeypatch.setenv("MYSQL_PASSWORD", valor)
    monkeypatch.setenv("PORT", "9000")
    s = Settings(_env_file=None)
    assert s.MYSQL_PASSWORD == valor
    assert s.PORT == 9000


def test_un_env_con_variables_de_otros_servicios_no_rompe_el_arranque(tmp_path):
    env = tmp_path / ".env"
    env.write_text("JWT_SECRET=algo\nVITE_API_BASE_URL=http://x\nMYSQL_HOST=db\n", encoding="utf-8")
    assert Settings(_env_file=env).MYSQL_HOST == "db"
