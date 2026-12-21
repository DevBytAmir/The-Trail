"""Settings read from the environment, with a `.env` file for local development."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent.parent

load_dotenv(PROJECT_ROOT / ".env")


@dataclass(frozen=True)
class Settings:
    airports_file: Path
    leaderboard_file: Path
    passengers_file: Path
    weather_url: str
    weather_timeout: float
    weather_cache_seconds: int

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            airports_file=Path(os.getenv("AIRPORTS_FILE", PROJECT_ROOT / "data" / "airports.csv")),
            leaderboard_file=Path(
                os.getenv("LEADERBOARD_FILE", PROJECT_ROOT / "instance" / "leaderboard.json")
            ),
            passengers_file=PROJECT_ROOT / "data" / "passengers.json",
            weather_url=os.getenv("WEATHER_URL", "https://api.open-meteo.com/v1/forecast"),
            weather_timeout=float(os.getenv("WEATHER_TIMEOUT", "5")),
            weather_cache_seconds=int(os.getenv("WEATHER_CACHE_SECONDS", "600")),
        )
