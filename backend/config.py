"""
Backend Configuration Module.

This module centralizes configuration for the backend application,
including the data storage paths.
"""

from pathlib import Path

# ---------------------------------------------------------------------------
# Project Root
# ---------------------------------------------------------------------------

PROJECT_ROOT: Path = Path(__file__).resolve().parent.parent

# ---------------------------------------------------------------------------
# Data Storage Paths
# ---------------------------------------------------------------------------

DATA_DIR: Path = PROJECT_ROOT / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

LEADERBOARD_FILE: Path = DATA_DIR / "leaderboard.json"
