"""Airport package.

This package provides read-only logic and API endpoints for fetching airport data.
"""
from .service import AirportService
from .api import airport_api

__all__ = ["AirportService", "airport_api"]