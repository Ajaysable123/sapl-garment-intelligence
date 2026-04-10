from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve .env regardless of where the process is started from
_HERE = Path(__file__).parent  # backend/
_ENV_FILE = _HERE / ".env"


class Settings(BaseSettings):
    # Azure OpenAI — Chat/Vision (gpt-5-chat)
    azure_openai_api_key: str
    azure_openai_api_base: str
    azure_openai_deployment_name: str = "gpt-5-chat"
    azure_openai_api_version: str = "2024-02-15-preview"

    # Azure OpenAI — Embeddings (text-embedding-ada-002)
    azure_openai_embeddings_api_key: str
    azure_openai_embeddings_api_base: str
    azure_openai_embeddings_deployment: str = "text-embedding-ada-002"
    azure_openai_embeddings_api_version: str = "2023-05-15"

    # App paths (resolved relative to backend/ directory)
    database_url: str = f"sqlite:///{_HERE}/sapl_garment_intel.db"
    chromadb_path: str = str(_HERE / "data" / "chromadb")
    images_path: str = str(_HERE / "data" / "images")

    # Confidence thresholds
    confidence_auto_save_threshold: float = 0.85
    confidence_review_threshold: float = 0.65
    similarity_duplicate_threshold: float = 0.90

    model_config = SettingsConfigDict(env_file=str(_ENV_FILE), case_sensitive=False, extra="ignore")


settings = Settings()
