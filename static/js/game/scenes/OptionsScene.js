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
        this.isListeningForKey = false;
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
            () => {
                this.scene.stop();
                this.input.keyboard.removeAllListeners('keydown');
            },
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
        } else if (name === 'Controls') {
            this.createControlsTab(this.contentContainer, panelWidth, panelHeight);
        } else if (name === 'Account') {
            this.createAccountTab(this.contentContainer, panelWidth, panelHeight);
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

    /**
     * Creates the Controls tab UI with individual key remapping and resets.
     */
    createControlsTab(container, width, height) {
        if (!GameState.controls) GameState.controls = {};

        const setDefault = (key, keyCode) => {
            if (typeof GameState.controls[key] === 'undefined') {
                GameState.controls[key] = keyCode;
            }
        };

        const defaults = {
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            interact: Phaser.Input.Keyboard.KeyCodes.E,
            inventory: Phaser.Input.Keyboard.KeyCodes.I,
            leave: Phaser.Input.Keyboard.KeyCodes.Q
        };

        Object.keys(defaults).forEach(k => setDefault(k, defaults[k]));

        const actions = [
            { label: 'Move Up', key: 'up', defaultKey: defaults.up },
            { label: 'Move Down', key: 'down', defaultKey: defaults.down },
            { label: 'Move Left', key: 'left', defaultKey: defaults.left },
            { label: 'Move Right', key: 'right', defaultKey: defaults.right },
            { label: 'Interact', key: 'interact', defaultKey: defaults.interact },
            { label: 'Inventory', key: 'inventory', defaultKey: defaults.inventory },
            { label: 'Leave Puzzle', key: 'leave', defaultKey: defaults.leave }
        ];

        let yPos = 30;
        const rowHeight = 65;

        actions.forEach(action => {
            this.createKeybindRow(container, 40, yPos, width, action.label, action.key, action.defaultKey);
            yPos += rowHeight;
        });
    }

    /**
     * Creates a single row for remapping a specific key.
     */
    createKeybindRow(container, x, y, width, labelText, stateKey, defaultKeyCode) {
        const P = GameConfig.PALETTE;
        const label = this.add.text(x, y + 15, labelText, {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY, fontSize: '22px', color: P.TEXT.PRIMARY, fontWeight: '700'
        }).setOrigin(0, 0.5);

        const btnWidth = 120;
        const btnHeight = 50;
        const resetBtnSize = 50;
        const gap = 15;
        const mainBtnX = width - btnWidth - 40;
        const resetBtnX = mainBtnX - resetBtnSize - gap;

        // Main Key Button
        const mainBg = this.add.graphics();
        const mainText = this.add.text(mainBtnX + btnWidth / 2, y + 15, '', {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY, fontSize: '20px', fontWeight: '900', color: P.TEXT.PRIMARY
        }).setOrigin(0.5);

        const drawMainButton = (isListening) => {
            mainBg.clear();
            if (isListening) {
                mainBg.fillStyle(0xFFD700, 1);
                mainBg.lineStyle(3, 0xFFFFFF, 1);
                mainText.setColor('#000000').setText("???");
            } else {
                mainBg.fillStyle(P.INTERNAL_HIGHLIGHT, 0.5);
                mainBg.lineStyle(2, P.ACCENTS.SECONDARY, 1);
                mainText.setColor(P.TEXT.PRIMARY).setText(this.formatKeyName(GameState.controls[stateKey]));
            }
            mainBg.fillRoundedRect(mainBtnX, y - 10, btnWidth, btnHeight, 10);
            mainBg.strokeRoundedRect(mainBtnX, y - 10, btnWidth, btnHeight, 10);
        };
        drawMainButton(false);

        mainBg.setInteractive(new Phaser.Geom.Rectangle(mainBtnX, y - 10, btnWidth, btnHeight), Phaser.Geom.Rectangle.Contains)
            .on('pointerdown', () => {
                if (this.isListeningForKey) return;
                this.isListeningForKey = true;
                drawMainButton(true);

                const inputHandler = (event) => {
                    GameState.controls[stateKey] = event.keyCode;
                    this.isListeningForKey = false;
                    drawMainButton(false);
                };
                this.input.keyboard.once('keydown', inputHandler);
            })
            .on('pointerover', () => { if (!this.isListeningForKey) mainBg.alpha = 0.8; })
            .on('pointerout', () => { if (!this.isListeningForKey) mainBg.alpha = 1; });

        // Reset Button
        const resetBg = this.add.graphics();
        const resetText = this.add.text(resetBtnX + resetBtnSize / 2, y + 15, '↺', {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY, fontSize: '28px', fontWeight: '900', color: P.TEXT.PRIMARY
        }).setOrigin(0.5);

        const drawResetButton = () => {
            resetBg.clear();
            resetBg.fillStyle(P.BACKGROUND.CONTAINER, 1);
            resetBg.lineStyle(2, P.ACCENTS.SECONDARY, 0.8);
            resetBg.fillRoundedRect(resetBtnX, y - 10, resetBtnSize, btnHeight, 10);
            resetBg.strokeRoundedRect(resetBtnX, y - 10, resetBtnSize, btnHeight, 10);
        };
        drawResetButton();

        resetBg.setInteractive(new Phaser.Geom.Rectangle(resetBtnX, y - 10, resetBtnSize, btnHeight), Phaser.Geom.Rectangle.Contains)
            .on('pointerdown', () => {
                if (this.isListeningForKey) return;
                GameState.controls[stateKey] = defaultKeyCode;
                this.tweens.add({ targets: [resetBg, resetText], alpha: 0.5, duration: 50, yoyo: true });
                drawMainButton(false);
            })
            .on('pointerover', () => resetBg.alpha = 0.8)
            .on('pointerout', () => resetBg.alpha = 1);

        container.add([label, mainBg, mainText, resetBg, resetText]);
    }

    /**
     * Creates the Account tab with username display and update input, and control buttons.
     * Uses Hit Zones for reliable interaction.
     */
    createAccountTab(container, width, height) {
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;

        if (!GameState.username) GameState.username = "Player1";

        let currentInputText = "";
        let isTyping = false;

        // --- 1. Current Username Display ---
        const labelText = this.add.text(40, 40, 'Account Details', {
            fontFamily: A.FONT.PRIMARY, fontSize: '28px', color: P.TEXT.TITLE, fontWeight: '900'
        });

        const currentNameLabel = this.add.text(40, 90, `Current Username:`, {
            fontFamily: A.FONT.PRIMARY, fontSize: '20px', color: P.TEXT.PRIMARY
        });

        const currentNameValue = this.add.text(width - 40, 90, GameState.username, {
            fontFamily: A.FONT.PRIMARY, fontSize: '22px', color: '#FFFFFF', fontWeight: 'bold' // <--- MODIFICATION 1: Set to white
        }).setOrigin(1, 0);

        // --- 2. Input Section UI ---
        const inputY = 160;
        const boxHeight = 50;
        const buttonWidth = 120;
        const boxWidth = width - buttonWidth - 100;
        const btnX = 40 + boxWidth + 20;

        // Visual Background for Input
        const inputBox = this.add.graphics();
        const drawInputBox = (focused) => {
            inputBox.clear();
            inputBox.fillStyle(focused ? 0xFFFFFF : P.INTERNAL_HIGHLIGHT, focused ? 1 : 0.5);
            inputBox.lineStyle(2, focused ? P.ACCENTS.PRIMARY : P.ACCENTS.SECONDARY, 1);
            inputBox.fillRoundedRect(40, inputY, boxWidth, boxHeight, 8);
            inputBox.strokeRoundedRect(40, inputY, boxWidth, boxHeight, 8);
        };
        drawInputBox(false);

        // Input Text Object
        const inputTextObj = this.add.text(50, inputY + 12, 'Click to type new name...', {
            fontFamily: A.FONT.PRIMARY, fontSize: '20px', color: '#888888'
        });

        // *** INTERACTIVE ZONE (Fix) ***
        const inputZone = this.add.zone(40, inputY, boxWidth, boxHeight).setOrigin(0).setInteractive();

        // --- 3. Update Button ---
        const btnBg = this.add.graphics();
        const btnText = this.add.text(btnX + buttonWidth/2, inputY + boxHeight/2, 'UPDATE', {
            fontFamily: A.FONT.PRIMARY, fontSize: '18px', fontWeight: 'bold', color: P.TEXT.PRIMARY
        }).setOrigin(0.5);

        // Interactive Zone for Button
        const btnZone = this.add.zone(btnX, inputY, buttonWidth, boxHeight).setOrigin(0).setInteractive();

        const drawButton = (state) => {
            btnBg.clear();
            const color = state === 'hover' ? P.ACCENTS.PRIMARY : P.BACKGROUND.CONTAINER;
            btnBg.fillStyle(color, 1);
            btnBg.lineStyle(2, P.ACCENTS.SECONDARY, 1);
            btnBg.fillRoundedRect(btnX, inputY, buttonWidth, boxHeight, 8);
            btnBg.strokeRoundedRect(btnX, inputY, buttonWidth, boxHeight, 8);
            btnText.setColor(state === 'hover' ? '#000000' : P.TEXT.PRIMARY);
        };
        drawButton('idle');

        // --- 4. Logic & Interaction (Username Update) ---

        // CLICK INPUT ZONE
        inputZone.on('pointerdown', () => {
            isTyping = true;
            drawInputBox(true);
            inputTextObj.setColor('#000000');
            // Show cursor immediately
            inputTextObj.setText(currentInputText + "|");
        });

        // GLOBAL CLICK HANDLER (The "Click Outside" Fix)
        this.input.on('pointerdown', (pointer, currentlyOver) => {
            // Check if we clicked the input, the button, or one of the new buttons below
            const isClickingAccountUI = currentlyOver.includes(inputZone) || currentlyOver.includes(btnZone) ||
                                       currentlyOver.some(item => item.name === 'deleteButtonZone' || item.name === 'resetButtonZone');

            if (isClickingAccountUI) {
                return;
            }

            // Otherwise, we clicked outside -> Close the input
            if (isTyping) {
                isTyping = false;
                drawInputBox(false);

                if (currentInputText === "") {
                    inputTextObj.setText("Click to type new name...");
                    inputTextObj.setColor('#888888');
                } else {
                    inputTextObj.setColor(P.TEXT.PRIMARY);
                    inputTextObj.setText(currentInputText); // Remove cursor
                }
            }
        });

        // KEYBOARD TYPING
        this.input.keyboard.on('keydown', (event) => {
            if (!isTyping) return;

            // Stop other game actions (like moving)
            event.stopImmediatePropagation();

            if (event.key === 'Backspace') {
                if (currentInputText.length > 0) {
                    currentInputText = currentInputText.slice(0, -1);
                }
            } else if (event.key.length === 1 && currentInputText.length < 15) {
                if (/^[a-zA-Z0-9 _-]$/.test(event.key)) {
                    currentInputText += event.key;
                }
            }
            inputTextObj.setText(currentInputText + "|");
        });

        // BUTTON INTERACTION (Update)
        btnZone.on('pointerover', () => drawButton('hover'));
        btnZone.on('pointerout', () => drawButton('idle'));
        btnZone.on('pointerdown', () => {
            if (currentInputText.trim().length > 0) {
                // Update State
                GameState.username = currentInputText.trim();
                currentNameValue.setText(GameState.username);

                // Reset UI
                currentInputText = "";
                inputTextObj.setText("Saved!");
                inputTextObj.setColor(P.ACCENTS.PRIMARY);
                isTyping = false;
                drawInputBox(false);

                this.time.delayedCall(1500, () => {
                    if (!isTyping && currentInputText === "") {
                        inputTextObj.setText("Click to type new name...");
                        inputTextObj.setColor('#888888');
                    }
                });

                GameUtils.logger.info(`[Options] Username updated to: ${GameState.username}`);
            }
        });

        // --- 5. Account Management Buttons (New) ---

        const buttonY = height - 120; // Position at the bottom of the panel
        const btnH = 60;
        const btnW = (width - 140) / 2; // Split width minus padding
        const btnPad = 20;
        const btn1X = 40;
        const btn2X = btn1X + btnW + btnPad;

        // Reset Progress Button (Left)
        const resetButton = GameUtils.createButton(
            this,
            btn1X + btnW / 2,
            buttonY,
            btnW,
            btnH,
            'RESET PROGRESS',
            () => this.resetProgressConfirm(), // <--- Action placeholder
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: '20px',
                textColor: P.TEXT.PRIMARY,
                fillColor: P.BACKGROUND.CONTAINER,
                borderColor: 0xEEAA44, // Orange/Warning color
                borderWidth: 3,
                radius: 10,
                hoverScale: 1.05,
                downScale: 0.95
            }
        ).setName('resetButtonZone');

        // Delete Account Button (Right)
        const deleteButton = GameUtils.createButton(
            this,
            btn2X + btnW / 2,
            buttonY,
            btnW,
            btnH,
            'DELETE ACCOUNT',
            () => this.deleteAccountConfirm(), // <--- Action placeholder
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: '20px',
                textColor: P.TEXT.PRIMARY,
                fillColor: P.BACKGROUND.CONTAINER,
                borderColor: 0xCC3333, // Red/Danger color
                borderWidth: 3,
                radius: 10,
                hoverScale: 1.05,
                downScale: 0.95
            }
        ).setName('deleteButtonZone');

        container.add([
            labelText, currentNameLabel, currentNameValue,
            inputBox, inputTextObj, inputZone,
            btnBg, btnText, btnZone,
            resetButton, deleteButton // <--- Add new buttons
        ]);
    }

    /**
     * Placeholder function for the Reset Progress confirmation/logic.
     */
    resetProgressConfirm() {
        GameUtils.logger.warn('[Options] Reset Progress button clicked. Implement confirmation dialog and logic here.');
        // Example: this.scene.run(GameConfig.SCENES.CONFIRM_DIALOG, { action: 'reset' });
    }

    /**
     * Placeholder function for the Delete Account confirmation/logic.
     */
    deleteAccountConfirm() {
        GameUtils.logger.error('[Options] Delete Account button clicked. Implement confirmation dialog and logic here.');
        // Example: this.scene.run(GameConfig.SCENES.CONFIRM_DIALOG, { action: 'delete' });
    }

    /**
     * Helper to convert Phaser KeyCode integers to readable strings.
     */
    formatKeyName(keyCode) {
        if (keyCode === Phaser.Input.Keyboard.KeyCodes.UP) return "UP";
        if (keyCode === Phaser.Input.Keyboard.KeyCodes.DOWN) return "DOWN";
        if (keyCode === Phaser.Input.Keyboard.KeyCodes.LEFT) return "LEFT";
        if (keyCode === Phaser.Input.Keyboard.KeyCodes.RIGHT) return "RIGHT";
        if (keyCode === Phaser.Input.Keyboard.KeyCodes.SPACE) return "SPACE";
        if (keyCode === Phaser.Input.Keyboard.KeyCodes.SHIFT) return "SHIFT";
        if (keyCode === Phaser.Input.Keyboard.KeyCodes.ENTER) return "ENTER";

        const char = String.fromCharCode(keyCode);
        return char ? char.toUpperCase() : `KEY ${keyCode}`;
    }
}

/**
 * Expose `OptionsScene` globally for access across all scenes.
 * @global
 * @type {typeof OptionsScene}
 */
window.OptionsScene = OptionsScene;
