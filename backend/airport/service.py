"""
Airport Service Module.

Provides read-only operations for the airport table, including retrieving
all airports, fetching by IATA code or name, and random selection. Integrates
weather data from the Open-Meteo API for enriched airport information.

Classes:
    WeatherData: TypedDict representing detailed weather information.
    AirportRow: TypedDict representing a single airport record.
    AirportService: Service class for airport operations including weather enrichment
        and random airport selection.
"""

from collections import defaultdict
from random import sample
from typing import TypedDict

import requests

from backend.config import WEATHER_API_URL
from backend.database_manager import DatabaseManager


class WeatherData(TypedDict, total=False):
    """
    Represents detailed weather information for a location.

    Attributes:
        temperature (float): Current temperature in Celsius.
        temperature_unit (str): Unit of temperature (°C).
        wind_speed (float): Wind speed in km/h.
        wind_direction (float): Wind direction in degrees.
        wind_unit (str): Unit for wind speed (km/h).
        humidity (float): Relative humidity in %.
        pressure (float): Atmospheric pressure in hPa.
        cloud_cover (float): Cloud coverage in %.
        precipitation (float): Precipitation in mm.
        weather_code (int): Open-Meteo weather condition code.
        sunrise (str): Sunrise time (ISO format).
        sunset (str): Sunset time (ISO format).
    """

    temperature: float
    temperature_unit: str
    wind_speed: float
    wind_direction: float
    wind_unit: str
    humidity: float
    pressure: float
    cloud_cover: float
    precipitation: float
    weather_code: int
    sunrise: str
    sunset: str


class AirportRow(TypedDict, total=False):
    """
    Represents a single airport record from the database.

    Attributes:
        name (str): Airport name.
        category (str): Type or category of the airport.
        iata_code (str): IATA code of the airport.
        latitude (float): Latitude coordinate.
        longitude (float): Longitude coordinate.
        country (str): Country where the airport is located.
        continent (str): Continent code.
        weather (WeatherData): Current weather at the airport location.
    """

    name: str
    category: str
    iata_code: str
    latitude: float
    longitude: float
    country: str
    continent: str
    weather: WeatherData


