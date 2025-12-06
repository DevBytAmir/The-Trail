/**
 * @class Puzzle3
 * @extends Phaser.Scene
 *
 * @summary
 * Terminal Access Puzzle (Fuses & Code).
 * Visuals updated to match Puzzle 1 (Unified Dark Panel style).
 * - Title removed, instructions moved to top.
 * - Input numbers are now White.
 * - ADDED: Persistence. State is saved so closing/reopening preserves progress.
 * * * USAGE INSTRUCTION:
 * To see the background game, open this scene using:
 * this.scene.launch('Puzzle3');
 */

const THEME_P3 = {
    BACKGROUND: {
        DEFAULT: 0x0c0c10,
        CONTAINER: 0x171720,
        OVERLAY: 0x000000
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
        MUTED: '#888899',
        BLACK: '#000000'
    },
    BUTTON: {
        TEXT: { DEFAULT: '#FFFFFF', HOVER: '#FFFFFF' },
        SCALE_HOVER: 1.02,
        SCALE_DOWN: 0.98,
        BORDER: {
            WIDTH_DEFAULT: 2,
            WIDTH_HOVER: 2,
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
    FONT: 'Arial, Verdana, sans-serif',
    LOGIC: {
        SUCCESS: 0x00e600,
        SUCCESS_STR: '#00e600',
        DANGER: 0xff4444,
        DANGER_STR: '#ff4444'
    }
};

class Puzzle3 extends Phaser.Scene {
    static SESSION_DATA = null;

    constructor() {
        super('Puzzle3');

        this.panelWidth = 900;
        this.panelHeight = 600;

        this.headerHeight = 70;
        this.footerHeight = 70;

        this.fuses = {};
        this.codeDigits = [0, 0, 0, 0, 0];
        this.targetCode = [];
        this.digitVisuals = [];
        this.fuseVisuals = {};
        this.isSolved = false;
        this.pausedScenes = [];

        this.bgGraphics = null;
        this.noise = null;
        this.instructionText = null;
    }

    create(data) {
        this.difficulty = (data && data.difficulty) || 1;
        this.digitVisuals = [];
        this.fuseVisuals = {};
        this.pausedScenes = [];

        this.scene.manager.getScenes(false).forEach(s => {
            if (s.scene.key !== this.scene.key && s.scene.isActive()) {
                s.scene.pause();
                this.pausedScenes.push(s.scene.key);
            }
        });

        this.input.keyboard.enabled = true;
        this.input.topOnly = true;
        this.updatePanelBounds();
        this.createBackground();
        this.createUI();
        this.generatePuzzleData();

        const panelY = this.panelY + this.headerHeight + 80;
        this.createFusePanel(panelY);
        this.createKeypadPanel(panelY + 220);

        if (this.isSolved) {
            this.onSolved(true);
        }

        this.scale.on('resize', (gameSize) => {
            this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
            this.updatePanelBounds();
            this.rebuildBackground(gameSize.width, gameSize.height);
            this.repositionUI();
        });
    }

    handleClose() {
        if (this.pausedScenes.length > 0) {
            this.pausedScenes.forEach(key => {
                this.scene.resume(key);
            });
        }
        this.scene.stop();
    }

    updatePanelBounds() {
        this.panelX = (this.scale.width - this.panelWidth) / 2;
        this.panelY = (this.scale.height - this.panelHeight) / 2;
    }

    createBackground() {
        this.bgGraphics = this.add.graphics();
        this.rebuildBackground(this.scale.width, this.scale.height);

        this.grid = this.add.grid(
            this.scale.width / 2, this.scale.height / 2,
            this.panelWidth, this.panelHeight,
            40, 40, THEME_P3.BACKGROUND.DEFAULT, 0, THEME_P3.INTERNAL_HIGHLIGHT, 0.08
        );

        this.noise = this.add.rectangle(
            this.scale.width / 2, this.scale.height / 2,
            this.panelWidth, this.panelHeight,
            0xffffff, 0.03
        );
        this.noise.setBlendMode(Phaser.BlendModes.ADD);

        this.time.addEvent({
            delay: 80, loop: true,
            callback: () => {
                if(this.noise && this.noise.scene) {
                    this.noise.setAlpha(Phaser.Math.FloatBetween(0.01, 0.04));
                }
            }
        });
    }

    rebuildBackground(w, h) {
        if (this.bgGraphics) {
            this.bgGraphics.clear();

            this.bgGraphics.fillStyle(THEME_P3.BACKGROUND.OVERLAY, 0.5);
            this.bgGraphics.fillRect(0, 0, w, h);
            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
            const r = 16;

            this.bgGraphics.fillStyle(THEME_P3.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, THEME_P3.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);
            this.bgGraphics.fillStyle(THEME_P3.BACKGROUND.CONTAINER, 0.3);
            this.bgGraphics.fillCircle(w/2, h/2, this.panelHeight * 0.6);
        }

        if(this.grid && this.grid.scene) {
            this.grid.setPosition(w/2, h/2);
        }
        if(this.noise && this.noise.scene) {
            this.noise.setPosition(w/2, h/2);
        }
    }

    createUI() {
        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "SYSTEM STATUS:\nAlign power fuses and input override sequence.",
            {
                fontFamily: THEME_P3.FONT,
                fontSize: '16px',
                color: THEME_P3.TEXT.MUTED,
                lineSpacing: 6
            }
        ).setOrigin(0, 0).setDepth(10);

        this.footerContainer = this.add.container(0, 0);
        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, THEME_P3.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;

        this.btnReset = this.createButton("RESET", 0, btnY, () => this.softReset());
        this.btnUnlock = this.createButton("UNLOCK", 0, btnY, () => this.checkSolution());
        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());

        this.footerContainer.add([this.footerDivider, this.btnReset, this.btnUnlock, this.btnClose]);

        this.repositionUI();
    }

    createButton(label, x, y, callback) {
        const btn = this.add.container(x, y);
        const w = 130;
        const h = 40;
        const r = 10;

        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor, lineColor;

            if (mode === 'hover') {
                fillColor = THEME_P3.BUTTON.FILL.HOVER;
                lineColor = THEME_P3.BUTTON.BORDER.COLOR_HOVER;
            } else if (mode === 'down') {
                fillColor = THEME_P3.BUTTON.FILL.DOWN;
                lineColor = THEME_P3.BUTTON.BORDER.COLOR_DOWN;
            } else {
                fillColor = THEME_P3.BUTTON.FILL.DEFAULT;
                lineColor = THEME_P3.BUTTON.BORDER.COLOR_DEFAULT;
            }

            bg.fillStyle(fillColor, 1);
            bg.lineStyle(2, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };

        drawBtn('default');

        const text = this.add.text(0, 0, label, {
            fontFamily: THEME_P3.FONT,
            fontSize: '14px',
            fontStyle: 'bold',
            color: THEME_P3.BUTTON.TEXT.DEFAULT
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            drawBtn('hover');
            text.setColor(THEME_P3.BUTTON.TEXT.HOVER);
            this.tweens.add({ targets: btn, scale: THEME_P3.BUTTON.SCALE_HOVER, duration: 100 });
        });

        btn.on('pointerout', () => {
            drawBtn('default');
            text.setColor(THEME_P3.BUTTON.TEXT.DEFAULT);
            this.tweens.add({ targets: btn, scale: 1, duration: 100 });
        });

        btn.on('pointerdown', () => {
            drawBtn('down');
            this.tweens.add({ targets: btn, scale: THEME_P3.BUTTON.SCALE_DOWN, duration: 50 });
            this.time.delayedCall(100, () => callback());
        });

        btn.on('pointerup', () => {
            drawBtn('hover');
            this.tweens.add({ targets: btn, scale: THEME_P3.BUTTON.SCALE_HOVER, duration: 50 });
        });

        return btn;
    }

    repositionUI() {
        if(this.instructionText) {
             this.instructionText.setPosition(this.panelX + 30, this.panelY + 30);
        }

        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);
        const spacing = 140;
        this.btnReset.x = -spacing;
        this.btnUnlock.x = 0;
        this.btnClose.x = spacing;

        if(this.footerDivider) {
            this.footerDivider.setPosition(0, 0);
        }
    }

    generatePuzzleData() {
        if (Puzzle3.SESSION_DATA) {
            this.targetCode = Puzzle3.SESSION_DATA.targetCode;
            this.codeDigits = Puzzle3.SESSION_DATA.codeDigits;
            this.fuseKeys = Puzzle3.SESSION_DATA.fuseKeys;
            this.correctFuses = Puzzle3.SESSION_DATA.correctFuses;
            this.fuses = Puzzle3.SESSION_DATA.fuses;
            this.isSolved = Puzzle3.SESSION_DATA.isSolved;
            return;
        }

        this.targetCode = [];
        this.codeDigits = [0, 0, 0, 0, 0];
        for(let i = 0; i < 5; i++) {
            this.targetCode.push(Phaser.Math.Between(0, 9));
        }

        const keys = ['A', 'B', 'C', 'D', 'E'];
        this.fuseKeys = keys;
        this.correctFuses = {};
        this.fuses = {};

        keys.forEach(k => {
            const isRequired = Phaser.Math.Between(0, 1) === 1;
            this.correctFuses[k] = isRequired;
            this.fuses[k] = false;
        });

        this.isSolved = false;
        Puzzle3.SESSION_DATA = {
            targetCode: this.targetCode,
            codeDigits: this.codeDigits,
            fuseKeys: this.fuseKeys,
            correctFuses: this.correctFuses,
            fuses: this.fuses,
            isSolved: this.isSolved
        };
    }

    softReset() {
        if(this.isSolved) return;
        this.fuseKeys.forEach(key => {
            this.fuses[key] = false;
            this.updateFuseVisual(key);
            const v = this.fuseVisuals[key];
            v.bg.lineStyle(1, THEME_P3.INTERNAL_HIGHLIGHT);
            v.bg.strokeRoundedRect(-40, -60, 80, 120, 8);
        });

        for(let i = 0; i < 5; i++) {
            this.codeDigits[i] = 0;
            this.digitVisuals[i].setText("0");
            this.digitVisuals[i].setColor(THEME_P3.TEXT.PRIMARY);
        }

        this.instructionText.setText("SYSTEM STATUS:\nAlign power fuses and input override sequence.");
        this.instructionText.setColor(THEME_P3.TEXT.MUTED);
    }

    createFusePanel(yPos) {
        const spacing = 110;
        const startX = this.scale.width/2 - ((this.fuseKeys.length - 1) * (spacing / 2));

        this.fuseKeys.forEach((key, i) => {
            const x = startX + i * spacing;
            this.createFuseSwitch(x, yPos, key);
        });
    }

    createFuseSwitch(x, y, key) {
        const container = this.add.container(x, y);
        const bg = this.add.graphics();

        const label = this.add.text(0, -50, `FUSE ${key}`, {
            fontFamily: THEME_P3.FONT, fontSize: '14px', color: THEME_P3.TEXT.MUTED, fontStyle: 'bold'
        }).setOrigin(0.5);

        const switchZone = this.add.container(0, 10);
        const hitArea = this.add.rectangle(0, 0, 60, 80, 0x000000, 0).setInteractive({ useHandCursor: true });

        this.fuseVisuals[key] = { bg, switchZone };
        container.add([bg, label, switchZone, hitArea]);

        this.updateFuseVisual(key);

        hitArea.on('pointerdown', () => {
            if (this.isSolved) return;
            this.fuses[key] = !this.fuses[key];
            this.updateFuseVisual(key);
            this.sound.play('click_common', { volume: 0.5 });
        });
    }

    updateFuseVisual(key) {
        const isOn = this.fuses[key];
        const v = this.fuseVisuals[key];
        const color = isOn ? THEME_P3.ACCENTS.PRIMARY : 0x222222;

        v.bg.clear();
        v.bg.fillStyle(0x111115, 1);
        v.bg.lineStyle(2, isOn ? THEME_P3.ACCENTS.PRIMARY : THEME_P3.INTERNAL_HIGHLIGHT);
        v.bg.strokeRoundedRect(-40, -60, 80, 120, 8);
        v.bg.fillRoundedRect(-40, -60, 80, 120, 8);

        const gfx = this.add.graphics();
        v.switchZone.removeAll(true);
        v.switchZone.add(gfx);

        gfx.fillStyle(0x000000, 1);
        gfx.fillRoundedRect(-15, -30, 30, 60, 15);

        gfx.fillStyle(color, 1);
        if (isOn) {
            gfx.fillCircle(0, -15, 12);
            gfx.fillStyle(color, 0.4);
            gfx.fillCircle(0, -15, 18);
        } else {
            gfx.fillCircle(0, 15, 12);
        }
    }

    createKeypadPanel(yPos) {
        const boxW = 600;
        const boxH = 180;

        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.3);
        bg.lineStyle(1, THEME_P3.INTERNAL_HIGHLIGHT);
        bg.strokeRoundedRect(this.scale.width/2 - boxW/2, yPos - boxH/2, boxW, boxH, 8);
        bg.fillRoundedRect(this.scale.width/2 - boxW/2, yPos - boxH/2, boxW, boxH, 8);
        const reqLabel = this.add.text(this.scale.width/2, yPos - 110, `OVERRIDE CODE: [ ${this.targetCode.join(' ')} ]`, {
            fontFamily: THEME_P3.FONT, fontSize: '16px', color: THEME_P3.LOGIC.DANGER_STR, fontStyle: 'bold'
        }).setOrigin(0.5);

        const spacing = 100;
        const totalW = (5 - 1) * spacing;
        const startX = this.scale.width/2 - (totalW / 2);

        for (let i = 0; i < 5; i++) {
            this.createDigitModule(startX + i * spacing, yPos, i);
        }
    }

    createDigitModule(x, y, index) {
        const container = this.add.container(x, y);
        const screen = this.add.graphics();
        screen.fillStyle(0x000000, 1);
        screen.lineStyle(1, THEME_P3.ACCENTS.PRIMARY);
        screen.strokeRoundedRect(-30, -40, 60, 80, 4);
        screen.fillRoundedRect(-30, -40, 60, 80, 4);
        const text = this.add.text(0, 0, this.codeDigits[index].toString(), {
            fontFamily: 'monospace', fontSize: '42px', color: THEME_P3.TEXT.PRIMARY
        }).setOrigin(0.5);

        this.digitVisuals[index] = text;

        const upBtn = this.createArrow(0, -60, true, index);
        const downBtn = this.createArrow(0, 60, false, index);

        container.add([screen, text, upBtn, downBtn]);
    }

    createArrow(x, y, isUp, index) {
        const arrow = this.add.text(x, y, isUp ? '▲' : '▼', {
            fontFamily: THEME_P3.FONT, fontSize: '20px', color: THEME_P3.TEXT.MUTED
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        arrow.on('pointerdown', () => {
            if (this.isSolved) return;
            this.adjustDigit(index, isUp ? 1 : -1);
            arrow.setColor(THEME_P3.ACCENTS.PRIMARY);
            this.time.delayedCall(100, () => arrow.setColor(THEME_P3.TEXT.MUTED));
        });

        return arrow;
    }

    adjustDigit(index, delta) {
        this.codeDigits[index] = (this.codeDigits[index] + delta + 10) % 10;
        this.digitVisuals[index].setText(this.codeDigits[index].toString());
    }

    checkSolution() {
        if (this.isSolved) return;

        const fuseCorrect = Object.keys(this.fuses).every(k => this.fuses[k] === this.correctFuses[k]);
        const codeCorrect = this.codeDigits.every((d, i) => d === this.targetCode[i]);

        if (fuseCorrect && codeCorrect) {
            this.onSolved();
        } else {
            this.onFail();
        }
    }

    onFail() {
        this.cameras.main.shake(200, 0.005);
        this.instructionText.setText("ERROR: AUTHENTICATION FAILED.");
        this.instructionText.setColor(THEME_P3.LOGIC.DANGER_STR);
    }

    onSolved(skipEffects = false) {
        this.isSolved = true;
        if (Puzzle3.SESSION_DATA) {
            Puzzle3.SESSION_DATA.isSolved = true;
        }

        this.instructionText.setText("SUCCESS: SYSTEM UNLOCKED.");
        this.instructionText.setColor(THEME_P3.LOGIC.SUCCESS_STR);
        this.btnUnlock.setAlpha(0.5).disableInteractive();
        this.digitVisuals.forEach(txt => txt.setColor(THEME_P3.LOGIC.SUCCESS_STR));

        Object.keys(this.fuseVisuals).forEach(k => {
            const v = this.fuseVisuals[k];
            v.bg.lineStyle(2, THEME_P3.LOGIC.SUCCESS);
            v.bg.strokeRoundedRect(-40, -60, 80, 120, 8);
        });
    }
}

window.Puzzle3 = Puzzle3;