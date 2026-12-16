"""Passenger package.

This package provides logic and API endpoints for managing passenger data.
"""

from .api import passenger_api
from .service import PassengerService

__all__ = ["PassengerService", "passenger_api"]
