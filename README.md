# The Trail

![Version](https://img.shields.io/badge/version-0.3.0-FF8C00?style=for-the-badge)
![Python](https://img.shields.io/badge/python-backend-27496D?style=for-the-badge&logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-frontend-F7DF1E?style=for-the-badge&logo=javascript&logoColor=white)
![Phaser](https://img.shields.io/badge/phaser-game_engine-1B75BB?style=for-the-badge&logo=phaser&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-388E3C?style=for-the-badge)


*The Trail* is an investigative puzzle game project featuring a structured web interface and support for future interactive gameplay.

## Overview

- Website pages: Home, Leaderboard, About, Game
- Flask backend serving dynamic content and API endpoints
- Modular Phaser-based game scenes.

## Development Notes

- Modular front-end and backend architecture for future features and gameplay expansion

## Development Checklist

### Completed
- [x] **Backend**
  - [x] Flask backend setup
  - [x] `/api/leaderboard` endpoint
  - [x] `/game` endpoint in `app.py`
  - [x] Airport API module (`backend/airport`)
  - [x] Passenger API module (`backend/passenger`)
  - [x] Leaderboard, Airport, and Passenger service layers implemented
  - [x] Database utility modules (`database_manager.py`, `json_storage.py`)
  - [x] Centralized configuration system (`config.py`)
- [x] **Integrate Airport Database & API handling**
  - [x] Set up airport database
  - [x] Implement API endpoints for airport data
  - [x] Integrate database queries into game logic
  - [x] Test airport data retrieval and display
- [x] **Website Pages**
  - [x] `index.html`
  - [x] `about.html`
  - [x] `leaderboard.html`
  - [x] `game.html` (main gameplay page)
  - [x] `docs.html` (API documentation)
- [x] **Leaderboard Functionality**
  - [x] Sorting by score, time, cases solved
  - [x] Filtering by difficulty levels
- [x] **Phaser Game Integration**
  - [x] Centralized loading system (`BootLoader.js`)
  - [x] Centralized configuration (`GameConfig.js`)
  - [x] Common helper functions (`GameUtils.js`)
- [x] **Scenes Implemented**
  - [x] `MenuScene.js` (main menu)
  - [x] `IntroScene.js` (initial transition into the game)
  - [x] `SelectMissionScene.js` (mission map replacement for MapScene)
- [x] **Options / Settings**
  - [x] Audio sliders for music and SFX implemented
- [x] **Game Assets**
  - [x] Theme song playback
  - [x] Background image integration
- [x] **UI / CSS**
  - [x] Basic styling and layout for containers
  - [x] Consistent visual design across implemented pages

### To Do
- [ ] **Implement full gameplay logic in `GameScene.js`**
  - [ ] Player movement and controls
  - [ ] Game rules and objectives
  - [ ] Scoring system and progress tracking
  - [ ] Audio and visual feedback for actions
- [ ] **Complete level selection in `SelectMissionScene.js`**
  - [x] Display available levels
  - [ ] Highlight unlocked/locked levels
  - [ ] Transition to selected level
- [ ] **Complete `OptionsScene.js` functionality**
  - [ ] Controls configuration
  - [ ] Gameplay settings
  - [ ] UI polish and responsiveness
- [ ] **Implement `ShopScene.js` and inventory mechanics**
  - [ ] Display items for purchase
  - [ ] Handle currency and inventory updates
  - [ ] Purchase feedback (animations/sounds)
- [ ] **Implement `SupportScene.js` content**
  - [ ] Help / FAQ section
  - [ ] Contact links or feedback mechanism
- [ ] **Implement puzzles `Puzzle1.js` - `Puzzle6.js`**
  - [ ] Individual puzzle logic
  - [ ] Integrate puzzles into gameplay flow
  - [ ] Puzzle-specific UI and feedback
- [ ] **Further optimize UI/UX across all scenes**
  - [ ] Consistent visual design
  - [ ] Responsive layouts for multiple resolutions
  - [ ] Smooth animations and transitions
- [ ] **Test game flow, audio, and interactions**
  - [ ] Functional testing of all scenes
  - [ ] Audio volume and playback checks
  - [ ] Interaction testing (buttons, sliders, puzzles)
- [ ] **Deploy and document final release**
  - [ ] Final version release notes
  - [ ] Hosting and deployment setup
  - [ ] Update README and changelog

## Usage

1. **Update Environment Variables**
   - Copy `.env.example` to `.env` and set your database credentials there.
2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```
3. **Run the Flask server**
   ```bash
   python app.py
   ```
4. **Access the project**
   - Open your browser and go to `http://localhost:5000/` to view the website.
5. **API Access**
   - API documentation: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)

## License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.
