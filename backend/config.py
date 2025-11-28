"""
Backend Configuration Module.

This module centralizes configuration for the backend application,
including database settings, data storage paths, and external API endpoints.
"""

import os
from pathlib import Path
from dotenv import load_dotenv
from typing import Dict, Any

# ---------------------------------------------------------------------------
# Project Root & Environment Loading
# ---------------------------------------------------------------------------

PROJECT_ROOT: Path = Path(__file__).resolve().parent.parent
ENV_FILE: Path = PROJECT_ROOT / ".env"

if ENV_FILE.exists():
    load_dotenv(dotenv_path=ENV_FILE)
else:
    print(f"[CONFIG] Warning: .env file not found at {ENV_FILE}. Using default values.")

# ---------------------------------------------------------------------------
# Database Configuration
# ---------------------------------------------------------------------------

DATABASE: Dict[str, Any] = {
    "host": os.getenv("DB_HOST", ""),
    "port": int(os.getenv("DB_PORT", 0000)),
    "user": os.getenv("DB_USER", ""),
    "password": os.getenv("DB_PASSWORD", ""),
    "database": os.getenv("DB_NAME", ""),
}

# ---------------------------------------------------------------------------
# Data Storage Paths
# ---------------------------------------------------------------------------

DATA_DIR: Path = PROJECT_ROOT / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

LEADERBOARD_FILE: Path = DATA_DIR / "leaderboard.json"
PASSENGERS_FILE: Path = DATA_DIR / "passengers.json"

# ---------------------------------------------------------------------------
# External API Endpoints
# ---------------------------------------------------------------------------

WEATHER_API_URL: str = "https://api.open-meteo.com/v1/forecast"
