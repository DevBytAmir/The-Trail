/**
 * @class OptionsScene
 * @extends Phaser.Scene
 * @summary
 * Settings overlay scene with audio, controls, and gameplay configuration.
 *
 * @description
 * Responsible for:
 *  - Displaying a semi-transparent overlay on top of the current scene.
 *  - Blocking interaction with the underlying scene.
 *  - Rendering selectable tabs.
 *  - Showing dynamic tab content, including interactive audio sliders.
 */
class OptionsScene extends Phaser.Scene {
    /**
     * Constructs the OptionsScene.
     */
    constructor() {
        super(GameConfig.SCENES.OPTIONS);
        this.musicVolumeText = null;
        this.sfxVolumeText = null;
        this.musicBar = null;
        this.sfxBar = null;
        this.selectedTab = 'Audio';
        this.contentContainer = null;
        this.tabTexts = {};
        this.overlay = null;
        GameUtils.logger.debug(`[OptionsScene] Scene constructed: ${GameConfig.SCENES.MENU}`);
    }

    /**
     * Initializes options scene and creates the overlay, tabs, and back button.
     */
    create() {
        const { width, height } = this.scale;
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;

        const overlayWidth = width * 0.8;
        const overlayHeight = height * 0.8;
        const overlayX = width * 0.1;
        const overlayY = height * 0.1;

        // ---------------- Dim background ----------------
        const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6)
            .setScrollFactor(0)
            .setInteractive();
        dim.setDepth(10);

        // ---------------- Overlay container ----------------
        this.overlay = this.add.container(overlayX, overlayY).setDepth(20);

        // ---------------- Overlay background ----------------
        const overlayBg = this.add.graphics();
        overlayBg.fillStyle(P.BACKGROUND.CONTAINER, 0.95);
        overlayBg.lineStyle(4, P.ACCENTS.PRIMARY, 0.9);
        overlayBg.fillRoundedRect(0, 0, overlayWidth, overlayHeight, 24);
        overlayBg.strokeRoundedRect(0, 0, overlayWidth, overlayHeight, 24);
        overlayBg.setInteractive();
        this.overlay.add(overlayBg);

