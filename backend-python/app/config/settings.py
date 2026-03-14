from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8001
    ENV:  str = "development"

    # Node API (para CORS)
    NODE_API_URL: str = "http://localhost:4000"

    # MySQL
    MYSQL_HOST:     str = "localhost"
    MYSQL_PORT:     int = 3306
    MYSQL_USER:     str = "root"
    MYSQL_PASSWORD: str = "kike123"
    MYSQL_DATABASE: str = "dbmonitor"

    # MongoDB
    MONGO_URI: str = "mongodb://localhost:27017"
    MONGO_DB:  str = "dbmonitor"

    class Config:
        env_file = ".env"


settings = Settings()
