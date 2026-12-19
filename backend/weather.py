"""Current weather from Open-Meteo, fetched for many airports in one request and cached."""

import time
from typing import Any

import requests

CURRENT_FIELDS = (
    "temperature_2m,relative_humidity_2m,cloud_cover,precipitation,"
    "pressure_msl,wind_speed_10m,wind_direction_10m,weather_code,is_day"
)


class WeatherClient:
    def __init__(self, url: str, timeout: float, cache_seconds: int, session: Any = None):
        self._url = url
        self._timeout = timeout
        self._cache_seconds = cache_seconds
        self._session = session or requests.Session()
        self._cache: dict[tuple[float, float], tuple[float, dict]] = {}

    def for_points(self, points: list[tuple[float, float]]) -> list[dict]:
        """Weather for each (latitude, longitude), in order. A point that fails gets {}."""
        now = time.monotonic()
        keys = [(round(lat, 2), round(lon, 2)) for lat, lon in points]
        missing = [k for k in dict.fromkeys(keys) if not self._fresh(k, now)]
        if missing:
            for key, weather in zip(missing, self._fetch(missing), strict=True):
                if weather:
                    self._cache[key] = (now, weather)
        return [self._cache.get(k, (0, {}))[1] if self._fresh(k, now) else {} for k in keys]

    def _fresh(self, key: tuple[float, float], now: float) -> bool:
        hit = self._cache.get(key)
        return hit is not None and now - hit[0] < self._cache_seconds

    def _fetch(self, keys: list[tuple[float, float]]) -> list[dict]:
        params = {
            "latitude": ",".join(str(lat) for lat, _ in keys),
            "longitude": ",".join(str(lon) for _, lon in keys),
            "current": CURRENT_FIELDS,
            "daily": "sunrise,sunset",
            "timezone": "auto",
            "forecast_days": 1,
        }
        try:
            response = self._session.get(self._url, params=params, timeout=self._timeout)
            response.raise_for_status()
            data = response.json()
            locations = data if isinstance(data, list) else [data]
            if len(locations) == len(keys) and all(isinstance(loc, dict) for loc in locations):
                return [_to_weather(loc) for loc in locations]
        except (requests.RequestException, ValueError):
            pass
        return [{} for _ in keys]


def _to_weather(location: dict) -> dict:
    current = location.get("current") or {}
    daily = location.get("daily") or {}
    if not current:
        return {}
    return {
        "temperature": current.get("temperature_2m"),
        "temperature_unit": "°C",
        "wind_speed": current.get("wind_speed_10m"),
        "wind_direction": current.get("wind_direction_10m"),
        "wind_unit": "km/h",
        "humidity": current.get("relative_humidity_2m"),
        "pressure": current.get("pressure_msl"),
        "cloud_cover": current.get("cloud_cover"),
        "precipitation": current.get("precipitation"),
        "weather_code": current.get("weather_code"),
        "is_day": bool(current.get("is_day")),
        "sunrise": (daily.get("sunrise") or [None])[0],
        "sunset": (daily.get("sunset") or [None])[0],
    }
