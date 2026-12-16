"""Leaderboard package.

This package provides logic and API endpoints for managing leaderboard data.
"""

from .api import leaderboard_api
from .service import LeaderboardService

__all__ = ["LeaderboardService", "leaderboard_api"]
