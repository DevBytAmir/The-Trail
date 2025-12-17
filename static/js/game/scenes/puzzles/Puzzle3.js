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
 */

class Puzzle3 extends Phaser.Scene {
    static SESSION_DATA = null;

    constructor() {
        super(GameConfig.SCENES.PUZZLES.P3);

        this.panelWidth = 900;
        this.panelHeight = 600;

        this.headerHeight = 70;
        this.footerHeight = 70;

        this.fuseCount = 6;
        this.digitCount = 4;

        this.fuses = {};
        this.codeDigits = new Array(this.digitCount).fill(0);
        this.digitVisuals = [];
        this.fuseVisuals = {};
        this.isSolved = false;
        this.pausedScenes = [];

        this.bgGraphics = null;
        this.noise = null;
        this.instructionText = null;
        this.targetLabel = null;
    }

    updatePanelBounds() {
        const { panelX, panelY } = PuzzleUtils.updatePanelBounds(this, this.panelWidth, this.panelHeight);
        this.panelX = panelX;
        this.panelY = panelY;
    }

    createBackground() {
        const bg = PuzzleUtils.createBackground(this, this.panelWidth, this.panelHeight);
        this.bgGraphics = bg.bgGraphics;
        this.grid = bg.grid;
        this.noise = bg.noise;
        this.rebuildBackground(this.scale.width, this.scale.height);
    }

    rebuildBackground(w, h) {
        PuzzleUtils.rebuildBackground(
            this, this.bgGraphics, this.grid, this.noise,
            this.panelX, this.panelY, this.panelWidth, this.panelHeight,
            w, h
        );
    }

    createUI() {
        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "SYSTEM STATUS:\nAlign power fuses and input override sequence.",
            {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: '16px',
                color: GameConfig.PALETTE.TEXT.MUTED,
                lineSpacing: 6
            }
        ).setOrigin(0, 0).setDepth(10);

        this.footerContainer = this.add.container(0, 0);
        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;

        this.btnReset = PuzzleUtils.createButton(this, "RESET", 0, btnY, () => this.softReset());
        this.btnUnlock = PuzzleUtils.createButton(this, "UNLOCK", 0, btnY, () => this.checkSolution());
        this.btnClose = PuzzleUtils.createButton(this, "CLOSE", 0, btnY, () => PuzzleUtils.handleClose(this, this.pausedScenes));

        this.footerContainer.add([this.footerDivider, this.btnReset, this.btnUnlock, this.btnClose]);

        this.repositionUI();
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

        const bounds = PuzzleUtils.updatePanelBounds(this, this.panelWidth, this.panelHeight);
        this.panelX = bounds.panelX;
        this.panelY = bounds.panelY;

        const bg = PuzzleUtils.createBackground(this, this.panelWidth, this.panelHeight);
        this.bgGraphics = bg.bgGraphics;
        this.grid = bg.grid;
        this.noise = bg.noise;
        this.rebuildBackground(this.scale.width, this.scale.height);

        this.createUI();
        this.generatePuzzleData();

        const panelYOffset = this.panelY + this.headerHeight + 80;
        this.createFusePanel(panelYOffset);
        this.createKeypadPanel(panelYOffset + 220);

        if (this.targetLabel) {
            this.targetLabel.setText(`TARGET ID: [ ${this.targetVal} ]`);
        }

