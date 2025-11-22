/**
 * @module BootLoader
 * @class BootLoader
 * @summary Bootstraps Phaser and manages scene loading.
 * @description
 * Dynamically loads scripts from `GameConfig.LOAD_SCRIPTS`,
 * auto-detects Phaser.Scene classes, and initializes the game
 * with a preferred start scene or the first available scene.
 *
 * @requires GameConfig
 * @requires Phaser
 */
class BootLoader {
    /**
     * Base URL prefix for static assets/scripts.
     * @type {string}
     * @private
     */
    static STATIC_ROOT = '/static/';

    /**
     * Tracks loaded scripts.
     * @type {number}
     * @private
     */
    #scriptsLoadedCount = 0;

    /**
     * Holds detected Phaser.Scene classes.
     * @type {Object.<string, typeof Phaser.Scene>}
     * @private
     */
    #sceneMap = {};

    /**
     * Starts the bootloader process by loading the first script.
     * @returns {void}
     */
    start() {
        console.info('%c[ INFO ]%c [BootLoader] Starting dynamic script loading...',
            'color: #3498db; font-weight: bold;', 'color: inherit; font-weight: normal;');
        this.loadNextScript();
    }

    /**
     * Initializes Phaser.Game after scripts and scenes are ready.
     * @private
     * @returns {void}
     */
    initializeGame() {
        const isProd = GameConfig.ENVIRONMENT.IS_PRODUCTION;
        const allSceneClasses = Object.values(this.#sceneMap);
        const allSceneKeys = Object.keys(this.#sceneMap);

        if (!allSceneClasses.length) {
            GameUtils.logger.error('[BootLoader] No Phaser.Scene classes detected! Cannot start game.');
            return;
        }

        const preferredStartKey = GameConfig.SCENES.START_SCENE;
        let startSceneClass = this.#sceneMap[preferredStartKey];
        let startSceneKey = preferredStartKey;

        if (!startSceneClass) {
            startSceneClass = allSceneClasses[0];
            startSceneKey = allSceneKeys[0];
            GameUtils.logger.warn(`[BootLoader] Configured start scene '${preferredStartKey}' not found or invalid. Using first detected scene: ${startSceneKey}.`);
        }

        const remainingScenes = allSceneClasses.filter(s => s !== startSceneClass);
        const sceneList = [startSceneClass, ...remainingScenes];

        GameUtils.logger.info(`[BootLoader] Initializing Phaser with start scene: ${startSceneKey}`);

        try {
            const gameConfig = {
                type: Phaser[GameConfig.ENGINE.TYPE] || Phaser.AUTO,
                width: (typeof window !== 'undefined' ? window.innerWidth : 800),
                height: (typeof window !== 'undefined' ? window.innerHeight : 600),
                parent: GameConfig.ENGINE.PARENT_ID,
                scene: sceneList,
                backgroundColor: GameConfig.PALETTE.BACKGROUND.DEFAULT,
                scale: {
                    mode: Phaser.Scale[GameConfig.ENGINE.SCALE.MODE] || Phaser.Scale.RESIZE,
                    autoCenter: Phaser.Scale[GameConfig.ENGINE.SCALE.AUTOCENTER] || Phaser.Scale.CENTER_BOTH,
                },
                physics: {
                    default: GameConfig.ENGINE.PHYSICS.DEFAULT_PHYSICS || 'arcade',
                    arcade: {
                        gravity: { y: GameConfig.ENGINE.PHYSICS.GRAVITY_Y ?? 0 },
                        debug: !isProd
                    }
                }
            };

            new Phaser.Game(gameConfig);
            GameUtils.logger.info('[BootLoader] Phaser.Game initialized successfully.');

        } catch (error) {
            GameUtils.logger.error('[BootLoader] Failed to initialize Phaser.Game.', error);
            return;
        }

        const loadingMessage = document.getElementById('loading-message');
        if (loadingMessage) {
            setTimeout(() => {
                loadingMessage.style.display = 'none';
                loadingMessage.remove();
            }, 20);
        }
    }

    /**
     * Loads scripts sequentially and detects Phaser.Scene classes.
     * @private
     * @returns {void}
     */
    loadNextScript() {
        const scriptsToLoad = GameConfig.LOAD_SCRIPTS;

        if (this.#scriptsLoadedCount >= scriptsToLoad.length) {
            GameUtils.logger.info('[BootLoader] All scripts loaded. Detecting scene classes...');

            try {
                if (typeof Phaser === 'undefined' || typeof Phaser.Scene === 'undefined') {
                    throw new Error('Phaser.Scene is undefined. Ensure Phaser library is loaded first.');
                }

                for (const key in window) {
                    const candidate = window[key];
                    if (typeof candidate === 'function' && candidate.prototype instanceof Phaser.Scene) {
                        this.#sceneMap[key] = candidate;
                        GameUtils.logger.debug(`[BootLoader] Detected Scene: ${key}`);
                    }
                }

                const detectedCount = Object.keys(this.#sceneMap).length;
                if (!detectedCount) {
                    GameUtils.logger.error('[BootLoader] No scene classes detected after scanning window.');
                    return;
                }

                GameUtils.logger.info(`[BootLoader] Detected ${detectedCount} scene(s).`);
                this.initializeGame();

            } catch (error) {
                GameUtils.logger.error('[BootLoader] Scene auto-detection failed.', error);
            }

            return;
        }

        const scriptPath = scriptsToLoad[this.#scriptsLoadedCount];
        const scriptTag = document.createElement('script');
        scriptTag.src = BootLoader.STATIC_ROOT + scriptPath;
        scriptTag.defer = true;

        scriptTag.onload = () => {
            GameUtils.logger.info(`[BootLoader] Loaded script (${this.#scriptsLoadedCount + 1}/${scriptsToLoad.length}): ${scriptPath}`);
            this.#scriptsLoadedCount++;
            this.loadNextScript();
        };

        scriptTag.onerror = () => {
            GameUtils.logger.error(`[BootLoader] Failed to load script: ${scriptPath}. Check the file path and server configuration.`);
            this.#scriptsLoadedCount++;
            this.loadNextScript();
        };

        document.head.appendChild(scriptTag);
    }
}

/**
 * Expose a global `BootLoader` instance for dynamic script loading and game initialization.
 * @global
 * @type {BootLoader}
 */
window.BootLoader = new BootLoader();
window.BootLoader.start();
