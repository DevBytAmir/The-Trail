const GameConfig = {
    ENVIRONMENT: {
        // Debug and info logs only show with ?debug in the address.
        IS_PRODUCTION: !new URLSearchParams(window.location.search).has('debug'),
    },

    LOAD_SCRIPTS: [
        'js/game/GameUtils.js',
        'js/game/SessionManager.js',
        'js/game/scenes/IntroScene.js',
        'js/game/scenes/MenuScene.js',
        'js/game/scenes/OptionsScene.js',
        'js/game/scenes/GameScene.js',
        'js/game/scenes/SupportScene.js',
        'js/game/scenes/SelectMissionScene.js',
        'js/game/scenes/LoadingScene.js',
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
        })()
    },

    ASSETS: {
        AUDIO: {
            MAIN_THEME: { key: 'music_main_theme', file: '/static/assets/audio/music/theme.ogg' }
        },
        IMAGES: {
            MENU_BACKGROUND: { key: 'bg_menu', file: '/static/assets/images/backgrounds/menu.png' },
            WORLD_MAP: { key: 'world_map', file: 'static/assets/images/maps/world_map.png' },
            GAME_BACKGROUND: { key: 'bg_game', file: '/static/assets/images/backgrounds/game.png' },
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
            PRIMARY: 'Arial, Verdana, sans-serif'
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
            DANGER_STR: '#ff4444'
        },
        FONT: 'Arial, Verdana, sans-serif'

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
        BASE_URL: (() => {
            try {
                const { protocol, host } = window.location;
                const url = `${protocol}//${host}`;
                console.log('%c[GameUtils] API Base URL: ' + url, 'color:#3498db;font-weight:bold;');
                return url;
            } catch (err) {
                console.warn('%c[GameUtils] Failed to detect BASE_URL, using fallback', 'color:#f39c12;font-weight:bold;');
                return 'http://localhost:5000';
            }
        })(),

        /** Helper for constructing URLs */
        route(endpoint) {
            return `${this.BASE_URL}${endpoint}`;
        }
    }
};

let GameState = {
    musicVolume: 0.5,
    sfxVolume: 0.8,
    controls: {
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        interact: Phaser.Input.Keyboard.KeyCodes.E,
        leave: Phaser.Input.Keyboard.KeyCodes.Q
    },
    isMusicPlaying: false,
};