class AirportService:
    """
    Service class for read-only operations on the airport database table.

    Supports fetching all airports, retrieving by IATA code or name, random
    selection of airports, and enrichment of airport records with current
    weather information from Open-Meteo API.

    Attributes:
        db (DatabaseManager): Shared database connection manager.
    """

    def __init__(self) -> None:
        """Initialize the service with the database manager."""
        self.db = DatabaseManager

    def get_all(self) -> list[AirportRow]:
        """
        Retrieve all airports from the database, including current weather.

        Returns:
            list[AirportRow]: A list of all airport records.
        """
        sql = "SELECT * FROM airport ORDER BY name"
        airports = self.db.query(sql, dictionary=True) or []

        for airport in airports:
            lat = airport.get("latitude")
            lon = airport.get("longitude")
            if lat is not None and lon is not None:
                airport["weather"] = self.get_weather(lat, lon)
            else:
                airport["weather"] = WeatherData()

        return airports

    def get_all_limited(self, limit: int = 1000) -> list[AirportRow]:
        """
        Retrieve a limited number of airports from the database.

        Args:
            limit (int): Maximum number of airports to retrieve.

        Returns:
            list[AirportRow]: A list of airport records up to the specified limit.
        """
        sql = "SELECT * FROM airport ORDER BY name LIMIT %s"
        airports = self.db.query(sql, params=(limit,), dictionary=True) or []

        for airport in airports:
            lat = airport.get("latitude")
            lon = airport.get("longitude")
            if lat is not None and lon is not None:
                airport["weather"] = self.get_weather(lat, lon)
            else:
                airport["weather"] = WeatherData()

        return airports

    def get_by_iata(self, iata_code: str) -> AirportRow | None:
        """
        Retrieve a single airport by its IATA code.

        Args:
            iata_code (str): The IATA code of the airport.

        Returns:
            AirportRow | None: The airport record if found, otherwise None.
        """
        sql = "SELECT * FROM airport WHERE iata_code = %s"
        airport = self.db.query(sql, params=(iata_code.strip(),), single=True, dictionary=True)
        if airport:
            lat = airport.get("latitude")
            lon = airport.get("longitude")
            if lat is not None and lon is not None:
                airport["weather"] = self.get_weather(lat, lon)
            else:
                airport["weather"] = WeatherData()
        return airport

    def get_by_name(self, name: str) -> AirportRow | None:
        """
        Retrieve a single airport by its name.

        Args:
            name (str): Full name of the airport.

        Returns:
            AirportRow | None: The airport record if found, otherwise None.
        """
        sql = "SELECT * FROM airport WHERE name = %s"
        airport = self.db.query(sql, params=(name.strip(),), single=True, dictionary=True)
        if airport:
            lat = airport.get("latitude")
            lon = airport.get("longitude")
            if lat is not None and lon is not None:
                airport["weather"] = self.get_weather(lat, lon)
            else:
                airport["weather"] = WeatherData()
        return airport

    def get_random_airports(
        self, total: int | None = 5, per_continent: int | dict[str, int] | None = None
    ) -> list[AirportRow]:
        """
        Retrieve a random selection of airports, with optional distribution rules
        based on continent.

        Args:
            total (int | None):
                Total number of airports to select randomly across all continents.
                Defaults to 5 if not provided. Ignored if `per_continent` is supplied.
            per_continent (int | dict[str, int] | None):
                Controls continent-based selection:
                - If int: Select up to that number of airports from each continent.
                - If dict: Keys are continent codes (e.g., "EU", "NA") and values
                  are the number of airports to select from each continent.
                - If None: Random global selection using `total`.

        Returns:
            list[AirportRow]: A list of randomly selected airport records.

        Raises:
            ValueError: If `per_continent` contains invalid continent codes.
        """
        sql = "SELECT * FROM airport"
        airports: list[AirportRow] = self.db.query(sql, dictionary=True) or []

        continent_map: dict[str, list[AirportRow]] = defaultdict(list)
        for airport in airports:
            cont = airport.get("continent")
            if cont:
                continent_map[cont].append(airport)

        valid_continents = set(continent_map.keys())
        selected_airports: list[AirportRow] = []

        if isinstance(per_continent, dict):
            for cont, count in per_continent.items():
                if cont not in valid_continents:
                    raise ValueError(f"Invalid continent code: {cont}")
                pool = continent_map[cont]
                selected_airports += sample(pool, min(count, len(pool)))

        elif isinstance(per_continent, int):
            for pool in continent_map.values():
                selected_airports += sample(pool, min(per_continent, len(pool)))

        else:
            total = total or 5
            selected_airports = sample(airports, min(total, len(airports)))

        for airport in selected_airports:
            lat = airport.get("latitude")
            lon = airport.get("longitude")

            if lat is not None and lon is not None:
                airport["weather"] = self.get_weather(lat, lon)
            else:
                airport["weather"] = WeatherData()

        return selected_airports

    def get_weather(self, latitude: float, longitude: float) -> WeatherData:
        """
        Fetch current weather for a given latitude and longitude from Open-Meteo API.

        Args:
            latitude (float): Latitude of the location.
            longitude (float): Longitude of the location.

        Returns:
            WeatherData: Dictionary containing detailed weather information.
        """
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "current_weather": True,
            "hourly": (
                "temperature_2m,relative_humidity_2m,cloudcover,precipitation,"
                "pressure_msl,wind_speed_10m,wind_direction_10m"
            ),
            "daily": "sunrise,sunset",
            "timezone": "auto",
        }

        try:
            response = requests.get(WEATHER_API_URL, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()

            weather = data.get("current_weather", {})
            daily = data.get("daily", {})

            return WeatherData(
                temperature=weather.get("temperature"),
                temperature_unit="°C",
                wind_speed=weather.get("windspeed"),
                wind_direction=weather.get("winddirection"),
                wind_unit="km/h",
                humidity=data.get("hourly", {}).get("relative_humidity_2m", [None])[0],
                pressure=data.get("hourly", {}).get("pressure_msl", [None])[0],
                cloud_cover=data.get("hourly", {}).get("cloudcover", [None])[0],
                precipitation=data.get("hourly", {}).get("precipitation", [None])[0],
                weather_code=weather.get("weathercode"),
                sunrise=daily.get("sunrise", [None])[0],
                sunset=daily.get("sunset", [None])[0],
            )
        except Exception as e:
            print(f"Failed to fetch weather for ({latitude}, {longitude}): {e}")
            return WeatherData()
