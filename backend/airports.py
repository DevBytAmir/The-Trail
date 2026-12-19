"""Airports from the airport list, with current weather."""

from flask import Blueprint, current_app, jsonify, request

from backend.query import parse_count

airports_api = Blueprint("airports_api", __name__, url_prefix="/api/airport")

COLUMNS = "name, category, iata_code, latitude, longitude, country, continent"
# Mission airports are real, well-known airports: large or medium, with an IATA code.
MISSION_FILTER = "category IN ('large', 'medium') AND iata_code <> ''"
CONTINENTS = ("AF", "AS", "EU", "NA", "OC", "SA")
MAX_LIST = 100
MAX_RANDOM = 50


def _db():
    return current_app.extensions["trail.db"]


def _with_weather(airports: list[dict]) -> list[dict]:
    weather = current_app.extensions["trail.weather"].for_points(
        [(a["latitude"], a["longitude"]) for a in airports]
    )
    for airport, w in zip(airports, weather, strict=True):
        airport["weather"] = w
    return airports


def _error(message: str, status: int):
    return jsonify({"error": message}), status


@airports_api.get("/")
def list_airports():
    limit = parse_count(request.args.get("limit", "20"), 1, MAX_LIST)
    if limit is None:
        return _error(f"limit must be a whole number from 1 to {MAX_LIST}.", 400)
    rows = _db().query(f"SELECT {COLUMNS} FROM airport ORDER BY name LIMIT ?", (limit,))
    return jsonify(rows)


@airports_api.get("/iata/<string:code>")
def airport_by_iata(code: str):
    rows = _db().query(f"SELECT {COLUMNS} FROM airport WHERE iata_code = ? LIMIT 1", (code.strip().upper(),))
    if not rows:
        return _error(f"No airport with IATA code '{code}'", 404)
    return jsonify(_with_weather(rows)[0])


@airports_api.get("/name/<string:name>")
def airport_by_name(name: str):
    rows = _db().query(
        f"SELECT {COLUMNS} FROM airport WHERE casefold(name) = casefold(?) LIMIT 1", (name.strip(),)
    )
    if not rows:
        return _error(f"No airport named '{name}'", 404)
    return jsonify(_with_weather(rows)[0])


def _parse_per_continent(raw: str) -> dict[str, int] | None:
    count = parse_count(raw, 0)
    if count is not None:
        return dict.fromkeys(CONTINENTS, count)
    counts: dict[str, int] = {}
    for part in raw.split(","):
        continent, _, raw_count = part.partition("=")
        continent = continent.strip().upper()
        count = parse_count(raw_count, 0)
        if continent not in CONTINENTS or count is None:
            return None
        counts[continent] = count
    return counts


@airports_api.get("/random")
def random_airports():
    total = parse_count(request.args.get("total", "5"), 1, MAX_RANDOM)
    if total is None:
        return _error(f"total must be a whole number from 1 to {MAX_RANDOM}.", 400)
    per_continent = request.args.get("per_continent")
    if per_continent is not None:
        counts = _parse_per_continent(per_continent)
        if counts is None:
            return _error("per_continent must be a number or a list like 'EU=2,NA=1'", 400)
        if any(n > MAX_RANDOM for n in counts.values()):
            return _error(f"at most {MAX_RANDOM} airports per continent", 400)
        rows: list[dict] = []
        for continent, count in counts.items():
            if count:
                rows += _db().query(
                    f"SELECT {COLUMNS} FROM airport WHERE {MISSION_FILTER} AND continent = ? "
                    "ORDER BY RANDOM() LIMIT ?",
                    (continent, count),
                )
    else:
        rows = _db().query(
            f"SELECT {COLUMNS} FROM airport WHERE {MISSION_FILTER} ORDER BY RANDOM() LIMIT ?",
            (total,),
        )
    return jsonify(_with_weather(rows))
