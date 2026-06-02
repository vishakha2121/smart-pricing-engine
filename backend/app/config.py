import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
load_dotenv()

class Settings:
    # App Settings
    APP_NAME: str = os.getenv("APP_NAME", "Smart Pricing Engine")
    APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
    DEBUG: bool = os.getenv("DEBUG", "True").lower() == "true"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-secret-key-change-in-prod")
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./pricing.db")
    
    # Gemini API
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    
    # Model Settings
    MODEL_UPDATE_INTERVAL_DAYS: int = int(os.getenv("MODEL_UPDATE_INTERVAL_DAYS", "7"))
    RL_EPISODES: int = int(os.getenv("RL_EPISODES", "1000"))
    ELASTICITY_LEARNING_RATE: float = float(os.getenv("ELASTICITY_LEARNING_RATE", "0.01"))
    
    # File paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    MODEL_ARTIFACTS_DIR: Path = BASE_DIR / "app" / "ml" / "model_artifacts"
    
    def __init__(self):
        # Create directories if they don't exist
        self.MODEL_ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

settings = Settings()