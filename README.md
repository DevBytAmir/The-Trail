<div align="center">

# The Trail

### A detective game in the browser where you pick an airport on a world map, solve the puzzles in its terminal and accuse the right passenger.

Pick a real airport on a world map, walk around its terminal and solve the puzzles that hold the clues.
It runs in the browser, with a small Flask server behind it.

[![CI](https://img.shields.io/github/actions/workflow/status/DevBytAmir/The-Trail/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0a0f1c&color=ffb74d)](https://github.com/DevBytAmir/The-Trail/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/DevBytAmir/The-Trail?style=for-the-badge&label=Version&labelColor=0a0f1c&color=ffb74d)](https://github.com/DevBytAmir/The-Trail/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-8792a8?style=for-the-badge&labelColor=0a0f1c)](LICENSE)
<br/>
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8792a8?style=for-the-badge&labelColor=0a0f1c)](static/vendor)
[![Python](https://img.shields.io/badge/Python-3.12%2B-3776ab?style=for-the-badge&labelColor=0a0f1c&logo=python&logoColor=white)](pyproject.toml)
[![Flask](https://img.shields.io/badge/Flask-3.1-8792a8?style=for-the-badge&labelColor=0a0f1c&logo=flask&logoColor=white)](requirements.txt)
[![SQLite](https://img.shields.io/badge/SQLite-in%20memory-003b57?style=for-the-badge&labelColor=0a0f1c&logo=sqlite&logoColor=white)](#the-data)

</div>

---

## Table of Contents

1. [What it does](#what-it-does)
2. [Quick start](#quick-start)
3. [Configuration](#configuration)
4. [The data](#the-data)
5. [API](#api)
6. [Testing](#testing)
7. [Credits and licensing](#credits-and-licensing)

## What it does

- **Real airports.** Every case happens at a real airport that you pick on a world map, and the briefing shows
  that airport's weather right now, from Open-Meteo.

## Quick start

You need Python 3.12 or newer. There is no database server to set up.

```sh
git clone https://github.com/DevBytAmir/The-Trail.git
cd The-Trail
python -m venv .venv
source .venv/bin/activate        # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Then open <http://127.0.0.1:5000>. The mission briefing needs internet access for the live weather;
without it, cases still start and the weather is left out.

## Configuration

Everything works with the defaults. To change one, copy `.env.example` to `.env` and set it there.

| Setting | Default | What it does |
| --- | --- | --- |
| `AIRPORTS_FILE` | `data/airports.csv` | The airport list the server loads at start. |
| `LEADERBOARD_FILE` | `instance/leaderboard.json` | Where saved scores are kept. Created on the first save. |
| `WEATHER_URL` | `https://api.open-meteo.com/v1/forecast` | The Open-Meteo forecast endpoint. |
| `WEATHER_TIMEOUT` | `5` | Seconds to wait for the weather before leaving it out. |
| `WEATHER_CACHE_SECONDS` | `600` | How long one airport's weather is reused. |

## The data

- **Airports:** `data/airports.csv` holds 43,478 airports from [OurAirports](https://ourairports.com/), with name,
  size, IATA code, position, country and continent. The server loads it into an in-memory SQLite database when it
  starts. Cases are drawn from the large and medium airports that have an IATA code.
- **Passengers:** `data/passengers.json` is the cast of invented passengers, each with an age and a fingerprint.

## API

The game talks to the server through a small JSON API. The full reference, with every parameter, example and error,
is on the game's API page at `/api/docs`.

| Endpoint | What it returns |
| --- | --- |
| `GET /api/airport/` | Airports sorted by name, without weather. |
| `GET /api/airport/iata/<code>` | One airport by IATA code, with its weather. |
| `GET /api/airport/name/<name>` | One airport by name, with its weather. |
| `GET /api/airport/random` | Random case airports with their weather, by total or per continent. |
| `GET /api/passenger/` | The passenger list. |
| `GET /api/passenger/random` | Random passengers for a case. |
| `GET /api/passenger/search` | Passengers by name. |
| `GET /api/passenger/fingerprint/<hash>` | One passenger by fingerprint. |
| `GET /api/leaderboard/` | Every player's best run. |
| `POST /api/leaderboard/` | Save a run. Each player keeps only their best one. |

## Testing

```sh
pip install -r requirements-dev.txt
ruff check . && ruff format --check .
pytest -q
node --test "tests/js/*.test.js"
```

The server tests run against a small airport CSV and never touch the network. The game tests cover the case file:
the clock, the clues, scoring, achievements and which difficulties are open. CI runs all of them on every push and
pull request.

## Credits and licensing

The Trail is released under the [MIT License](LICENSE).

- [Phaser 3](https://phaser.io/), MIT License, included in `static/vendor`.
- Airport list from [OurAirports](https://ourairports.com/), public domain.
- Live weather from [Open-Meteo](https://open-meteo.com/), CC BY 4.0.
</content>
</invoke>