        if (this.isSolved) {
            this.onSolved(true);
        }

        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);

        PuzzleUtils.addSafeResizeListener(this, (gameSize) => {
            if (!this.cameras || !this.cameras.main) return;

            this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);

            const bounds = PuzzleUtils.updatePanelBounds(this, this.panelWidth, this.panelHeight);
            this.panelX = bounds.panelX;
            this.panelY = bounds.panelY;

            PuzzleUtils.rebuildBackground(
                this,
                this.bgGraphics,
                this.grid,
                this.noise,
                this.panelX,
                this.panelY,
                this.panelWidth,
                this.panelHeight,
                gameSize.width,
                gameSize.height
            );

            this.repositionUI();
        });
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave)) {
            PuzzleUtils.handleClose(this, this.pausedScenes);
        }
    }

    createButton(label, x, y, callback) {
        return PuzzleUtils.createButton(this, label, x, y, callback);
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
            this.codeDigits = Puzzle3.SESSION_DATA.codeDigits;
            this.fuseKeys = Puzzle3.SESSION_DATA.fuseKeys;
            this.fuses = Puzzle3.SESSION_DATA.fuses;
            this.targetVal = Puzzle3.SESSION_DATA.targetVal;
            this.isSolved = Puzzle3.SESSION_DATA.isSolved;
            return;
        }

        this.fuseKeys = [];
        for(let i=0; i<this.fuseCount; i++) {
            this.fuseKeys.push(String.fromCharCode(65 + i));
        }

        const minVal = Math.pow(10, this.digitCount - 1);
        const maxVal = Math.pow(10, this.digitCount) - 1;
        this.targetVal = Phaser.Math.Between(minVal, maxVal);

        this.codeDigits = new Array(this.digitCount).fill(0);
        this.fuses = {};
        this.fuseKeys.forEach(k => this.fuses[k] = false);
        this.isSolved = false;

        Puzzle3.SESSION_DATA = {
            targetVal: this.targetVal,
            codeDigits: this.codeDigits,
            fuses: this.fuses,
            fuseKeys: this.fuseKeys,
            isSolved: this.isSolved
        };
    }

    softReset() {
        if(this.isSolved) return;

        this.fuseKeys.forEach(key => {
            this.fuses[key] = false;
            this.updateFuseVisual(key);
            const v = this.fuseVisuals[key];
            v.bg.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
            v.bg.strokeRoundedRect(-40, -60, 80, 120, 8);
        });

        for(let i = 0; i < this.digitCount; i++) {
            this.codeDigits[i] = 0;
            if(this.digitVisuals[i]) {
                this.digitVisuals[i].setText("0");
                this.digitVisuals[i].setColor(GameConfig.PALETTE.TEXT.PRIMARY);
            }
        }

        this.instructionText.setText("SYSTEM STATUS:\nEnter Target ID to compute Binary Sequence.");
        this.instructionText.setColor(GameConfig.PALETTE.TEXT.MUTED);
    }

    createFusePanel(yPos) {
        const maxW = this.panelWidth - 100;
        let spacing = 110;
        const requiredW = (this.fuseCount - 1) * spacing;
        if (requiredW > maxW) {
            spacing = maxW / (this.fuseCount - 1);
        }

        const startX = this.scale.width/2 - ((this.fuseCount - 1) * (spacing / 2));

        this.fuseKeys.forEach((key, i) => {
            const x = startX + i * spacing;
            this.createFuseSwitch(x, yPos, key);
        });
    }

    createFuseSwitch(x, y, key) {
        const container = this.add.container(x, y);
        const bg = this.add.graphics();

        const label = this.add.text(0, -50, `FUSE ${key}`, {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', color: GameConfig.PALETTE.TEXT.MUTED, fontStyle: 'bold'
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
            this.updateCalculator();
        });
    }

    updateFuseVisual(key) {
        const isOn = this.fuses[key];
        const v = this.fuseVisuals[key];
        const color = isOn ? GameConfig.PALETTE.ACCENTS.PRIMARY : 0x222222;

        v.bg.clear();
        v.bg.fillStyle(0x111115, 1);
        v.bg.lineStyle(2, isOn ? GameConfig.PALETTE.ACCENTS.PRIMARY : GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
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
        const spacing = 100;
        let boxW = (this.digitCount * spacing) + 100;
        if (boxW < 600) boxW = 600;
        if (boxW > this.panelWidth) boxW = this.panelWidth;

        const boxH = 220;

        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.3);
        bg.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
        bg.strokeRoundedRect(this.scale.width/2 - boxW/2, yPos - boxH/2, boxW, boxH, 8);
        bg.fillRoundedRect(this.scale.width/2 - boxW/2, yPos - boxH/2, boxW, boxH, 8);

        this.targetLabel = this.add.text(this.scale.width/2, yPos - 120, `TARGET ID: [ ${this.targetVal} ]`, {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '18px', color: GameConfig.PALETTE.LOGIC.DANGER_STR, fontStyle: 'bold'
        }).setOrigin(0.5);

        const initialBin = new Array(this.fuseCount).fill('0').join(' ');
        this.binaryDisplay = this.add.text(this.scale.width/2, yPos + 80, `BINARY: ${initialBin}`, {
            fontFamily: 'monospace', fontSize: '20px', color: '#FFFFFF'
        }).setOrigin(0.5);

        let actualSpacing = spacing;
        if ((this.digitCount * spacing) > boxW - 50) {
            actualSpacing = (boxW - 100) / this.digitCount;
        }

        const totalW = (this.digitCount - 1) * actualSpacing;
        const startX = this.scale.width/2 - (totalW / 2);

        for (let i = 0; i < this.digitCount; i++) {
            this.createDigitModule(startX + i * actualSpacing, yPos - 20, i);
        }
    }

    createDigitModule(x, y, index) {
        const container = this.add.container(x, y);
        const screen = this.add.graphics();
        screen.fillStyle(0x000000, 1);
        screen.lineStyle(1, GameConfig.PALETTE.ACCENTS.PRIMARY);
        screen.strokeRoundedRect(-30, -40, 60, 80, 4);
        screen.fillRoundedRect(-30, -40, 60, 80, 4);
        const text = this.add.text(0, 0, this.codeDigits[index].toString(), {
            fontFamily: 'monospace', fontSize: '42px', color: GameConfig.PALETTE.TEXT.PRIMARY
        }).setOrigin(0.5);

        this.digitVisuals[index] = text;

        const upBtn = this.createArrow(0, -60, true, index);
        const downBtn = this.createArrow(0, 60, false, index);

        container.add([screen, text, upBtn, downBtn]);
    }

    createArrow(x, y, isUp, index) {
        const arrow = this.add.text(x, y, isUp ? '▲' : '▼', {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '20px', color: GameConfig.PALETTE.TEXT.MUTED
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        arrow.on('pointerdown', () => {
            if (this.isSolved) return;
            this.adjustDigit(index, isUp ? 1 : -1);
            arrow.setColor(GameConfig.PALETTE.ACCENTS.PRIMARY);
            this.time.delayedCall(100, () => arrow.setColor(GameConfig.PALETTE.TEXT.MUTED));
        });

        return arrow;
    }

    adjustDigit(index, delta) {
        this.codeDigits[index] = (this.codeDigits[index] + delta + 10) % 10;
        this.digitVisuals[index].setText(this.codeDigits[index].toString());
        this.updateCalculator();
    }

    updateCalculator() {
        if (!this.binaryDisplay) return;

        const inputVal = parseInt(this.codeDigits.join(''), 10);
        let binaryStr = "";
        let color = '#FFFFFF';

        const mask = (1 << this.fuseCount) - 1;
        const derivedVal = inputVal & mask;

        const bin = derivedVal.toString(2).padStart(this.fuseCount, '0');
        binaryStr = `BINARY: ${bin.split('').join(' ')}`;

        this.binaryDisplay.setText(binaryStr);
        this.binaryDisplay.setColor(color);
    }

    checkSolution() {
        if (this.isSolved) return;

        const inputVal = parseInt(this.codeDigits.join(''), 10);

        if (inputVal !== this.targetVal) {
            this.onFail("ERROR: ID MISMATCH");
            return;
        }

        let fusesCorrect = true;
        const mask = (1 << this.fuseCount) - 1;
        const targetPattern = this.targetVal & mask;

        for (let i = 0; i < this.fuseCount; i++) {
            const key = this.fuseKeys[i];
            const bitVal = 1 << (this.fuseCount - 1 - i);
            const shouldBeOn = (targetPattern & bitVal) !== 0;
            const isOn = this.fuses[key];
            if (shouldBeOn !== isOn) {
                fusesCorrect = false;
                break;
            }
        }

        if (fusesCorrect) {
            this.onSolved();
        } else {
            this.onFail("ERROR: FUSE MISMATCH");
        }
    }

    onFail() {
        this.cameras.main.shake(200, 0.005);
        this.instructionText.setText("ERROR: AUTHENTICATION FAILED.");
        this.instructionText.setColor(GameConfig.PALETTE.LOGIC.DANGER_STR);
    }

    onSolved(skipEffects = false) {
        this.isSolved = true;
        if (Puzzle3.SESSION_DATA) {
            Puzzle3.SESSION_DATA.isSolved = true;
        }

        this.instructionText.setText("SUCCESS: SYSTEM UNLOCKED.");
        this.instructionText.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);
        this.btnUnlock.setAlpha(0.5).disableInteractive();
        this.digitVisuals.forEach(txt => txt.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR));

        Object.keys(this.fuseVisuals).forEach(k => {
            const v = this.fuseVisuals[k];
            v.bg.lineStyle(2, GameConfig.PALETTE.LOGIC.SUCCESS);
            v.bg.strokeRoundedRect(-40, -60, 80, 120, 8);
        });
    }
}

window.Puzzle3 = Puzzle3;