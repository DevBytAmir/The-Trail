/**
 * @module GameUtils
 * @class GameUtils
 * @summary Provides general-purpose utilities for logging, UI buttons, audio playback,
 *   and time formatting.
 * @description
 * Exposes the `GameUtils` class with static methods:
 *  - `logger`: Environment-aware logging with debug/info/warn/error levels
 *  - `createButton`: Creates a flexible and stylized interactive Phaser button
 *  - `createSlider`: Creates a professional, draggable slider with fill and handle
 *  - `createMapPinTexture`: Generates a polished teardrop map-pin texture with optional
 *    glossy highlight
 *  - `playSound`: Plays Phaser sound objects with volume management
 *  - `formatTime`: Converts seconds into "MM:SS" formatted string
 *  - `setBackgroundImage`: Adds a background image and automatically scales it using aspect-ratio.
 *  - `fetchJSON`
 */
class GameUtils {
    /**
     * Environment-aware logger.
     * Debug/info logs are suppressed automatically in production
     * (`GameConfig.ENVIRONMENT.IS_PRODUCTION`).
     *
     * @type {{
     *   debug: (...args: any[]) => void,
     *   info: (...args: any[]) => void,
     *   warn: (...args: any[]) => void,
     *   error: (...args: any[]) => void
     * }}
     */
    static logger = (() => {
        const STYLE = GameConfig.LOG_STYLE;
        const isProd = () => GameConfig?.ENVIRONMENT?.IS_PRODUCTION === true;

        const print = (method, tag, style, args) => {
            try {
                console[method]?.apply(console, [`%c[ ${tag} ]%c`, style, STYLE.DEFAULT, ...args]);
            } catch (e) {
                console.error(`[LOGGER ERROR] Failed to log ${tag}:`, e, ...args);
            }
        };

        return {
            /**
             * Debug-level log (dev-only).
             * @param {...any} args
             */
            debug(...args) { if (!isProd()) print('debug', 'DEBUG', STYLE.DEBUG, args); },

            /**
             * Info-level log (dev-only).
             * @param {...any} args
             */
            info(...args) { if (!isProd()) print('info', 'INFO', STYLE.INFO, args); },

            /**
             * Warning-level log (always shown).
             * @param {...any} args
             */
            warn(...args) { print('warn', 'WARN', STYLE.WARN, args); },

            /**
             * Error-level log (always shown).
             * @param {...any} args
             */
            error(...args) { print('error', 'ERROR', STYLE.ERROR, args); }
        };
    })();

