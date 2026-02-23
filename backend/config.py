from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_db: str = "slagvision"
    upload_dir: str = "uploads"
    max_image_size_mb: int = 20
    webp_quality: int = 85

    class Config:
        env_file = ".env"


settings = Settings()
