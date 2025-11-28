"""Passenger package.

This package provides logic and API endpoints for managing passenger data.
"""
from .service import PassengerService
from .api import passenger_api

__all__ = ["PassengerService", "passenger_api"]
