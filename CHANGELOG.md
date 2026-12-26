# Changelog

All notable changes to The Trail are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-26

### Added

- `pyproject.toml` with the ruff and pytest settings, and `requirements-dev.txt` for the tools.
- Case file that times each case, records the clues, scores the result and keeps which difficulties are open.
- Tests for the case file with `node:test`.
- CI that runs ruff and pytest on Python 3.12 and 3.13, and checks and tests the game scripts.
- Volumes, key bindings and the detective name are saved in the browser.
- Reset buttons for the settings and for the case progress, each asking for a second press.
- HUD with the case clock, the clues found and what to do next, and case notes on Tab.
- Accusation that opens once the changed records and the prints are found, and a result screen with the score.
- A solved case is saved to the leaderboard with the detective name.
- Esc closes a puzzle, and Esc twice in the terminal leaves the case.
- Medium, Hard and Expert open once a case on the difficulty before is solved, and locked pins are greyed out.
- `tools/draw_map.py`, which draws the world map from Natural Earth outlines.
- Barlow and Barlow Condensed, self-hosted, loaded before the game draws its text.
- A notice on phones and tablets, since the game needs a keyboard.
- README screenshots, a recorded tour of one case, and the project layout.

### Changed

- Text files are stored with LF line endings, and the ignore rules cover editor, cache and test files.
- The server code is formatted and passes ruff.
- The airports load from `data/airports.csv` into an in-memory SQLite database at start, so no MySQL server is needed.
- The server is built by an app factory with settings read from the environment.
- Weather for many airports comes in one request and is cached for ten minutes.
- The passenger API reads `data/passengers.json` once and checks its query counts.
- `POST /api/leaderboard/` checks every field and keeps only the best run for each player.
- The leaderboard is kept in `instance/leaderboard.json`, which is never committed.
- Debug and info logs only show with `?debug` in the address.
- A key that is already bound swaps with the other action, and Esc cancels a rebind or closes Settings.
- The clues of one case point to one passenger.
- Help and credits describe the case, the keys and the accusation, and name the data sources.
- The backgrounds and the fingerprint scanner are WebP files.
- The website has a new dark design, and the home page links to the game instead of running it.
- The About, Leaderboard and API pages are rewritten for the finished game.

### Removed

- The MySQL connection, `data/airport.sql` and the database settings in `.env`.
- The leaderboard endpoints that edited or deleted entries, and the sample players.
- Boilerplate doc comments, step-by-step logging, trailing spaces and two unused images.
- The intro scene on the home page and the light theme.

### Fixed

- Airport names with broken characters, and the weather names on the mission map.
- Bad counts in airport queries return 400 instead of failing.
- The mission map called the API on a fixed local address.
- A second case started with the state, animations and timers of the first.
- Airport pins landed away from their airports, and close airports hid each other.

## [0.5.0] - 2025-12-19

### Added

- Session manager that fetches the airports and passengers for a case from the API and keeps them for the run.
- Loading screen while the mission map fetches its airports.
- Passengers and police in the terminal, a new detective sprite, and an icon over each puzzle station.

### Changed

- The game finds the API on the same host it was served from.
- Default key bindings live in the game state, and the settings tab for the player name is called Account.
- The puzzles share one panel layout through `PuzzleUtils` and read the case from the session.
- Puzzle 7 holds the seat selector on its own.
- The game page opens on the main menu again.

### Removed

- Puzzle 8, a copy of the seat selector.
- The shop screen.

## [0.4.0] - 2025-12-11

### Added

- Airport terminal to walk around, with man and woman detective sprites and stations that open the puzzles.
- Puzzle 1: put the CCTV stills of a passenger in the right order.
- Puzzle 2: put a torn boarding pass back together.
- Puzzle 3: restore power with the fuses and enter the access code.
- Puzzle 4: compare the passengers in the queue with the database records.
- Puzzle 5: lift prints with UV light, powder and tape.
- Puzzle 6: match the lifted prints against the passenger database.
- Puzzles 7 and 8: find the crime scene seat inside the plane.
- Settings tabs for audio, key bindings and the player name.

### Changed

- The game page opens straight into the terminal while the puzzles are built.

## [0.3.0] - 2025-12-03

### Added

- Airport database loaded from `data/airport.sql`, with a MySQL connection set in `.env`.
- `GET /api/airport/random` with airports grouped by continent and the current weather from Open-Meteo.
- `.env.example` with the database settings.
- `GET /api/passenger/random` with passenger records for the cases.
- Mission map with real airports on a world map, their weather, and the difficulty for each mission.
- API documentation page at `/api/docs`, linked from the site menu.

### Changed

- The server is a `backend` package with one blueprint for the pages and one for the leaderboard.
- `GET /api/leaderboard` reads through a JSON store and returns `status` and `leaderboard`.

### Removed

- The level select and map placeholders.

## [0.2.0] - 2025-11-25

### Added

- Full-window game page at `/game` with a boot loader that loads the scenes in order.
- Main menu with the theme music and background, and a settings screen with music and sound volume.
- Intro scene on the home page with a button that opens the game page.
- Help and credits screen, opened from the menu.
- Level select, map and shop screens, reached from the menu, as first drafts.
- Game scene and six puzzle screens as first drafts.

### Changed

- The site scripts live in `static/js/site`, apart from the game.

### Removed

- The placeholder Phaser scene on the home page.

## [0.1.0] - 2025-11-18

### Added

- MIT license and Git ignore rules.
- Flask server with the home page, the site styles and the icon, and a README on how to run it.
- About page with the idea behind the game.
- `GET /api/leaderboard` with sample players, sorted by score.
- Leaderboard page that filters by difficulty and sorts by score, time or cases solved.
- Light and dark theme switch that remembers the choice.
- Phaser 3 on the home page, with a first placeholder scene.

[Unreleased]: https://github.com/DevBytAmir/The-Trail/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/DevBytAmir/The-Trail/compare/v0.5.0...v1.0.0
[0.5.0]: https://github.com/DevBytAmir/The-Trail/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/DevBytAmir/The-Trail/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/DevBytAmir/The-Trail/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/DevBytAmir/The-Trail/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/DevBytAmir/The-Trail/releases/tag/v0.1.0
