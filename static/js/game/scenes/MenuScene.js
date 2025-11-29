/**
 * @class MenuScene
 * @extends Phaser.Scene
 * @summary
 * Main menu scene featuring a cinematic title, dynamic background, glowing ambience,
 * cascading button animations, and background music handling.
 *
 * @description
 * Responsible for:
 *  - Rendering the main menu background with atmospheric glow.
 *  - Displaying a cinematic title with eased entrance animation.
 *  - Creating a centered vertical button stack with consistent button styling.
 *  - Animating menu options with cascading slide-in effects.
 *  - Managing persistent background music playback.
 */
class MenuScene extends Phaser.Scene {
    /**
     * Constructs the MenuScene.
     */
    constructor() {
        super(GameConfig.SCENES.MENU);
        GameUtils.logger.debug(`[MenuScene] Scene constructed: ${GameConfig.SCENES.MENU}`);
    }

    /**
     * Preloads assets needed for the scene.
     * @private
     */
    preload() {
        GameUtils.logger.info(`[MenuScene] Preloading assets...`);
        const bgAsset = GameConfig.ASSETS.IMAGES.MENU_BACKGROUND;
        this.load.image(bgAsset.key, bgAsset.file);

        if (!this.sound.get(GameConfig.ASSETS.AUDIO.MAIN_THEME.key)) {
            this.load.audio(
                GameConfig.ASSETS.AUDIO.MAIN_THEME.key,
                GameConfig.ASSETS.AUDIO.MAIN_THEME.file
            );
        }
        GameUtils.logger.debug(`[MenuScene] Assets queued for loading.`);
    }

    /**
     * Initializes the menu scene: background, ambience, title, buttons, and music.
     */
    create() {
        const { width, height } = this.scale;
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;

        // ------------------ Background ------------------
        this.cameras.main.setBackgroundColor(P.BACKGROUND.DEFAULT);
        GameUtils.setBackgroundImage(this, A.IMAGES.MENU_BACKGROUND.key, 0.7);
        GameUtils.logger.debug(`[MenuScene] Background set.`);

        // ------------------ Ambient Glow ------------------
        const accentGlow = this.add.circle(
            width / 2,
            height / 2,
            Math.max(width, height) * 0.45,
            P.ACCENTS.PRIMARY,
            0.15
        )
            .setBlendMode(Phaser.BlendModes.COLOR_DODGE)
            .setAlpha(0.15);

        this.tweens.add({targets: accentGlow, scale: 1.05, alpha: 0.25, duration: 5000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'});
        GameUtils.logger.debug(`[MenuScene] Ambient glow initialized.`);

        // ------------------ Music Handling ------------------
        let bgm = this.sound.get(A.AUDIO.MAIN_THEME.key);
        if (bgm && !bgm.isPlaying) {
            GameUtils.playSound(this, bgm, 'musicVolume');
        } else if (!bgm) {
            bgm = this.sound.add(A.AUDIO.MAIN_THEME.key, {
                loop: true,
                volume: GameState.musicVolume
            });
            GameUtils.playSound(this, bgm, 'musicVolume');
        }
        GameUtils.logger.debug(`[MenuScene] Background music handled.`);

        // ------------------ Title ------------------
        const titleFontSize = Math.floor(height * GameConfig.SIZES.TITLE_RATIO);
        const titleText = this.add.text(width / 2, height * 0.20, "THE TRAIL", {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            fontWeight: '900',
            color: P.TEXT.TITLE,
            stroke: P.STROKE,
            strokeThickness: 12,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: P.ACCENTS.PRIMARY,
                blur: 25,
                stroke: false,
                fill: true
            }
        })
            .setOrigin(0.5)
            .setAlpha(0)
            .setResolution(2);

        this.tweens.add({targets: titleText, alpha: 1, y: height * 0.15, duration: 800, ease: 'Power2.easeOut'});
        GameUtils.logger.debug(`[MenuScene] Title animated.`);

        // ------------------ Menu Buttons ------------------
        const buttonWidth = 380;
        const buttonHeight = 65;
        const spacing = 20;
        const totalButtons = 4;

        const groupHeight = totalButtons * buttonHeight + (totalButtons - 1) * spacing;
        const startY = height / 2 - groupHeight / 2 + buttonHeight / 2 + 20;

        const buttonsData = [
            { label: "START NEW RUN", sceneKey: GameConfig.SCENES.MISSION_SELECT, action: 'start' },
            { label: "EQUIPMENT & SHOP", sceneKey: GameConfig.SCENES.SHOP, action: 'launch' },
            { label: "SETTINGS", sceneKey: GameConfig.SCENES.OPTIONS, action: 'launch' },
            { label: "HELP & CREDITS", sceneKey: GameConfig.SCENES.SUPPORT, action: 'launch' }
        ];

        buttonsData.forEach((data, index) => {
            const yPos = startY + index * (buttonHeight + spacing);
            const btn = GameUtils.createButton(
                this,
                width / 2,
                yPos,
                buttonWidth,
                buttonHeight,
                data.label,
                () => {
                    GameUtils.logger.info(`[MenuScene] Opening scene: ${data.sceneKey}`);
                    if (data.action === 'start') {
                        this.scene.start(data.sceneKey);
                    } else {
                        this.scene.launch(data.sceneKey);
                    }
                },
                {
                    fontFamily: A.FONT.PRIMARY,
                    fontSize: `${Math.floor(height * GameConfig.SIZES.BUTTON_FONT_RATIO)}px`,
                    textColor: P.TEXT.TITLE,
                    fillColor: P.BACKGROUND.CONTAINER,
                    borderColor: P.ACCENTS.PRIMARY,
                    borderWidth: 4,
                    radius: 12,
                    hoverColor: P.ACCENTS.SECONDARY,
                    hoverScale: 1.08,
                    downScale: 0.95
                }
            );

            btn.setAlpha(0).setX(width / 2 - buttonWidth);
            this.tweens.add({targets: btn, x: width / 2, alpha: 1, duration: 600, delay: 300 + index * 100, ease: 'Cubic.easeOut'});
        });
        GameUtils.logger.info(`[MenuScene] Scene creation complete.`);
    }
}

/**
 * Expose `MenuScene` globally for access across all scenes.
 * @global
 * @type {typeof MenuScene}
 */
window.MenuScene = MenuScene;
