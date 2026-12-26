<div align="center">

# The Trail

### A detective game in the browser where you pick an airport on a world map, solve the puzzles in its terminal and accuse the right passenger.

Pick a real airport on a world map, walk around its terminal, solve the puzzles that hold the clues,
and accuse the right passenger before the clock runs out. It runs in the browser, with a small Flask server
behind it.

[![CI](https://img.shields.io/github/actions/workflow/status/DevBytAmir/The-Trail/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=0a0f1c&color=ffb74d)](https://github.com/DevBytAmir/The-Trail/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/DevBytAmir/The-Trail?style=for-the-badge&label=Version&labelColor=0a0f1c&color=ffb74d)](https://github.com/DevBytAmir/The-Trail/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-8792a8?style=for-the-badge&labelColor=0a0f1c)](LICENSE)
<br/>
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8792a8?style=for-the-badge&labelColor=0a0f1c)](static/vendor)
[![Python](https://img.shields.io/badge/Python-3.12%2B-3776ab?style=for-the-badge&labelColor=0a0f1c&logo=python&logoColor=white)](pyproject.toml)
[![Flask](https://img.shields.io/badge/Flask-3.1-8792a8?style=for-the-badge&labelColor=0a0f1c&logo=flask&logoColor=white)](requirements.txt)
[![SQLite](https://img.shields.io/badge/SQLite-in%20memory-003b57?style=for-the-badge&labelColor=0a0f1c&logo=sqlite&logoColor=white)](#the-data)

<img src="media/tour.webp" width="880" alt="One case at an airport in France: the mission map and briefing, the terminal at night, the passenger records puzzle, the case notes, the accusation and the CASE SOLVED screen with the score">

<sub>One Easy case from start to finish, sped up.</sub>

</div>

---

## Table of Contents

1. [What it does](#what-it-does)
2. [Screenshots](#screenshots)
3. [How a case works](#how-a-case-works)
4. [Quick start](#quick-start)
5. [Configuration](#configuration)
6. [The data](#the-data)
7. [API](#api)
8. [Project structure](#project-structure)
9. [Testing](#testing)
10. [Releases](#releases)
11. [Credits and licensing](#credits-and-licensing)

## What it does

- **Real airports.** Every case happens at a real airport that you pick on a world map, and the briefing shows
  that airport's weather right now, from Open-Meteo.
- **Six clues.** The CCTV tapes, a torn boarding pass, the fuse box, the passenger records, the knife and the
  fingerprint scanner each hold a puzzle. Each solved puzzle adds a clue to your case notes.
- **One accusation.** The changed passenger records and the prints on the knife point to one person. The name
  screen opens once you have both, and accusing the wrong passenger loses the case.
- **Against the clock.** Each difficulty has a time limit, and the clock keeps running while a puzzle is open.
- **Four difficulties.** Easy, Medium, Hard and Expert. Each opens once you solve a case on the one before it, and
  brings more passengers and less time.
- **Leaderboard.** A solved case is scored, and your best run is saved to the leaderboard with your name.
- **New every time.** The passengers, the clues and the culprit are drawn fresh for every case.

## Screenshots

<table>
  <tr>
    <td colspan="2">
      <img src="media/screens/terminal.webp" width="880" alt="The terminal at night with rain on the windows: the detective in the middle, the knife on the floor, passengers and a police officer nearby, and the case timer and evidence count in the corner"><br>
      <sub>The terminal, with the case clock, the evidence count and what to do next.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="media/screens/mission-map.webp" width="430" alt="A dark world map with airport pins and the mission briefing for one airport, with its country, difficulty and current weather"><br>
      <sub>Choosing a case: each pin is a real airport, with its weather now.</sub>
    </td>
    <td width="50%">
      <img src="media/screens/passenger-records.webp" width="430" alt="The passenger records puzzle: boarding passes compared with the database records, with the changed records flagged"><br>
      <sub>The passenger records: find the entries that were changed.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="media/screens/case-notes.webp" width="430" alt="The case notes over the terminal, listing the clues found so far"><br>
      <sub>Case notes, open with Tab.</sub>
    </td>
    <td width="50%">
      <img src="media/screens/accusation.webp" width="430" alt="The accusation screen: a passenger dragged into the accused slot next to the case notes"><br>
      <sub>The accusation: drag the suspect into the slot.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="media/screens/case-solved.webp" width="430" alt="The CASE SOLVED screen with the score broken down and the name saved to the leaderboard"><br>
      <sub>The result, with the score and the leaderboard save.</sub>
    </td>
    <td width="50%">
      <img src="media/screens/website.webp" width="430" alt="The game's home page: a headline, a gameplay picture and the Play button, above a list of what you do in a case"><br>
      <sub>The website around the game.</sub>
    </td>
  </tr>
</table>

## How a case works

1. **Pick an airport.** Easy cases are open from the start. Medium, Hard and Expert open one by one as you solve a
   case on the difficulty before.
2. **Search the terminal.** Walk with WASD or the arrow keys and press E next to a marked object. Each object is a
   puzzle: put the CCTV clips in order, rebuild the torn boarding pass, restore the power at the fuse box, find the
   changed passenger records, dust the knife for prints and match them on the fingerprint scanner.
3. **Read your notes.** Tab shows every clue found so far. The changed records and the prints on the knife overlap
   on exactly one passenger.
4. **Accuse.** The name screen opens once the records and the fingerprint matches are found. Drag the suspect into
   the slot and press ACCUSE.

| Difficulty | Time | Passengers | Base score |
| --- | --- | --- | --- |
| Easy | 15:00 | 12 | 1000 |
| Medium | 12:00 | 15 | 1500 |
| Hard | 9:00 | 17 | 2200 |
| Expert | 6:00 | 20 | 3000 |

A solved case scores the difficulty's base score, plus 150 for each clue found, plus 1 for each second left on the
clock. A wrong accusation, or running out of time, scores nothing. Esc closes a puzzle, and pressing Esc twice in the
terminal leaves the case. Keys, volumes and your name can be changed in Settings, and are kept in the browser.

The game is played with a keyboard and mouse, so on a phone or tablet the game page says so and links to the
leaderboard instead.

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

Then open <http://127.0.0.1:5000> and press Play. The mission briefing needs internet access for the live weather;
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
- **World map:** `static/assets/images/maps/world_map.png` is drawn from
  [Natural Earth](https://www.naturalearthdata.com/) country outlines by `tools/draw_map.py`, in the same Mercator
  projection the game uses to place the pins. To draw it again:

  ```sh
  pip install pillow
  curl -LO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
  python tools/draw_map.py ne_50m_admin_0_countries.geojson static/assets/images/maps/world_map.png
  ```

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

## Project structure

```
app.py                  Development server entry point
backend/                Flask app: pages, airport, passenger and leaderboard APIs, weather
data/                   Airport list and passengers
static/js/game/         The game: config, boot loader, case file, session, scenes and puzzles
static/js/site/         Leaderboard page script
static/css/, fonts/     Website styles and the self-hosted Barlow fonts
static/assets/          Sprites, backgrounds, puzzle images, music and sound
templates/              Website pages and the full-window game page
tests/                  Server tests (pytest) and game logic tests (node:test)
tools/draw_map.py       Draws the world map from Natural Earth data
```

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

## Releases

Every version is tagged and listed in [CHANGELOG.md](CHANGELOG.md), and published on the
[releases page](https://github.com/DevBytAmir/The-Trail/releases).

## Credits and licensing

The Trail is released under the [MIT License](LICENSE).

- [Phaser 3](https://phaser.io/), MIT License, included in `static/vendor`.
- Airport list from [OurAirports](https://ourairports.com/), public domain.
- Live weather from [Open-Meteo](https://open-meteo.com/), CC BY 4.0.
- Country outlines from [Natural Earth](https://www.naturalearthdata.com/), public domain.
- [Barlow](https://github.com/jpt/barlow) and Barlow Condensed fonts by The Barlow Project Authors, SIL Open Font
  License 1.1, included in `static/fonts`.
</content>
</invoke>