    /**
     * Creates a professional, interactive Phaser button with hover and click effects.
     * @param {Phaser.Scene} scene - Scene to attach the button.
     * @param {number} x - Center X position.
     * @param {number} y - Center Y position.
     * @param {number} w - Button width.
     * @param {number} h - Button height.
     * @param {string} label - Button text.
     * @param {() => void} callback - Function executed on click.
     * @param {Object} [options] - Optional style overrides.
     * @param {string} [options.fontFamily]
     * @param {string} [options.fontSize]
     * @param {string} [options.textColor]
     * @param {number} [options.fillColor]
     * @param {number} [options.borderColor]
     * @param {number} [options.borderWidth]
     * @param {number} [options.radius]
     * @param {number} [options.hoverScale]
     * @param {number} [options.downScale]
     * @returns {Phaser.GameObjects.Container} Interactive button container.
     */
    static createButton(scene, x, y, w, h, label, callback, options = {}) {
        try {
            const cfgBtn = GameConfig.PALETTE.BUTTON;
            const P = {
                fillColor: options.fillColor ?? cfgBtn.FILL.DEFAULT,
                borderColor: options.borderColor ?? cfgBtn.BORDER.COLOR_DEFAULT,
                borderWidth: options.borderWidth ?? cfgBtn.BORDER.WIDTH_DEFAULT,
                radius: options.radius ?? cfgBtn.RADIUS,
                textColor: options.textColor ?? cfgBtn.TEXT.DEFAULT,
                hoverScale: options.hoverScale ?? cfgBtn.SCALE_HOVER,
                downScale: options.downScale ?? cfgBtn.SCALE_DOWN,
                fontFamily: options.fontFamily ?? GameConfig.PALETTE.FONT,
                fontSize: options.fontSize ?? `${Math.floor(GameConfig.ENGINE.HEIGHT * GameConfig.SIZES.BUTTON_FONT_RATIO)}px`
            };

            const button = scene.add.container(x, y).setSize(w, h).setDepth(20);
            const rect = scene.add.graphics();
            rect.fillStyle(P.fillColor, 1);
            rect.lineStyle(P.borderWidth, P.borderColor, 1);
            rect.fillRoundedRect(-w / 2, -h / 2, w, h, P.radius);
            rect.strokeRoundedRect(-w / 2, -h / 2, w, h, P.radius);
            rect.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);

            const text = scene.add.text(0, 0, label, {
                fontFamily: P.fontFamily,
                fontSize: P.fontSize,
                color: P.textColor,
                fontWeight: '900'
            }).setOrigin(0.5);

            button.add([rect, text]);

            const animateScale = (targetScale, duration = 150) => {
                scene.tweens.add({
                    targets: button,
                    scale: targetScale,
                    duration,
                    ease: 'Sine.easeInOut'
                });
            };

            rect.on('pointerover', () => animateScale(P.hoverScale));
            rect.on('pointerout', () => animateScale(1));
            rect.on('pointerdown', () => {
                scene.tweens.add({
                    targets: button,
                    scale: P.downScale,
                    duration: 100,
                    yoyo: true,
                    onComplete: callback
                });
            });

            GameUtils.logger.debug(`[GameUtils] Button created: ${label}`);
            return button;
        } catch (err) {
            GameUtils.logger.error(`[GameUtils] Failed to create button "${label}":`, err);
            return null;
        }
    }

    /**
     * Creates a professional, draggable slider with fill and handle.
     * @param {Phaser.Scene} scene - Scene to attach the slider.
     * @param {number} x - X position of the slider start.
     * @param {number} y - Y position of the slider.
     * @param {number} width - Total width of the slider track.
     * @param {number} height - Height of the slider track.
     * @param {number} initialValue - Initial value (0 to 1).
     * @param {(value: number) => void} onChange - Callback called when slider value changes (0 to 1).
     * @param {Object} [options] - Optional style overrides.
     * @param {number} [options.trackColor] - Color of the track.
     * @param {number} [options.fillColor] - Color of the filled portion.
     * @param {number} [options.handleColor] - Color of the handle.
     * @param {number} [options.handleRadius] - Radius of the handle circle.
     * @returns {{container: Phaser.GameObjects.Container, setValue: (v:number) => void}}
     *   Slider object with container and setter.
     */
    static createSlider(scene, x, y, width, height, initialValue, onChange, options = {}) {
        const P = GameConfig.PALETTE;

        const trackColor = options.trackColor ?? 0x888888;
        const fillColor = options.fillColor ?? P.ACCENTS.PRIMARY;
        const handleColor = options.handleColor ?? P.ACCENTS.PRIMARY;
        const handleRadius = options.handleRadius ?? height * 0.9;

        const container = scene.add.container(x, y);

        const track = scene.add.graphics();
        track.fillStyle(trackColor, 1);
        track.fillRoundedRect(0, 0, width, height, height / 2);
        container.add(track);

        const fill = scene.add.graphics();
        const clampedInitial = Phaser.Math.Clamp(initialValue, 0, 1);
        fill.fillStyle(fillColor, 1);
        fill.fillRoundedRect(0, 0, clampedInitial * width, height, height / 2);
        container.add(fill);

        const handle = scene.add.circle(clampedInitial * width, height / 2, handleRadius, handleColor)
            .setStrokeStyle(2, P.BACKGROUND.CONTAINER)
            .setInteractive({ draggable: true, useHandCursor: true });
        container.add(handle);

        const updateValue = (value) => {
            const clamped = Phaser.Math.Clamp(value, 0, 1);
            handle.x = clamped * width;

            fill.clear();
            fill.fillStyle(fillColor, 1);
            fill.fillRoundedRect(0, 0, clamped * width, height, height / 2);

            onChange?.(clamped);
        };

        handle.on('drag', (pointer, dragX) => {
            const localX = Phaser.Math.Clamp(dragX, 0, width);
            updateValue(localX / width);
        });

        handle.on('pointerdown', (pointer) => pointer.event.stopPropagation());

        return { container, setValue: updateValue };
    }

    /**
     * Generates a professional, smooth teardrop map-pin texture.
     *
     * @param {Phaser.Scene} scene - The Phaser scene to attach the graphics to.
     * @param {string} key - Unique key for the generated texture.
     * @param {Object} [options] - Optional configuration overrides.
     * @param {number} [options.size=64] - Total size (width & height) of the texture in pixels.
     * @param {number} [options.fillColor=0xff0000] - Fill color of the pin body (hex).
     * @param {number} [options.outlineColor=0xffffff] - Color of the pin outline (hex).
     * @param {number} [options.outlineWidth=3] - Width of the outline stroke.
     * @param {number} [options.innerDotColor=0xffffff] - Color of the inner circle dot (hex).
     * @param {boolean} [options.innerDot=true] - Whether to render the inner circle dot.
     * @returns {string|null} The texture key if successfully created, or `null` on error.
     */
    static createMapPinTexture(scene, key, options = {}) {
        try {
            const {
                size = 64,
                fillColor = 0xff0000,
                outlineColor = 0xffffff,
                outlineWidth = 3,
                innerDotColor = 0xffffff,
                innerDot = true
            } = options;

            if (scene.textures.exists(key)) scene.textures.remove(key);

            const g = scene.add.graphics();
            const cx = size / 2;
            const cy = size * 0.35;
            const radius = size * 0.25;
            const tipY = size * 0.88;

            g.clear();
            g.lineStyle(outlineWidth, outlineColor, 1);
            g.fillStyle(fillColor, 1);
            g.fillCircle(cx, cy, radius);
            g.strokeCircle(cx, cy, radius);

            const leftX = cx - radius * 0.55;
            const rightX = cx + radius * 0.55;
            const topY = cy + radius * 0.25;

            g.beginPath();
            g.moveTo(leftX, topY);
            g.lineTo(cx, tipY);
            g.lineTo(rightX, topY);
            g.closePath();
            g.fillPath();
            g.strokePath();

            if (innerDot) {
                g.fillStyle(innerDotColor, 1);
                g.fillCircle(cx, cy, radius * 0.45);
            }

            g.generateTexture(key, size, size);
            g.destroy();

            GameUtils.logger.debug(`[GameUtils] Map pin texture created: ${key}`);
            return key;
        } catch (err) {
            GameUtils.logger.error(`[GameUtils] Failed to create map pin texture "${key}":`, err);
            return null;
        }
    }

    /**
     * Plays a Phaser sound object respecting volume keys in GameState.
     * @param {Phaser.Scene} scene
     * @param {Phaser.Sound.BaseSound} soundObject - The sound to play.
     * @param {'musicVolume' | 'sfxVolume'} volumeKey - Key for volume control in GameState.
     */
    static playSound(scene, soundObject, volumeKey) {
        try {
            if (!soundObject) return;
            const volume = GameState[volumeKey] ?? 1;
            soundObject.setVolume(volume);
            if (!soundObject.isPlaying) {
                if (scene.sound.context.state === 'suspended') scene.sound.context.resume();
                soundObject.play();
            }
        } catch (err) {
            GameUtils.logger.error('[GameUtils] Failed to play sound:', err);
        }
    }

    /**
     * Converts seconds into "MM:SS" formatted string.
     * @param {number} totalSeconds
     * @returns {string} Formatted time string.
     */
    static formatTime(totalSeconds) {
        try {
            const pad = (n) => String(n).padStart(2, '0');
            return `${pad(Math.floor(totalSeconds / 60))}:${pad(Math.floor(totalSeconds % 60))}`;
        } catch (err) {
            GameUtils.logger.error('[GameUtils] Failed to format time:', err);
            return '00:00';
        }
    }

    /**
     * Adds an image to the scene and scales it to cover the entire viewport (Aspect Ratio Cover).
     * @param {Phaser.Scene} scene - The scene to add the image to.
     * @param {string} key - The texture key of the preloaded image.
     * @param {number} [alpha=1] - The transparency of the image.
     * @param {number} [blendMode=Phaser.BlendModes.NORMAL] - The blend mode to apply.
     * @returns {Phaser.GameObjects.Image} The scaled background image object.
     */
    static setBackgroundImage(scene, key, alpha = 1, blendMode = Phaser.BlendModes.NORMAL) {
        const { width, height } = scene.scale;

        const bg = scene.add.image(0, 0, key)
            .setOrigin(0, 0)
            .setScrollFactor(0)
            .setDepth(-10);

        const scaleX = width / bg.width;
        const scaleY = height / bg.height;
        const scale = Math.max(scaleX, scaleY);

        bg.setScale(scale);

        bg.x = (width - bg.width * scale) / 2;
        bg.y = (height - bg.height * scale) / 2;

        bg.setAlpha(alpha);
        bg.setBlendMode(blendMode);

        GameUtils.logger.debug(`[GameUtils] Background image set: ${key}`);
        return bg;
    }

    /**
     * Performs a fully logged, timeout-safe HTTP request returning JSON.
     *
     * Messages follow the exact "[GameUtils]" prefix used across the utility suite.
     *
     * @static
     * @method fetchJSON
     * @param {string} url - API endpoint.
     * @param {Object} [options] - Fetch customization options.
     * @param {'GET'|'POST'|'PUT'|'DELETE'|'PATCH'} [options.method='GET']
     * @param {Object} [options.headers] - Additional request headers.
     * @param {Object} [options.body] - JSON body (auto-stringified).
     * @param {number} [options.timeout=8000] - Timeout in ms.
     * @param {number} [options.retries=0] - Retry attempts before failing.
     * @param {boolean} [options.silent=false] - Disable logging.
     * @returns {Promise<any>} Parsed JSON response.
     */
    static async fetchJSON(url, options = {}) {
        const {
            method = 'GET',
            headers = {},
            body = null,
            timeout = 8000,
            retries = 0,
            silent = false
        } = options;

        const attemptRequest = async (attempt) => {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);

            try {
                if (!silent) {
                    GameUtils.logger.info(`[GameUtils] Fetch request: ${method} ${url} (Attempt ${attempt + 1}/${retries + 1})`);
                }

                const response = await fetch(url, {
                    method,
                    headers: {
                        'Content-Type': 'application/json',
                        ...headers
                    },
                    body: body ? JSON.stringify(body) : null,
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const json = await response.json();

                if (!silent) {
                    GameUtils.logger.debug('[GameUtils] Fetch response:', json);
                    GameUtils.logger.info(`[GameUtils] Fetch completed: ${method} ${url}`);
                }

                return json;

            } catch (err) {
                clearTimeout(timeoutId);

                GameUtils.logger.warn(`[GameUtils] Fetch attempt failed (${attempt + 1}/${retries + 1}):`, err.message);

                if (attempt < retries) {
                    return attemptRequest(attempt + 1);
                }

                GameUtils.logger.error(`[GameUtils] Fetch request failed permanently: ${method} ${url}`, err);
                throw new Error(`[GameUtils] Fetch error: ${err.message}`);
            }
        };

        return attemptRequest(0);
    }

}

/**
 * Expose the `GameUtils` class globally for utility access across all scenes.
 * @global
 * @type {typeof GameUtils}
 */
window.GameUtils = GameUtils;