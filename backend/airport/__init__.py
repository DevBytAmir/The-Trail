"""Airport package.

This package provides read-only logic and API endpoints for fetching airport data.
"""

from .api import airport_api
from .service import AirportService

__all__ = ["AirportService", "airport_api"]
