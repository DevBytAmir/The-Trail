const GameConfig = {
    ENVIRONMENT: {
        // Debug and info logs only show with ?debug in the address.
        IS_PRODUCTION: !new URLSearchParams(window.location.search).has('debug'),
    },

    LOAD_SCRIPTS: [
        'js/game/GameUtils.js',
        'js/game/SessionManager.js',
        'js/game/CaseFile.js',
        'js/game/scenes/IntroScene.js',
        'js/game/scenes/MenuScene.js',
        'js/game/scenes/OptionsScene.js',
        'js/game/scenes/GameScene.js',
        'js/game/scenes/SupportScene.js',
        'js/game/scenes/SelectMissionScene.js',
        'js/game/scenes/LoadingScene.js',
        'js/game/scenes/HudScene.js',
        'js/game/scenes/MissionEndScene.js',
        'js/game/scenes/puzzles/PuzzleUtils.js',
        'js/game/scenes/puzzles/Puzzle1.js',
        'js/game/scenes/puzzles/Puzzle2.js',
        'js/game/scenes/puzzles/Puzzle3.js',
        'js/game/scenes/puzzles/Puzzle4.js',
        'js/game/scenes/puzzles/Puzzle5.js',
        'js/game/scenes/puzzles/Puzzle6.js',
        'js/game/scenes/puzzles/Puzzle7.js',
    ],

    SCENES: {
        INTRO: 'IntroScene',
        MENU: 'MenuScene',
        OPTIONS: 'OptionsScene',
        GAME: 'GameScene',
        MISSION_SELECT: 'SelectMissionScene',
        SUPPORT: 'SupportScene',
        LOADING: 'LoadingScene',
        HUD: 'HudScene',
        PUZZLES: {
            P1: 'Puzzle1',
            P2: 'Puzzle2',
            P3: 'Puzzle3',
            P4: 'Puzzle4',
            P5: 'Puzzle5',
            P6: 'Puzzle6',
            P7: 'Puzzle7'
        },
        START_SCENE: (() => {
            try {
                const path = window?.location?.pathname ?? '';
                return path.includes('/game') ? 'MenuScene' : 'IntroScene';
                return path.includes('/game') ? 'Puzzle5' : 'IntroScene';
            } catch {
                console.warn('[GameConfig] Failed to determine START_SCENE, defaulting to IntroScene', err);
                return 'IntroScene';
            }
        })(),
        END: 'MissionEndScene',
    },

    ASSETS: {
        AUDIO: {
            MAIN_THEME: { key: 'music_main_theme', file: '/static/assets/audio/music/theme.ogg' }
        },
        IMAGES: {
            MENU_BACKGROUND: { key: 'bg_menu', file: '/static/assets/images/backgrounds/menu.webp' },
            WORLD_MAP: { key: 'world_map', file: 'static/assets/images/maps/world_map.png' },
            GAME_BACKGROUND: { key: 'bg_game', file: '/static/assets/images/backgrounds/game.webp' },
            SPRITES: {
                WOMAN: {
                    WALK: { key: 'woman-walk', file: '/static/assets/images/sprites/detective/woman.png' },
                    IDLE: { key: 'woman-idle', file: '/static/assets/images/sprites/detective/woman-idle.png' }
                },
                MAN: {
                    WALK: { key: 'man-walk', file: '/static/assets/images/sprites/detective/man.png' },
                    IDLE: { key: 'man-idle', file: '/static/assets/images/sprites/detective/man-idle.png' }
                },
                NPC: {
                    NPC_1: {
                        IDLE: { key: 'npc-1-idle', file: '/static/assets/images/sprites/npc/idle/npc-1.png' }
                    },
                    NPC_2: {
                        IDLE: { key: 'npc-2-idle', file: '/static/assets/images/sprites/npc/idle/npc-2.png' }
                    },
                    NPC_3: {
                        IDLE: { key: 'npc-3-idle', file: '/static/assets/images/sprites/npc/idle/npc-3.png' }
                    },
                    NPC_4: {
                        WALK: { key: 'npc-4-walk', file: '/static/assets/images/sprites/npc/walk/npc-4-walking.png' }
                    },
                    NPC_5: {
                        WALK: { key: 'npc-5-walk', file: '/static/assets/images/sprites/npc/walk/npc-5-walking.png' }
                    },
                    NPC_6: {
                        WALK: { key: 'npc-6-walk', file: '/static/assets/images/sprites/npc/walk/npc-6-walking.png' }
                    },
                    NPC_9: {
                        WALK: { key: 'npc-9-walk', file: '/static/assets/images/sprites/npc/walk/npc-9-walk.png' }
                    },
                    NPC_10: {
                        IDLE: { key: 'npc-10-idle', file: '/static/assets/images/sprites/npc/idle/npc-10.png' }
                    },
                    POLICE: {
                        IDLE: { key: 'police-idle', file: '/static/assets/images/sprites/npc/idle/police.png' }
                    }
                }
            }
        },
        FONT: {
            // Signage face for titles and buttons; the body face is PALETTE.FONT. Both are in static/fonts.
            PRIMARY: "'Barlow Condensed', Arial, sans-serif"
        }
    },

    ENGINE: {
        TYPE: 'AUTO',
        WIDTH: window.innerWidth,
        HEIGHT: window.innerHeight,
        PARENT_ID: 'game-container',
        TILE_SIZE: 32,

        SCALE: {
            MODE: 'RESIZE',
            AUTOCENTER: 'CENTER_BOTH',
        },

        PHYSICS: {
            DEFAULT_PHYSICS: 'arcade',
            GRAVITY_Y: 0,
        },
    },

    SIZES: {
        TITLE_RATIO: 0.12,      // 12% of screen height
        SUBTITLE_RATIO: 0.05,   // 5% of screen height
        BUTTON_FONT_RATIO: 0.04 // 4% of screen height
    },

    PALETTE: {
        BACKGROUND: {
            DEFAULT: 0x0c0c10,
            CONTAINER: 0x171720,
            OVERLAY: 0x000000,
            GRID: 0x1a1a25
        },
        ACCENTS: {
            PRIMARY: 0xFFB74D,
            SECONDARY: 0x5DADE2
        },
        STROKE: 0x000000,
        INTERNAL_HIGHLIGHT: 0x333340,
        TEXT: {
            TITLE: '#FFB74D',
            PRIMARY: '#FFFFFF',
            MUTED: '#e5e5e5ff',
            BLACK: '#000000',
            SECONDARY: '#5DADE2'
        },
        BUTTON: {
            TEXT: { DEFAULT: '#FFFFFF', HOVER: '#FFFFFF' },
            SCALE_HOVER: 1.02,
            SCALE_DOWN: 0.98,
            BORDER: {
                WIDTH_DEFAULT: 2,
                WIDTH_HOVER: 6,
                WIDTH_DOWN: 1,
                COLOR_DEFAULT: 0xFFB74D,
                COLOR_HOVER: 0x5DADE2,
                COLOR_DOWN: 0xFFB74D
            },
            FILL: {
                DEFAULT: 0x171720,
                HOVER: 0x2A2A38,
                DOWN: 0xFFB74D,
                ALPHA_DEFAULT: 1,
                ALPHA_DOWN: 0.4
            },
            RADIUS: 10
        },
        LOGIC: {
            SUCCESS: 0x00e600,
            SUCCESS_STR: '#00e600',
            DANGER: 0xff4444,
            DANGER_STR: '#ff4444',
            WARNING: '#FFB74D'
        },
        FONT: "'Barlow', Arial, sans-serif"

    },

    LOG_STYLE: {
        DEBUG: 'color: #7f8c8d; font-weight: bold;',
        INFO: 'color: #3498db; font-weight: bold;',
        WARN: 'color: #f39c12; font-weight: bold;',
        ERROR: 'color: #e74c3c; font-weight: bold;',
        DEFAULT: 'color: inherit; font-weight: normal;'
    },

    MISSIONS: {
        LIST: [
            { name: 'Murder Mystery', type: 'Murder', active: true },
            { name: 'Luggage Mystery', type: 'Luggage', active: true },
            { name: 'Espionage', type: 'Spy', active: false },
            { name: 'Cargo Heist', type: 'Heist', active: false },
            { name: 'Rescue Operation', type: 'Rescue', active: false },
            { name: 'Smuggling Case', type: 'Smuggling', active: false }
        ],

        PIN_COLORS: {
            Murder: 0xff5555,
            Luggage: 0xffd369,
            Spy: 0x6fb1fc,
            Heist: 0x9b59b6,
            Rescue: 0x2ecc71,
            Smuggling: 0xe67e22
        },

        DIFFICULTIES: ['Easy', 'Medium', 'Hard', 'Expert'],

        NUMBER_OF_CONTINENTS: 6,

        getActiveMissions() {
            return this.LIST.filter(mission => mission.active);
        },

        totalAirportsNeeded() {
            const activeMissionCount = this.getActiveMissions().length;
            return activeMissionCount * this.DIFFICULTIES.length;
        },

        airportsPerContinent() {
            return Math.ceil(this.totalAirportsNeeded() / this.NUMBER_OF_CONTINENTS);
        }
    },

    API: {
        // The game is served by the same Flask app as its API, so paths stay relative.
        route(endpoint) {
            return endpoint;
        }
    },

    MAP: {
        // Mercator bounds of world_map.png, drawn by tools/draw_map.py.
        NORTH: 83.0,
        IMAGE_WIDTH: 1536,
        IMAGE_HEIGHT: 1024
    },

    CASE: {
        TIME_LIMIT_SECONDS: { Easy: 15 * 60, Medium: 12 * 60, Hard: 9 * 60, Expert: 6 * 60 },
        BASE_SCORE: { Easy: 1000, Medium: 1500, Hard: 2200, Expert: 3000 },
        EVIDENCE_POINTS: 150,
        POINTS_PER_SECOND_LEFT: 1,
        // A difficulty opens once a case on the one before it is solved.
        UNLOCK_ORDER: ['Easy', 'Medium', 'Hard', 'Expert']
    }
};

