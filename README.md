# The Trail

![Version](https://img.shields.io/badge/version-0.4.0-FF8C00?style=for-the-badge)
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
  - [x] Implement API endpoints
  - [x] Integrate DB queries into game logic
  - [x] Test retrieval + display
- [x] **Website Pages**
  - [x] index, about, leaderboard, game, api
- [x] **Leaderboard Functionality**
  - [x] Sorting
  - [x] Filters
  - [x] UI updates
- [x] **Phaser Game Integration**
  - [x] BootLoader.js
  - [x] GameConfig.js
  - [x] GameUtils.js
  - [x] SessionManager.js
- [x] **Scenes Implemented**
  - [x] LoadingScene
  - [x] MenuScene
  - [x] IntroScene
  - [x] SelectMissionScene
  - [x] GameScene.js
- [x] **Puzzles**
  - [x] Puzzle1–Puzzle7 core logic improved
  - [x] Integrated into mission flow
  - [x] PuzzleUtils.js added
  - [x] Proper return-to-game flow
- [x] **Options / Settings**
  - [x] Control settings added
  - [x] Account settings added
  - [x] Audio sliders
- [x] **Game Assets**
  - [x] Backgrounds
  - [x] Theme music
  - [x] New Detective sprite
  - [x] New NPC sprites
- [x] **UI / CSS**
  - [x] Containers styled
  - [x] Consistent UI

### To Do
- [ ] **GameScene.js Final Polish**
  - [x] NPCs + icons integrated
  - [ ] Scoring / mission progress
  - [ ] Audio/visual feedback cleanup
- [ ] **SelectMissionScene Enhancements**
  - [ ] Locked/unlocked indicators
  - [x] Mission transition
- [ ] **OptionsScene.js**
  - [ ] Control rebinding
  - [ ] Gameplay settings
  - [ ] UI polish
- [ ] **ShopScene.js**
  - [ ] Item UI
  - [ ] Currency & inventory
  - [ ] Purchase animations/SFX
- [ ] **SupportScene.js**
  - [ ] Credits
  - [ ] FAQ
  - [ ] Contact links
- [ ] **Finalize Puzzle Logic (1–7)**
  - [ ] Add final UI
- [ ] **UI/UX Optimization**
  - [ ] Animation polish
  - [ ] Responsive scaling
  - [ ] Feedback improvements
- [ ] **Testing**
  - [ ] Game flow
  - [ ] Puzzle validation
  - [ ] Audio balancing
  - [ ] Interaction testing
- [ ] **Deployment**
  - [ ] Release notes
  - [ ] Hosting setup
  - [ ] README + changelog sync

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
