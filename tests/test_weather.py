import pytest

from backend import create_app
from backend.weather import WeatherClient


class FakeResponse:
    def __init__(self, payload):
        self._payload = payload

    def raise_for_status(self):
        pass

    def json(self):
        return self._payload


class FakeSession:
    def __init__(self, payload):
        self.payload = payload
        self.requests = []

    def get(self, url, params, timeout):
        self.requests.append(params)
        return FakeResponse(self.payload)


def location(temp, is_day=1):
    return {
        "current": {"temperature_2m": temp, "weather_code": 61, "is_day": is_day, "wind_speed_10m": 12.0},
        "daily": {"sunrise": ["2026-01-01T08:00"], "sunset": ["2026-01-01T16:00"]},
    }


def test_many_points_in_one_request_in_order():
    session = FakeSession([location(1.0), location(2.0, is_day=0)])
    client = WeatherClient("https://example.test", 1, 60, session=session)
    result = client.for_points([(60.1, 24.9), (51.5, -0.1)])
    assert [w["temperature"] for w in result] == [1.0, 2.0]
    assert result[1]["is_day"] is False
    assert len(session.requests) == 1
    assert session.requests[0]["latitude"] == "60.1,51.5"


def test_cached_points_are_not_fetched_again():
    session = FakeSession(location(3.0))
    client = WeatherClient("https://example.test", 1, 60, session=session)
    client.for_points([(60.1, 24.9)])
    client.for_points([(60.1, 24.9)])
    assert len(session.requests) == 1


def test_failure_gives_empty_weather():
    class Broken:
        def get(self, *a, **k):
            import requests

            raise requests.ConnectionError("offline")

    client = WeatherClient("https://example.test", 1, 60, session=Broken())
    assert client.for_points([(1.0, 2.0), (3.0, 4.0)]) == [{}, {}]


@pytest.mark.parametrize(
    "payload",
    [[location(1.0)], [location(1.0)] * 3, [location(1.0), None], [location(1.0), 42]],
)
def test_airports_still_return_when_upstream_weather_is_invalid(settings, db, payload):
    weather = WeatherClient("https://example.test", 1, 60, session=FakeSession(payload))
    client = create_app(settings, db=db, weather=weather).test_client()
    res = client.get("/api/airport/random?total=2")
    assert res.status_code == 200
    assert [airport["weather"] for airport in res.get_json()] == [{}, {}]
