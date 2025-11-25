/**
 * @module GameConfig
 * @summary Global game configuration and runtime state definitions.
 * @description
 * Defines all static configuration for the game, including:
 *  - Environment flags
 *  - Script loading order
 *  - Scene identifiers
 *  - Engine and renderer configuration (canvas size, scaling, physics)
 *  - Color palette definitions
 *  - Asset keys and file paths
 */

/**
 * Central configuration object for the game.
 * @namespace GameConfig
 */
const GameConfig = {
    /**
     * Environment-specific flags.
     * @type {{ IS_PRODUCTION: boolean }}
     */
    ENVIRONMENT: {
        /** Indicates whether the game is running in production mode. */
        IS_PRODUCTION: false,
    },

    /**
     * Ordered array of script paths to load before game initialization.
     * @type {string[]}
     */
    LOAD_SCRIPTS: [
        'js/game/GameUtils.js',
        'js/game/scenes/IntroScene.js',
        'js/game/scenes/MenuScene.js',
        'js/game/scenes/OptionsScene.js',
        'js/game/scenes/GameScene.js',
        'js/game/scenes/ShopScene.js',
        'js/game/scenes/MapScene.js',
        'js/game/scenes/SelectLevelScene.js',
        'js/game/scenes/SupportScene.js',
        'js/game/scenes/puzzles/Puzzle1.js',
        'js/game/scenes/puzzles/Puzzle2.js',
        'js/game/scenes/puzzles/Puzzle3.js',
        'js/game/scenes/puzzles/Puzzle4.js',
        'js/game/scenes/puzzles/Puzzle5.js',
        'js/game/scenes/puzzles/Puzzle6.js',
    ],

    /**
     * Scene identifiers for registering and switching between scenes.
     * @type {Object<string,string>}
     */
    SCENES: {
        INTRO: 'IntroScene',
        MENU: 'MenuScene',
        OPTIONS: 'OptionsScene',
        GAME: 'GameScene',
        SHOP: 'ShopScene',
        LEVEL_SELECT: 'LevelSelectScene',
        SUPPORT: 'SupportScene',
        MAP: 'MapScene',
        PUZZLES: {
            P1: 'Puzzle1',
            P2: 'Puzzle2',
            P3: 'Puzzle3',
            P4: 'Puzzle4',
            P5: 'Puzzle5',
            P6: 'Puzzle6'
        },
        START_SCENE: (() => {
            try {
                const path = window?.location?.pathname ?? '';
                return path.includes('/game') ? 'MenuScene' : 'IntroScene';
            } catch {
                console.warn('[GameConfig] Failed to determine START_SCENE, defaulting to IntroScene', err);
                return 'IntroScene';
            }
        })()
    },

    /**
     * Asset keys and file paths for audio, fonts, and other resources.
     * @type {Object}
     */
    ASSETS: {
        AUDIO: {
            MAIN_THEME: { key: 'music_main_theme', file: '/static/assets/audio/music/theme.ogg' }
        },
        IMAGES: {
            MAIN_BACKGROUND: { key: 'bg_main', file: '/static/assets/images/backgrounds/main.png' }
        },
        FONT: {
            PRIMARY: 'Arial, Verdana, sans-serif'
        }
    },

    /**
     * Engine configuration for rendering and physics.
     * @type {Object}
     */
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

    /**
     * UI scaling ratios relative to canvas height.
     * @type {Object}
     */
    SIZES: {
        TITLE_RATIO: 0.12,      // 12% of screen height
        SUBTITLE_RATIO: 0.05,   // 5% of screen height
        BUTTON_FONT_RATIO: 0.04 // 4% of screen height
    },

    /**
     * Centralized color palette for UI and scene styling.
     * @type {Object}
     */
    PALETTE: {
        BACKGROUND: {
            DEFAULT: 0x0c0c10,
            CONTAINER: 0x171720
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
            MUTED: '#e5e5e5ff'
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
        FONT: 'Arial, Verdana, sans-serif'
    },

    /**
     * Styles applied to logger console messages.
     * @type {Object<string,string>}
     */
    LOG_STYLE: {
        DEBUG: 'color: #7f8c8d; font-weight: bold;',
        INFO: 'color: #3498db; font-weight: bold;',
        WARN: 'color: #f39c12; font-weight: bold;',
        ERROR: 'color: #e74c3c; font-weight: bold;',
        DEFAULT: 'color: inherit; font-weight: normal;'
    },

};

/**
 * @namespace GameState
 * @summary Mutable runtime data for the current game session.
 * @description
 * Stores dynamic values that change during gameplay. These are session-specific
 * and should not be treated as static configuration.
 *
 * @property {number} musicVolume Global music volume (0.0–1.0)
 * @property {number} sfxVolume Global SFX volume (0.0–1.0)
 * @property {number} currentScore Score accumulated during the session
 * @property {Array<any>} playerInventory Items acquired by the player
 * @property {boolean} isMusicPlaying Whether background music is currently active
 */
let GameState = {
    musicVolume: 0.5,
    sfxVolume: 0.8,
    currentScore: 0,
    playerInventory: [],
    isMusicPlaying: false,
};
