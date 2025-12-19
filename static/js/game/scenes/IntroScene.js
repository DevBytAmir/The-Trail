/**
 * @class IntroScene
 * @extends Phaser.Scene
 * @summary Introductory scene with animated title, subtitle, layered rain effect, and start button.
 * @description
 * Responsible for:
 *  - Displaying the game title with cinematic fade-in.
 *  - Displaying subtitle with smooth fade.
 *  - Rendering professional rain with depth, transparency, and wind sway.
 *  - Providing a start button to launch the main game.
 */
class IntroScene extends Phaser.Scene {
    /**
     * Constructs the IntroScene.
     */
    constructor() {
        super(GameConfig.SCENES.INTRO);
        GameUtils.logger.debug(`[IntroScene] Scene constructed: ${GameConfig.SCENES.INTRO}`);
    }

    /**
     * Preloads assets needed for the scene.
     * @private
     */
    preload() {
        GameUtils.logger.info(`[IntroScene] Preloading assets...`);
        const graphics = this.make.graphics({ add: false });
        graphics.lineStyle(2, 0xffffff, 0.9);
        graphics.beginPath();
        graphics.moveTo(0, 0);
        graphics.lineTo(0, 20);
        graphics.strokePath();
        graphics.generateTexture('raindrop', 2, 20);

        const bgAsset = GameConfig.ASSETS.IMAGES.MENU_BACKGROUND;
        this.load.image(bgAsset.key, bgAsset.file);
        GameUtils.logger.debug(`[IntroScene] Assets loaded and generated.`);
    }

    /**
     * Initializes scene elements: background, rain, title, subtitle, button, and copyright.
     */
    create() {
        const { width, height } = this.scale;
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;

        // ------------------ Background ------------------
        this.cameras.main.setBackgroundColor(P.BACKGROUND.DEFAULT);
        GameUtils.setBackgroundImage(this, A.IMAGES.MENU_BACKGROUND.key, 0.7);
        GameUtils.logger.debug(`[IntroScene] Background set.`);

        // ------------------ Rain Effect ------------------
        this.createRain(width, height);

        // ------------------ Title ------------------
        const titleFontSize = Math.floor(height * GameConfig.SIZES.TITLE_RATIO);
        const title = this.add.text(width / 2, height * 0.35, 'THE TRAIL', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            color: P.TEXT.TITLE,
            stroke: P.STROKE,
            strokeThickness: 3,
            shadow: { color: P.ACCENTS.PRIMARY, blur: 40, stroke: true, fill: true }
        }).setOrigin(0.5).setAlpha(0);
        this.tweens.add({targets: title, alpha: 1, duration: 1500, ease: 'Expo.easeOut'});
        GameUtils.logger.debug(`[IntroScene] Title animated.`);

        // ------------------ Subtitle ------------------
        const subtitleFontSize = Math.floor(height * GameConfig.SIZES.SUBTITLE_RATIO);
        const subtitle = this.add.text(width / 2, height * 0.52, 'Every case has it\'s trail to follow...', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${subtitleFontSize}px`,
            color: P.TEXT.MUTED,
            fontStyle: 'italic',
            wordWrap: { width: width * 0.7 }
        }).setOrigin(0.5).setAlpha(0);
        this.tweens.add({targets: subtitle, alpha: 1, duration: 1200, delay: 800, ease: 'Expo.easeOut'});
        GameUtils.logger.debug(`[IntroScene] Subtitle animated.`);

        // ------------------ Start Game Button ------------------
        this.time.delayedCall(1700, () => {
            const buttonFontSize = Math.floor(height * GameConfig.SIZES.BUTTON_FONT_RATIO);
            const btn = GameUtils.createButton(
                this,
                width / 2,
                height * 0.82,
                380,
                75,
                'Start Game',
                () => {
                    GameUtils.logger.info(`[IntroScene] Start button clicked. Launching game.`);
                    window.open('/game', '_blank');
                },
                {
                    fontFamily: A.FONT.PRIMARY,
                    fontSize: `${buttonFontSize}px`,
                    textColor: P.TEXT.TITLE,
                    fillColor: P.BACKGROUND.CONTAINER,
                    borderColor: P.ACCENTS.PRIMARY,
                    borderWidth: 4,
                    radius: 12,
                    hoverScale: 1.08,
                    downScale: 0.95
                }
            );

            btn.setAlpha(0);
            this.tweens.add({ targets: btn, alpha: 1, duration: 900, ease: 'Back.easeOut' });
            GameUtils.logger.debug(`[IntroScene] Start button created and animated.`);
        });
        GameUtils.logger.info(`[IntroScene] Scene creation complete.`);
    }

    /**
     * Creates professional, layered rain particles with depth, transparency, and wind sway.
     * @param {number} width - Width of the scene.
     * @param {number} height - Height of the scene.
     * @private
     */
    createRain(width, height) {
        GameUtils.logger.debug(`[IntroScene] Initializing rain effect.`);

        /** @type {Array<{tint:number,quantity:number,speedY:number[],scale:number[],alpha:number[]}>} */
        const layers = [
            { tint: 0xaaaaaa, quantity: 5, speedY: [700, 1000], scale: [1, 1], alpha: [0.8, 0] },
            { tint: 0x888888, quantity: 3, speedY: [500, 800], scale: [0.7, 0.7], alpha: [0.6, 0] },
            { tint: 0x666666, quantity: 2, speedY: [400, 600], scale: [0.5, 0.5], alpha: [0.4, 0] }


        ];

        layers.forEach(layer => {
            this.add.particles(0, 0, 'raindrop', {
                x: { min: 0, max: width },
                y: { min: -height * 0.05, max: -10 },
                quantity: layer.quantity,
                lifespan: height * 1.1,
                speedY: { min: layer.speedY[0], max: layer.speedY[1] },
                speedX: { min: -50, max: 50 },
                angle: { min: 80, max: 100 },
                scale: { start: layer.scale[0], end: layer.scale[1], ease: 'linear' },
                alpha: { start: layer.alpha[0], end: layer.alpha[1], ease: 'linear' },
                tint: layer.tint,
                blendMode: 'ADD',
                frequency: 60
            });
        });

        this.time.addEvent({
            delay: 5000,
            loop: true,
            callback: () => {
                const sway = Phaser.Math.Between(-50, 50);
                this.children.list.forEach(child => {
                    if (child.emitters) {
                        child.emitters.list.forEach(emitter => {
                            emitter.setSpeedX({ min: -sway, max: sway });
                        });
                    }
                });
                GameUtils.logger.debug(`[IntroScene] Rain wind direction updated (sway: ${sway}).`);
            }
        });
        GameUtils.logger.info(`[IntroScene] Rain effect initialized with ${layers.length} layers.`);
    }
}

/** Expose `IntroScene` globally for access across all scenes.
 * @global
 * @type {typeof IntroScene}
 */
window.IntroScene = IntroScene;
