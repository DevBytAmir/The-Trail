import pytest


def test_random_passengers(client):
    res = client.get("/api/passenger/random?total=7")
    people = res.get_json()
    assert res.status_code == 200
    assert len(people) == 7
    assert len({p["fingerprint"] for p in people}) == 7


def test_random_passengers_rejects_bad_totals(client):
    assert client.get("/api/passenger/random?total=-1").status_code == 400
    assert client.get("/api/passenger/random?total=500").status_code == 400


def test_search_and_fingerprint(client):
    passengers = client.application.extensions["trail.passengers"]
    passengers.all = [{**passengers.all[0], "last_name": "De+La & Cruz"}]
    first = client.get("/api/passenger/?limit=1").get_json()[0]
    found = client.get("/api/passenger/search", query_string={"query": first["last_name"]}).get_json()
    assert first in found
    assert client.get(f"/api/passenger/fingerprint/{first['fingerprint'].upper()}").get_json() == first
    assert client.get("/api/passenger/fingerprint/nope").status_code == 404
    assert client.get("/api/passenger/search").status_code == 400


@pytest.mark.parametrize("value", ["abc", "", "1.5", "-1", "0"])
def test_passenger_list_rejects_invalid_limit(client, value):
    res = client.get("/api/passenger/", query_string={"limit": value})
    assert res.status_code == 400
    assert "whole number" in res.get_json()["error"]


def test_random_passengers_rejects_malformed_total(client):
    res = client.get("/api/passenger/random?total=abc")
    assert res.status_code == 400
    assert res.get_json() == {"error": "total must be a whole number from 1 to 50."}
