import pytest

from backend import create_app
from backend.config import PROJECT_ROOT, Settings
from backend.db import Database

AIRPORTS_CSV = """name,category,iata_code,latitude,longitude,country,continent
Airport SA1,medium,SA01,10,20,Testland,SA
Airport AS1,large,AS01,11,21,Testland,AS
Airport EU1,large,EU01,12,22,Testland,EU
Airport NA1,large,NA01,13,23,Testland,NA
Airport NA2,medium,NA02,14,24,Testland,NA
Airport OC1,medium,OC01,15,25,Testland,OC
Airport AF1,small,AF01,16,26,Testland,AF
Airport AF2,large,AF02,17,27,Testland,AF
Airport AF3,medium,AF03,18,28,Testland,AF
Airport AF4,medium,,19,29,Testland,AF
Airport EU2,small,EU02,20,30,Testland,EU
Gdańsk Lech Wałęsa Airport,medium,GDN,54.3776,18.4662,Poland,EU
"""


class FakeWeather:
    def __init__(self):
        self.calls: list[list] = []

    def for_points(self, points):
        self.calls.append(points)
        return [{"temperature": 5.0, "weather_code": 3, "is_day": True} for _ in points]


@pytest.fixture
def airports_file(tmp_path):
    path = tmp_path / "airports.csv"
    path.write_text(AIRPORTS_CSV, encoding="utf-8")
    return path


@pytest.fixture
def settings(tmp_path, airports_file):
    leaderboard_file = tmp_path / "instance" / "leaderboard.json"
    leaderboard_file.parent.mkdir()
    return Settings(
        airports_file=airports_file,
        leaderboard_file=leaderboard_file,
        passengers_file=PROJECT_ROOT / "data" / "passengers.json",
        weather_url="https://api.open-meteo.com/v1/forecast",
        weather_timeout=5,
        weather_cache_seconds=600,
    )


@pytest.fixture
def db(settings):
    return Database(settings)


@pytest.fixture
def weather():
    return FakeWeather()


@pytest.fixture
def client(settings, weather):
    app = create_app(settings, weather=weather)
    app.testing = True
    return app.test_client()
