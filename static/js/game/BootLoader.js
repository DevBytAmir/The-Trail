class BootLoader {
    static STATIC_ROOT = '/static/';

    #scriptsLoadedCount = 0;

    #sceneMap = {};

    start() {
        console.info('%c[ INFO ]%c [BootLoader] Starting dynamic script loading...',
            'color: #3498db; font-weight: bold;', 'color: inherit; font-weight: normal;');
        // Canvas text cannot wait for a web font, so load the game's two faces before any scene draws.
        const faces = ["400 16px 'Barlow'", "600 16px 'Barlow'", "600 16px 'Barlow Condensed'", "700 16px 'Barlow Condensed'"];
        Promise.allSettled(faces.map((face) => document.fonts.load(face))).then(() => this.loadNextScript());
    }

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

            window.game = new Phaser.Game(gameConfig);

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

    loadNextScript() {
        const scriptsToLoad = GameConfig.LOAD_SCRIPTS;

        if (this.#scriptsLoadedCount >= scriptsToLoad.length) {
            try {
                if (typeof Phaser === 'undefined' || typeof Phaser.Scene === 'undefined') {
                    throw new Error('Phaser.Scene is undefined. Ensure Phaser library is loaded first.');
                }

                for (const key in window) {
                    const candidate = window[key];
                    if (typeof candidate === 'function' && candidate.prototype instanceof Phaser.Scene) {
                        this.#sceneMap[key] = candidate;
                    }
                }

                const detectedCount = Object.keys(this.#sceneMap).length;
                if (!detectedCount) {
                    GameUtils.logger.error('[BootLoader] No scene classes detected after scanning window.');
                    return;
                }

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

// The game is played with a keyboard. On a touch-only device, say so instead of starting it.
const touchOnly = window.matchMedia('(any-pointer: coarse)').matches && !window.matchMedia('(any-pointer: fine)').matches;
const notice = document.getElementById('no-keyboard');

if (touchOnly && notice) {
    document.getElementById('loading-message')?.remove();
    notice.hidden = false;
} else {
    window.BootLoader = new BootLoader();
    window.BootLoader.start();
}
