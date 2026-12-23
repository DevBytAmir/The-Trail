class OptionsScene extends Phaser.Scene {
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
    }

    // A restart after a reset or a key swap comes back to the tab the player was on.
    init(data) {
        this.selectedTab = data?.tab || 'Audio';
    }

    create() {
        const { width, height } = this.scale;
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;
        this.isListeningForKey = false;
        this.isTypingName = false;
        this.pendingReset = null;

        // Esc closes Settings, except while a key is being rebound or a name typed.
        this.input.keyboard.on('keydown-ESC', (event) => {
            if (this.isListeningForKey || this.isTypingName || event === this.consumedEvent) return;
            this.close();
        });

        const overlayWidth = width * 0.8;
        const overlayHeight = height * 0.8;
        const overlayX = width * 0.1;
        const overlayY = height * 0.1;

        const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6)
            .setScrollFactor(0)
            .setInteractive();
        dim.setDepth(10);

        this.overlay = this.add.container(overlayX, overlayY).setDepth(20);

        const overlayBg = this.add.graphics();
        overlayBg.fillStyle(P.BACKGROUND.CONTAINER, 0.95);
        overlayBg.lineStyle(4, P.ACCENTS.PRIMARY, 0.9);
        overlayBg.fillRoundedRect(0, 0, overlayWidth, overlayHeight, 24);
        overlayBg.strokeRoundedRect(0, 0, overlayWidth, overlayHeight, 24);
        overlayBg.setInteractive();
        this.overlay.add(overlayBg);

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

        this.createTabs(this.overlay, overlayWidth, overlayHeight);

        const arrowSize = 40;
        const backArrow = GameUtils.createButton(
            this,
            20 + arrowSize / 2,
            20 + arrowSize / 2,
            arrowSize,
            arrowSize,
            '←',
            () => this.close(),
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
    }

    createTabs(overlay, overlayWidth, overlayHeight) {
        const P = GameConfig.PALETTE;
        const tabNames = ['Audio', 'Controls', 'Detective'];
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
    }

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
        } else if (name === 'Detective') {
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
            GameState.musicVolume = value; saveSettings();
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
            GameState.sfxVolume = value; saveSettings();
            this.sfxVolumeText.setText(`${Math.round(value * 100)}%`);
        });
        container.add(sfxSlider.container);
        this.sfxBar = sfxSlider;
    }

    createControlsTab(container, width, height) {
        const defaults = DEFAULT_CONTROLS;

        const actions = [
            { label: 'Move Up', key: 'up', defaultKey: defaults.up },
            { label: 'Move Down', key: 'down', defaultKey: defaults.down },
            { label: 'Move Left', key: 'left', defaultKey: defaults.left },
            { label: 'Move Right', key: 'right', defaultKey: defaults.right },
            { label: 'Interact', key: 'interact', defaultKey: defaults.interact },
            { label: 'Leave Puzzle', key: 'leave', defaultKey: defaults.leave }
        ];

        let yPos = 30;
        const rowHeight = 65;

        actions.forEach(action => {
            this.createKeybindRow(container, 40, yPos, width, action.label, action.key, action.defaultKey);
            yPos += rowHeight;
        });
    }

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
                    this.consumedEvent = event;
                    this.isListeningForKey = false;
                    // Esc cancels. A key already used by another action swaps with it, so no two actions share a key.
                    if (event.keyCode !== Phaser.Input.Keyboard.KeyCodes.ESC) {
                        const taken = Object.keys(GameState.controls).find((k) => k !== stateKey && GameState.controls[k] === event.keyCode);
                        if (taken) GameState.controls[taken] = GameState.controls[stateKey];
                        GameState.controls[stateKey] = event.keyCode;
                        saveSettings();
                        if (taken) return this.scene.restart({ tab: 'Controls' });
                    }
                    drawMainButton(false);
                };
                this.input.keyboard.once('keydown', inputHandler);
            })
            .on('pointerover', () => { if (!this.isListeningForKey) mainBg.alpha = 0.8; })
            .on('pointerout', () => { if (!this.isListeningForKey) mainBg.alpha = 1; });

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
                GameState.controls[stateKey] = defaultKeyCode; saveSettings();
                this.tweens.add({ targets: [resetBg, resetText], alpha: 0.5, duration: 50, yoyo: true });
                drawMainButton(false);
            })
            .on('pointerover', () => resetBg.alpha = 0.8)
            .on('pointerout', () => resetBg.alpha = 1);

        container.add([label, mainBg, mainText, resetBg, resetText]);
    }

    createAccountTab(container, width, height) {
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;

        if (!GameState.username) GameState.username = "Detective";

        let currentInputText = "";
        let isTyping = false;

        const labelText = this.add.text(40, 40, 'Your detective', {
            fontFamily: A.FONT.PRIMARY, fontSize: '28px', color: P.TEXT.TITLE, fontWeight: '900'
        });

        const currentNameLabel = this.add.text(40, 90, 'Name on the leaderboard:', {
            fontFamily: A.FONT.PRIMARY, fontSize: '20px', color: P.TEXT.PRIMARY
        });

        const currentNameValue = this.add.text(width - 40, 90, GameState.username, {
            fontFamily: A.FONT.PRIMARY, fontSize: '22px', color: '#FFFFFF', fontWeight: 'bold'
        }).setOrigin(1, 0);

        const inputY = 160;
        const boxHeight = 50;
        const buttonWidth = 120;
        const boxWidth = width - buttonWidth - 100;
        const btnX = 40 + boxWidth + 20;

        const inputBox = this.add.graphics();
        const drawInputBox = (focused) => {
            inputBox.clear();
            inputBox.fillStyle(focused ? 0xFFFFFF : P.INTERNAL_HIGHLIGHT, focused ? 1 : 0.5);
            inputBox.lineStyle(2, focused ? P.ACCENTS.PRIMARY : P.ACCENTS.SECONDARY, 1);
            inputBox.fillRoundedRect(40, inputY, boxWidth, boxHeight, 8);
            inputBox.strokeRoundedRect(40, inputY, boxWidth, boxHeight, 8);
        };
        drawInputBox(false);

        const inputTextObj = this.add.text(50, inputY + 12, 'Click to type new name...', {
            fontFamily: A.FONT.PRIMARY, fontSize: '20px', color: '#888888'
        });

        const inputZone = this.add.zone(40, inputY, boxWidth, boxHeight).setOrigin(0).setInteractive();

        const btnBg = this.add.graphics();
        const btnText = this.add.text(btnX + buttonWidth/2, inputY + boxHeight/2, 'UPDATE', {
            fontFamily: A.FONT.PRIMARY, fontSize: '18px', fontWeight: 'bold', color: P.TEXT.PRIMARY
        }).setOrigin(0.5);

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

        inputZone.on('pointerdown', () => {
            isTyping = true;
            this.isTypingName = true;
            drawInputBox(true);
            inputTextObj.setColor('#000000');
            inputTextObj.setText(currentInputText + "|");
        });

        this.input.on('pointerdown', (pointer, currentlyOver) => {
            const isClickingAccountUI = currentlyOver.includes(inputZone) || currentlyOver.includes(btnZone) ||
                                       currentlyOver.some(item => item.name === 'deleteButtonZone' || item.name === 'resetButtonZone');

            if (isClickingAccountUI) {
                return;
            }

            if (isTyping) {
                isTyping = false;
                this.isTypingName = false;
                drawInputBox(false);

                if (currentInputText === "") {
                    inputTextObj.setText("Click to type new name...");
                    inputTextObj.setColor('#888888');
                } else {
                    inputTextObj.setColor(P.TEXT.PRIMARY);
                    inputTextObj.setText(currentInputText);
                }
            }
        });

        this.input.keyboard.on('keydown', (event) => {
            if (!isTyping) return;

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

        btnZone.on('pointerover', () => drawButton('hover'));
        btnZone.on('pointerout', () => drawButton('idle'));
        btnZone.on('pointerdown', () => {
            if (currentInputText.trim().length > 0) {
                GameState.username = currentInputText.trim(); saveSettings();
                currentNameValue.setText(GameState.username);

                currentInputText = "";
                inputTextObj.setText("Saved!");
                inputTextObj.setColor(P.ACCENTS.PRIMARY);
                isTyping = false;
                this.isTypingName = false;
                drawInputBox(false);

                this.time.delayedCall(1500, () => {
                    if (!isTyping && currentInputText === "") {
                        inputTextObj.setText("Click to type new name...");
                        inputTextObj.setColor('#888888');
                    }
                });

            }
        });

        const buttonY = height - 120;
        this.resetStatus = this.add.text(width / 2, buttonY - 60, '', {
            fontFamily: A.FONT.PRIMARY, fontSize: '18px', color: P.TEXT.PRIMARY, align: 'center', wordWrap: { width: width - 80 }
        }).setOrigin(0.5);
        const btnH = 60;
        const btnW = (width - 140) / 2;
        const btnPad = 20;
        const btn1X = 40;
        const btn2X = btn1X + btnW + btnPad;

        const resetButton = GameUtils.createButton(
            this,
            btn1X + btnW / 2,
            buttonY,
            btnW,
            btnH,
            'RESET PROGRESS',
            () => this.resetProgressConfirm(),
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: '20px',
                textColor: P.TEXT.PRIMARY,
                fillColor: P.BACKGROUND.CONTAINER,
                borderColor: 0xEEAA44,
                borderWidth: 3,
                radius: 10,
                hoverScale: 1.05,
                downScale: 0.95
            }
        ).setName('resetButtonZone');

        const deleteButton = GameUtils.createButton(
            this,
            btn2X + btnW / 2,
            buttonY,
            btnW,
            btnH,
            'RESET SETTINGS',
            () => this.resetSettingsConfirm(),
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: '20px',
                textColor: P.TEXT.PRIMARY,
                fillColor: P.BACKGROUND.CONTAINER,
                borderColor: 0xCC3333,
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
            resetButton, deleteButton, this.resetStatus
        ]);
    }

    close() {
        this.scene.stop();
    }

    // Both resets ask for a second press within a few seconds before they act.
    confirmReset(kind, message, action) {
        if (this.pendingReset === kind) {
            this.pendingReset = null;
            action();
            return;
        }
        this.pendingReset = kind;
        this.resetStatus.setText(message).setColor(GameConfig.PALETTE.LOGIC.WARNING);
        this.time.delayedCall(4000, () => {
            if (this.pendingReset !== kind) return;
            this.pendingReset = null;
            this.resetStatus.setText('');
        });
    }

    resetProgressConfirm() {
        this.confirmReset('progress', 'Press RESET PROGRESS again to lock Medium, Hard and Expert and clear your solved cases.', () => {
            CaseFile.resetProgress();
            this.resetStatus.setText('Progress cleared. Only Easy cases are open now.').setColor(GameConfig.PALETTE.TEXT.PRIMARY);
        });
    }

    resetSettingsConfirm() {
        this.confirmReset('settings', 'Press RESET SETTINGS again to restore the default keys, volumes and name.', () => {
            resetSettings();
            this.sound.get(GameConfig.ASSETS.AUDIO.MAIN_THEME.key)?.setVolume(GameState.musicVolume);
            this.scene.restart({ tab: 'Detective' });
        });
    }

    formatKeyName(keyCode) {
        return GameUtils.keyName(keyCode);
    }
}

window.OptionsScene = OptionsScene;
