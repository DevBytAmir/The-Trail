"""The passenger list the puzzles draw suspects from, read once from data/passengers.json."""

import json
import random
from functools import cached_property
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request

from backend.query import parse_count

passengers_api = Blueprint("passengers_api", __name__, url_prefix="/api/passenger")

MAX_RANDOM = 50


class PassengerList:
    def __init__(self, path: Path):
        self._path = path

    @cached_property
    def all(self) -> list[dict]:
        with open(self._path, encoding="utf-8") as f:
            return json.load(f)

    def search(self, query: str) -> list[dict]:
        q = query.strip().lower()
        return [p for p in self.all if q in f"{p['first_name']} {p['last_name']}".lower()]

    def by_fingerprint(self, fingerprint: str) -> dict | None:
        fp = fingerprint.strip().lower()
        return next((p for p in self.all if p["fingerprint"].lower() == fp), None)

    def sample(self, total: int) -> list[dict]:
        return random.sample(self.all, min(total, len(self.all)))


def _passengers() -> PassengerList:
    return current_app.extensions["trail.passengers"]


@passengers_api.get("/")
def list_passengers():
    raw_limit = request.args.get("limit")
    if raw_limit is None:
        return jsonify(_passengers().all)
    limit = parse_count(raw_limit, 1)
    if limit is None:
        return jsonify({"error": "limit must be a positive whole number."}), 400
    return jsonify(_passengers().all[:limit])


@passengers_api.get("/search")
def search_passengers():
    query = request.args.get("query", "")
    if not query.strip():
        return jsonify({"error": "query is required"}), 400
    return jsonify(_passengers().search(query))


@passengers_api.get("/fingerprint/<string:fingerprint>")
def passenger_by_fingerprint(fingerprint: str):
    person = _passengers().by_fingerprint(fingerprint)
    if person is None:
        return jsonify({"error": f"No passenger with fingerprint '{fingerprint}'"}), 404
    return jsonify(person)


@passengers_api.get("/random")
def random_passengers():
    total = parse_count(request.args.get("total", "5"), 1, MAX_RANDOM)
    if total is None:
        return jsonify({"error": f"total must be a whole number from 1 to {MAX_RANDOM}."}), 400
    return jsonify(_passengers().sample(total))
