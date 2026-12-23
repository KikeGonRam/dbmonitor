"""Configuración del motor de análisis, leída de variables de entorno o de un archivo .env."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Valores por defecto seguros: no hay contraseñas ni secretos en el código.

    Define las credenciales reales en el entorno o en un `.env` (ver `.env.example`).
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8001
    ENV: str = "development"

    # Node API (para CORS)
    NODE_API_URL: str = "http://localhost:4000"

    # MySQL (los servicios actuales usan datos simulados; estas variables son para la conexión real)
    MYSQL_HOST: str = "localhost"
    MYSQL_PORT: int = 3306
    MYSQL_USER: str = "root"
    MYSQL_PASSWORD: str = ""
    MYSQL_DATABASE: str = "dbmonitor"

    # MongoDB
    MONGO_URI: str = "mongodb://localhost:27017"
    MONGO_DB: str = "dbmonitor"


settings = Settings()