const SETTINGS_KEY = 'trail.settings';

const DEFAULT_CONTROLS = {
    up: Phaser.Input.Keyboard.KeyCodes.W,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    left: Phaser.Input.Keyboard.KeyCodes.A,
    right: Phaser.Input.Keyboard.KeyCodes.D,
    interact: Phaser.Input.Keyboard.KeyCodes.E,
    leave: Phaser.Input.Keyboard.KeyCodes.Q
};

let GameState = {
    musicVolume: 0.5,
    sfxVolume: 0.8,
    username: '',
    controls: { ...DEFAULT_CONTROLS },
    isMusicPlaying: false,
};

// Settings the player changed last time: volumes, key bindings and their detective name.
try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    if (typeof saved.musicVolume === 'number') GameState.musicVolume = saved.musicVolume;
    if (typeof saved.sfxVolume === 'number') GameState.sfxVolume = saved.sfxVolume;
    if (typeof saved.username === 'string') GameState.username = saved.username;
    if (saved.controls && typeof saved.controls === 'object') {
        GameState.controls = { ...GameState.controls, ...saved.controls };
    }
} catch {
    localStorage.removeItem(SETTINGS_KEY);
}

function resetSettings() {
    Object.assign(GameState, { musicVolume: 0.5, sfxVolume: 0.8, username: '', controls: { ...DEFAULT_CONTROLS } });
    try {
        localStorage.removeItem(SETTINGS_KEY);
    } catch {
        // Nothing was stored.
    }
}

function saveSettings() {
    const { musicVolume, sfxVolume, username, controls } = GameState;
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({ musicVolume, sfxVolume, username, controls }));
    } catch {
        // Private browsing can refuse storage; the settings then last for this visit only.
    }
}
