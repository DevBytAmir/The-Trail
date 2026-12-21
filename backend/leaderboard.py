"""Leaderboard of finished cases, kept in a JSON file. A player keeps only their best run."""

import json
import os
import re
import tempfile
import threading
from datetime import date
from pathlib import Path

from flask import Blueprint, current_app, jsonify, request

leaderboard_api = Blueprint("leaderboard_api", __name__, url_prefix="/api/leaderboard")

DIFFICULTIES = ("Easy", "Medium", "Hard", "Expert")
NAME_PATTERN = re.compile(r"^[\w .'-]{1,20}$")
TIME_PATTERN = re.compile(r"^\d{1,3}:[0-5]\d$")
MAX_SCORE = 100_000
MAX_ACHIEVEMENTS = 10


class LeaderboardUnavailable(RuntimeError):
    pass


class Leaderboard:
    def __init__(self, path: Path):
        self._path = path
        self._lock = threading.Lock()

    def entries(self) -> list[dict]:
        with self._lock:
            return self._load()

    def submit(self, entry: dict) -> tuple[dict, bool]:
        """Store a run. Returns the stored entry and whether it became the player's best."""
        with self._lock:
            data = self._load()
            key = entry["name"].casefold()
            current = next((e for e in data if e["name"].casefold() == key), None)
            if current and _ranks_before(current, entry):
                return current, False
            data = [e for e in data if e["name"].casefold() != key] + [entry]
            self._save(data)
            return entry, True

    def _load(self) -> list[dict]:
        try:
            with open(self._path, encoding="utf-8") as f:
                data = json.load(f)
        except FileNotFoundError:
            return []
        except (OSError, ValueError) as err:
            raise LeaderboardUnavailable from err
        if not isinstance(data, list) or not all(_is_stored_entry(entry) for entry in data):
            raise LeaderboardUnavailable
        return data

    def _save(self, data: list[dict]) -> None:
        self._path.parent.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=self._path.parent, suffix=".json")
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
                os.fchmod(f.fileno(), 0o644)
            os.replace(tmp, self._path)
        finally:
            Path(tmp).unlink(missing_ok=True)


def _is_stored_entry(entry: object) -> bool:
    return (
        isinstance(entry, dict)
        and all(isinstance(entry.get(key), str) for key in ("name", "time", "difficulty", "date"))
        and TIME_PATTERN.fullmatch(entry["time"]) is not None
        and type(entry.get("score")) is int
        and type(entry.get("casesSolved")) is int
        and isinstance(entry.get("achievements"), list)
        and all(isinstance(a, str) for a in entry["achievements"])
    )


def _seconds(time_text: str) -> int:
    minutes, seconds = time_text.split(":")
    return int(minutes) * 60 + int(seconds)


def _ranks_before(a: dict, b: dict) -> bool:
    """True when run a ranks at or above run b: higher score, then faster time."""
    return (a["score"], -_seconds(a["time"])) >= (b["score"], -_seconds(b["time"]))


def validate(body: object) -> tuple[dict | None, str | None]:
    if not isinstance(body, dict):
        return None, "send a JSON object"
    name = body.get("name")
    if not isinstance(name, str) or not NAME_PATTERN.fullmatch(name.strip()):
        return None, "name must be 1 to 20 letters, numbers, spaces or . ' - _"
    score = body.get("score")
    if not isinstance(score, int) or isinstance(score, bool) or not 0 <= score <= MAX_SCORE:
        return None, f"score must be a whole number from 0 to {MAX_SCORE}"
    time_text = body.get("time")
    if not isinstance(time_text, str) or not TIME_PATTERN.fullmatch(time_text):
        return None, "time must look like m:ss"
    difficulty = body.get("difficulty")
    if difficulty not in DIFFICULTIES:
        return None, f"difficulty must be one of {', '.join(DIFFICULTIES)}"
    cases = body.get("casesSolved", 1)
    if not isinstance(cases, int) or isinstance(cases, bool) or not 0 <= cases <= 1000:
        return None, "casesSolved must be a whole number"
    achievements = body.get("achievements", [])
    if (
        not isinstance(achievements, list)
        or len(achievements) > MAX_ACHIEVEMENTS
        or not all(isinstance(a, str) and 0 < len(a.strip()) <= 30 for a in achievements)
    ):
        return None, "achievements must be a short list of short names"
    return {
        "name": name.strip(),
        "score": score,
        "time": time_text,
        "difficulty": difficulty,
        "casesSolved": cases,
        "achievements": [a.strip() for a in achievements],
        "date": date.today().isoformat(),
    }, None


def _board() -> Leaderboard:
    return current_app.extensions["trail.leaderboard"]


@leaderboard_api.get("/")
def get_leaderboard():
    return jsonify({"status": "success", "leaderboard": _board().entries()})


@leaderboard_api.post("/")
def add_entry():
    entry, problem = validate(request.get_json(silent=True))
    if problem:
        return jsonify({"error": problem}), 400
    stored, is_best = _board().submit(entry)
    return jsonify({"status": "success", "entry": stored, "personalBest": is_best}), 201
