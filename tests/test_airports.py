from collections import Counter
from dataclasses import replace

import pytest

from backend import create_app


def test_random_by_total_returns_mission_airports_with_weather(client, weather):
    res = client.get("/api/airport/random?total=3")
    assert res.status_code == 200
    airports = res.get_json()
    assert len(airports) == 3
    assert all(a["weather"]["temperature"] == 5.0 for a in airports)
    assert all(a["category"] in {"large", "medium"} for a in airports)
    assert len(weather.calls) == 1, "weather for all airports comes from one request"


def test_random_excludes_small_airports_and_airports_without_iata_codes(client):
    airports = client.get("/api/airport/random?total=50").get_json()
    assert len(airports) == 9
    assert {a["category"] for a in airports} == {"large", "medium"}
    assert all(a["iata_code"] for a in airports)


def test_random_per_continent_number_groups_and_limits_every_continent(client):
    res = client.get("/api/airport/random?per_continent=2")
    assert res.status_code == 200
    assert Counter(a["continent"] for a in res.get_json()) == {
        "AF": 2,
        "AS": 1,
        "EU": 2,
        "NA": 2,
        "OC": 1,
        "SA": 1,
    }


def test_random_per_continent_list(client):
    res = client.get("/api/airport/random?per_continent=EU=2,NA=1")
    assert [a["continent"] for a in res.get_json()] == ["EU", "EU", "NA"]


def test_random_rejects_bad_input(client):
    assert client.get("/api/airport/random?per_continent=XX=2").status_code == 400
    assert client.get("/api/airport/random?per_continent=999").status_code == 400
    assert client.get("/api/airport/random?total=0").status_code == 400
    assert client.get("/api/airport/random?total=-3").status_code == 400


def test_list_is_limited_and_skips_weather(client, weather):
    res = client.get("/api/airport/?limit=3")
    assert res.status_code == 200
    assert [a["name"] for a in res.get_json()] == ["Airport AF1", "Airport AF2", "Airport AF3"]
    assert len(client.get("/api/airport/").get_json()) == 12
    assert weather.calls == []
    assert client.get("/api/airport/?limit=5000").status_code == 400


def test_lookup_by_iata_and_name(client):
    assert client.get("/api/airport/iata/eu01").get_json()["name"] == "Airport EU1"
    assert client.get("/api/airport/name/Airport NA2").get_json()["iata_code"] == "NA02"
    assert client.get("/api/airport/iata/ZZZ").status_code == 404


@pytest.mark.parametrize(
    ("name", "iata_code"),
    [("airport na2", "NA02"), ("GDAŃSK LECH WAŁĘSA AIRPORT", "GDN")],
)
def test_name_lookup_is_case_insensitive(client, name, iata_code):
    res = client.get(f"/api/airport/name/{name}")
    assert res.status_code == 200
    assert res.get_json()["iata_code"] == iata_code


@pytest.mark.parametrize("contents", [None, b"\xff"], ids=["missing", "invalid-utf8"])
def test_unavailable_airport_csv_is_a_503(settings, tmp_path, weather, contents):
    path = tmp_path / "unavailable.csv"
    if contents is not None:
        path.write_bytes(contents)
    client = create_app(replace(settings, airports_file=path), weather=weather).test_client()
    res = client.get("/api/airport/random?total=2")
    assert res.status_code == 503
    assert res.get_json() == {"error": "The airport list is not available."}


@pytest.mark.parametrize(
    ("path", "parameter", "value", "message"),
    [
        ("/", "limit", "abc", "limit must be a whole number from 1 to 100."),
        ("/", "limit", "", "limit must be a whole number from 1 to 100."),
        ("/random", "total", "1.5", "total must be a whole number from 1 to 50."),
        ("/random", "per_continent", "²", "per_continent must be a number or a list like 'EU=2,NA=1'"),
        ("/random", "per_continent", "EU=²", "per_continent must be a number or a list like 'EU=2,NA=1'"),
        ("/random", "per_continent", "", "per_continent must be a number or a list like 'EU=2,NA=1'"),
    ],
)
def test_airports_rejects_malformed_counts(settings, weather, path, parameter, value, message):
    settings.airports_file.unlink()
    client = create_app(settings, weather=weather).test_client()
    res = client.get(f"/api/airport{path}", query_string={parameter: value})
    assert res.status_code == 400
    assert res.get_json() == {"error": message}
