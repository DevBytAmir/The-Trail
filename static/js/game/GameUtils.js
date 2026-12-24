class GameUtils {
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
            debug(...args) { if (!isProd()) print('debug', 'DEBUG', STYLE.DEBUG, args); },

            info(...args) { if (!isProd()) print('info', 'INFO', STYLE.INFO, args); },

            warn(...args) { print('warn', 'WARN', STYLE.WARN, args); },

            error(...args) { print('error', 'ERROR', STYLE.ERROR, args); }
        };
    })();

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

            return button;
        } catch (err) {
            GameUtils.logger.error(`[GameUtils] Failed to create button "${label}":`, err);
            return null;
        }
    }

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

            return key;
        } catch (err) {
            GameUtils.logger.error(`[GameUtils] Failed to create map pin texture "${key}":`, err);
            return null;
        }
    }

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

    static formatTime(totalSeconds) {
        try {
            const pad = (n) => String(n).padStart(2, '0');
            return `${pad(Math.floor(totalSeconds / 60))}:${pad(Math.floor(totalSeconds % 60))}`;
        } catch (err) {
            GameUtils.logger.error('[GameUtils] Failed to format time:', err);
            return '00:00';
        }
    }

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

        return bg;
    }

    // Where a latitude and longitude fall on world_map.png, as fractions (0 to 1) of its width
    // and height. Same projection and bounds as tools/draw_map.py.
    static projectToMap(latitude, longitude) {
        const { NORTH, IMAGE_WIDTH, IMAGE_HEIGHT } = GameConfig.MAP;
        const mercator = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
        const top = mercator(NORTH);
        const bottom = top - (2 * Math.PI * IMAGE_HEIGHT) / IMAGE_WIDTH;
        const lat = Math.max(Math.min(latitude, 85), -85);
        return {
            u: (longitude + 180) / 360,
            v: (top - mercator(lat)) / (top - bottom)
        };
    }

    // A key code as the player would name it: 69 is "E".
    static keyName(code) {
        const name = Object.keys(Phaser.Input.Keyboard.KeyCodes).find((k) => Phaser.Input.Keyboard.KeyCodes[k] === code);
        return name ? name.replace(/_/g, ' ') : '?';
    }

    // Close every scene of the case and show the result.
    static endCase(scene, result) {
        GameUtils.stopCaseScenes(scene);
        scene.scene.start(GameConfig.SCENES.END, { result });
    }

    // Leaving a case early: nothing is scored and nothing is unlocked.
    static leaveCase(scene) {
        CaseFile.reset();
        GameUtils.stopCaseScenes(scene);
        scene.scene.start(GameConfig.SCENES.MENU);
    }

    static stopCaseScenes(scene) {
        const S = GameConfig.SCENES;
        [...Object.values(S.PUZZLES), S.HUD].forEach((key) => {
            if (scene.scene.isActive(key) || scene.scene.isPaused(key)) scene.scene.stop(key);
        });
        scene.scene.stop(S.GAME);
    }

    static async fetchJSON(url, options = {}) {
        const {
            method = 'GET',
            headers = {},
            body = null,
            timeout = 8000,
            retries = 0
        } = options;

        const attemptRequest = async (attempt) => {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);

            try {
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

window.GameUtils = GameUtils;