        // ---------------- Header ----------------
        const titleFontSize = Math.floor(height * GameConfig.SIZES.TITLE_RATIO * 0.6);
        const title = this.add.text(overlayWidth / 2, 30, 'SETTINGS', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            color: P.TEXT.TITLE,
            fontWeight: '900',
            stroke: P.STROKE,
            strokeThickness: 8,
            shadow: { offsetX: 0, offsetY: 0, color: P.ACCENTS.PRIMARY, blur: 15, stroke: false, fill: true }
        }).setOrigin(0.5, 0);
        this.overlay.add(title);

        // ---------------- Tabs ----------------
        this.createTabs(this.overlay, overlayWidth, overlayHeight);

        // ---------------- Back button ----------------
        const arrowSize = 40;
        const backArrow = GameUtils.createButton(
            this,
            20 + arrowSize / 2,
            20 + arrowSize / 2,
            arrowSize,
            arrowSize,
            '←',
            () => { this.scene.stop(); },
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: `${Math.floor(height * GameConfig.SIZES.BUTTON_FONT_RATIO)}px`,
                textColor: P.TEXT.TITLE,
                fillColor: P.BACKGROUND.CONTAINER,
                borderColor: P.ACCENTS.SECONDARY,
                borderWidth: 2,
                radius: 12,
                hoverScale: 1.15,
                downScale: 0.9
            }
        );
        backArrow.setDepth(30);
        this.overlay.add(backArrow);

        backArrow.setAlpha(0);
        this.tweens.add({targets: backArrow, alpha: 1, duration: 500, delay: 200, ease: 'Linear'});
        GameUtils.logger.info(`[OptionsScene] Scene creation complete.`);
    }

    /**
     * Creates selectable tabs inside the overlay.
     * @param {Phaser.GameObjects.Container} overlay - Parent container.
     * @param {number} overlayWidth - Width of the overlay container.
     * @param {number} overlayHeight - Height of the overlay container.
     */
    createTabs(overlay, overlayWidth, overlayHeight) {
        const P = GameConfig.PALETTE;
        const tabNames = ['Audio', 'Controls', 'Gameplay'];
        const tabWidth = overlayWidth * 0.18;
        const tabHeight = 60;
        const spacingY = 15;
        let yPos = 100;
        const tabStartX = 30;

        tabNames.forEach(name => {
            const bg = this.add.graphics();
            bg.setPosition(tabStartX, yPos);
            bg.fillStyle(P.INTERNAL_HIGHLIGHT, 0.5);
            bg.fillRoundedRect(0, 0, tabWidth, tabHeight, 10);

            const text = this.add.text(tabStartX + tabWidth / 2, yPos + tabHeight / 2, name, {
                fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
                fontSize: `${Math.floor(tabHeight / 2)}px`,
                color: P.TEXT.PRIMARY,
                fontWeight: '700'
            }).setOrigin(0.5);

            bg.setInteractive(new Phaser.Geom.Rectangle(0, 0, tabWidth, tabHeight), Phaser.Geom.Rectangle.Contains)
                .on('pointerdown', () => this.selectTab(name, overlayWidth, overlayHeight))
                .on('pointerover', () => { if (this.selectedTab !== name) bg.alpha = 0.7; })
                .on('pointerout', () => { if (this.selectedTab !== name) bg.alpha = 0.5; });

            overlay.add([bg, text]);
            yPos += tabHeight + spacingY;
            this.tabTexts[name] = { bg, text, tabWidth, tabHeight };
        });

        this.selectTab(this.selectedTab, overlayWidth, overlayHeight);
    }

    /**
     * Highlights the selected tab and updates its content.
     * @param {string} name - Tab name to select.
     * @param {number} overlayWidth
     * @param {number} overlayHeight
     */
    selectTab(name, overlayWidth, overlayHeight) {
        this.selectedTab = name;

        Object.keys(this.tabTexts).forEach(tab => {
            const { bg, text, tabWidth, tabHeight } = this.tabTexts[tab];
            bg.clear();

            if (tab === name) {
                bg.fillStyle(GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
                bg.fillRoundedRect(0, 0, tabWidth, tabHeight, 12);
                bg.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY, 1);
                bg.strokeRoundedRect(0, 0, tabWidth, tabHeight, 12);
                text.setColor(GameConfig.PALETTE.TEXT.PRIMARY);

                this.tweens.add({ targets: [bg, text], scale: 1.05, duration: 150, ease: 'Sine.easeOut' });
            } else {
                bg.fillStyle(GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 0.5);
                bg.fillRoundedRect(0, 0, tabWidth, tabHeight, 12);
                text.setColor(GameConfig.PALETTE.TEXT.PRIMARY);
                this.tweens.add({ targets: [bg, text], scale: 1, duration: 150, ease: 'Sine.easeOut' });
            }

            bg.alpha = 1;
        });

        if (this.contentContainer) {
            this.contentContainer.removeAll(true);
            this.contentContainer.destroy();
        }

        this.showTabContent(name, overlayWidth, overlayHeight);
        GameUtils.logger.debug(`[OptionsScene] Selected tab: ${name}`);
    }

    /**
     * Renders the content of the selected tab.
     * @param {string} name
     * @param {number} overlayWidth
     * @param {number} overlayHeight
     */
    showTabContent(name, overlayWidth, overlayHeight) {
        const contentX = overlayWidth * 0.22;
        const contentY = 100;
        this.contentContainer = this.add.container(contentX, contentY);
        this.overlay.add(this.contentContainer);

        const panelWidth = overlayWidth * 0.75 - 40;
        const panelHeight = overlayHeight - 140;

        const bg = this.add.graphics();
        bg.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 0.95);
        bg.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY, 1);
        bg.fillRoundedRect(0, 0, panelWidth, panelHeight, 16);
        bg.strokeRoundedRect(0, 0, panelWidth, panelHeight, 16);
        this.contentContainer.add(bg);

        if (name === 'Audio') {
            this.createAudioTab(this.contentContainer, panelWidth, panelHeight);
        } else {
            const text = this.add.text(panelWidth / 2, panelHeight / 2,
                `${name} settings coming soon!\n\nThank you for your patience.`,
                {
                    fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
                    fontSize: '26px',
                    color: GameConfig.PALETTE.TEXT.PRIMARY,
                    align: 'center',
                    wordWrap: { width: panelWidth - 40, useAdvancedWrap: true }
                }
            ).setOrigin(0.5);
            this.contentContainer.add(text);
        }
    }

    /**
     * Creates the Audio tab UI with interactive sliders.
     * @param {Phaser.GameObjects.Container} container
     * @param {number} width
     * @param {number} height
     */
    createAudioTab(container, width, height) {
        const { PALETTE } = GameConfig;
        const padding = 20;
        let y = padding;
        const barWidth = width - padding * 2;
        const spacing = 70;

        const musicLabel = this.add.text(padding, y, 'Music Volume', {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
            fontSize: '20px',
            color: PALETTE.TEXT.PRIMARY,
            fontWeight: '700'
        }).setOrigin(0, 0);
        container.add(musicLabel);

        this.musicVolumeText = this.add.text(barWidth - padding, y, `${Math.round(GameState.musicVolume * 100)}%`, {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
            fontSize: '20px',
            color: PALETTE.TEXT.TITLE,
            fontWeight: '700'
        }).setOrigin(0, 0);
        container.add(this.musicVolumeText);

        y += 30;
        const musicSlider = GameUtils.createSlider(this, padding, y, barWidth, 16, GameState.musicVolume, value => {
            GameState.musicVolume = value;
            this.musicVolumeText.setText(`${Math.round(value * 100)}%`);
            const music = this.sound.get(GameConfig.ASSETS.AUDIO.MAIN_THEME.key);
            if (music) music.setVolume(value);
        });
        container.add(musicSlider.container);
        this.musicBar = musicSlider;

        y += spacing;
        const sfxLabel = this.add.text(padding, y, 'SFX Volume', {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
            fontSize: '20px',
            color: PALETTE.TEXT.PRIMARY,
            fontWeight: '700'
        }).setOrigin(0, 0);
        container.add(sfxLabel);

        this.sfxVolumeText = this.add.text(barWidth - padding, y, `${Math.round(GameState.sfxVolume * 100)}%`, {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
            fontSize: '20px',
            color: PALETTE.TEXT.TITLE,
            fontWeight: '700'
        }).setOrigin(0, 0);
        container.add(this.sfxVolumeText);

        y += 30;
        const sfxSlider = GameUtils.createSlider(this, padding, y, barWidth, 16, GameState.sfxVolume, value => {
            GameState.sfxVolume = value;
            this.sfxVolumeText.setText(`${Math.round(value * 100)}%`);
        });
        container.add(sfxSlider.container);
        this.sfxBar = sfxSlider;
    }
}

/**
 * Expose `OptionsScene` globally for access across all scenes.
 * @global
 * @type {typeof OptionsScene}
 */
window.OptionsScene = OptionsScene;
