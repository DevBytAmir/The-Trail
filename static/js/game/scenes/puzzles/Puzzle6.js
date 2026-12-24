const p6_fingerprintSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160">
    <defs>
        <filter id="p7blur">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.5" />
        </filter>
    </defs>
    <g fill="none" stroke="#ffffff" stroke-width="2" opacity="0.9" filter="url(#p7blur)" stroke-linecap="round">
        <path d="M 60,30 Q 30,30 30,80 Q 30,130 60,140 Q 90,130 90,80 Q 90,30 60,30" />
        <path d="M 60,40 Q 40,40 40,80 Q 40,120 60,130 Q 80,120 80,80 Q 80,40 60,40" />
        <path d="M 60,50 Q 50,50 50,80 Q 50,110 60,120 Q 70,110 70,80 Q 70,50 60,50" />
        <path d="M 20,60 Q 10,80 20,100" opacity="0.6"/>
        <path d="M 100,60 Q 110,80 100,100" opacity="0.6"/>
    </g>
</svg>`;

const p6_blobToImg = (svgString) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    return URL.createObjectURL(blob);
};

class Puzzle6 extends Phaser.Scene {
    static SESSION_DATA = null;

    static nameOf(passenger) {
        return `${passenger.first_name} ${passenger.last_name}`.toUpperCase();
    }

    constructor() {
        super(GameConfig.SCENES.PUZZLES.P6);

        this.panelWidth = 900;
        this.panelHeight = 550;
        this.footerHeight = 70;
        this.pausedScenes = [];
    }

    preload() {
        this.load.svg('p7_print', p6_blobToImg(p6_fingerprintSVG), { width: 120, height: 160 });
        const gfx = this.make.graphics({x:0, y:0, add:false});
        gfx.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY);
        gfx.strokeRect(0,0, 140, 180);
        gfx.fillStyle(GameConfig.PALETTE.ACCENTS.SECONDARY, 0.2);
        gfx.fillRect(0,0, 140, 10);
        gfx.generateTexture('scanner_frame', 140, 180);
    }

    create() {
        this.pausedScenes = [];

        this.scene.manager.getScenes(false).forEach(s => {
            if (s.scene.key !== this.scene.key && s.scene.key !== GameConfig.SCENES.HUD && s.scene.isActive()) {
                s.scene.pause();
                this.pausedScenes.push(s.scene.key);
            }
        });

        this.input.keyboard.enabled = true;
        this.input.topOnly = true;

        this.updatePanelBounds();
        this.createBackground();
        this.createUI();

        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "",
            {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: '16px',
                color: GameConfig.PALETTE.TEXT.MUTED,
                padding: { x: 0, y: 0 },
            }
        ).setDepth(10);

        this.initializeSession();
        this.createSuspectSlots();

        if (Puzzle6.SESSION_DATA.suspects.length > 0) {
            if (!Puzzle6.SESSION_DATA.completed) {
                this.instructionText.setText(
                    "BIOMETRIC DATABASE // MATCHING SEQUENCE\nDrag Scanner over fingerprints to identify suspects."
                );
                this.createScannerTool();
            } else {
                this.instructionText.setText("ALL SUBJECTS IDENTIFIED. CASE FILE UPDATED.");
                this.instructionText.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);
            }
        }

        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);
        this.keyEscape = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

        PuzzleUtils.addSafeResizeListener(this, (gameSize) => {
            if (!this.cameras || !this.cameras.main) return;

            this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
            this.updatePanelBounds();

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
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave) || Phaser.Input.Keyboard.JustDown(this.keyEscape)) {
            PuzzleUtils.handleClose(this, this.pausedScenes);
        }
    }

    initializeSession() {
        const puzzle5Data = window.Puzzle5?.PUZZLE_COMPLETED;

        if (!puzzle5Data?.completed || !Array.isArray(puzzle5Data.passengers)) {
            this.suspectsData = [];
            Puzzle6.SESSION_DATA = {
                suspects: [],
                completed: false
            };
            this.instructionText.setText("NO PRINTS TO MATCH YET.\nDust the knife for prints first, then come back.");
            this.instructionText.setColor(GameConfig.PALETTE.LOGIC.WARNING);
            return;
        }

        const selected = puzzle5Data.passengers;
        Puzzle6.SESSION_DATA = {
            suspects: selected.map(s => ({ ...s, isIdentified: false })),
            completed: false
        };

        this.suspectsData = Puzzle6.SESSION_DATA.suspects;
    }

    handleClose() {
        this.pausedScenes.forEach(key => this.scene.resume(key));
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
            50, 50, GameConfig.PALETTE.BACKGROUND.DEFAULT, 0, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 0.1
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
        if(this.bgGraphics) {
            this.bgGraphics.clear();

            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.OVERLAY, 0.5);
            this.bgGraphics.fillRect(0, 0, w, h);
            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 16;
            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 0.3);
            this.bgGraphics.fillCircle(w/2, h/2, this.panelHeight * 0.6);
        }

        if(this.noise && this.noise.scene) {
            this.noise.setPosition(w/2, h/2);
        }

        if(this.grid && this.grid.scene) {
            this.grid.setPosition(w/2, h/2);
        }
    }

    createUI() {
        this.footerContainer = this.add.container(0, 0);

        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;
        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());

        this.footerContainer.add([this.footerDivider, this.btnClose]);
        this.footerContainer.setDepth(100);

        this.repositionUI();
    }

    repositionUI() {
        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);

        if(this.footerDivider) {
            this.footerDivider.setPosition(0, 0);
        }
        this.btnClose.x = 0;
    }

    createButton(label, x, y, callback) {
        const btn = this.add.container(x, y);
        const w = 130;
        const h = 40;
        const r = GameConfig.PALETTE.BUTTON.RADIUS;

        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor, lineColor, lineWidth, alpha;

            if (mode === 'hover') {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.HOVER;
                lineColor = GameConfig.PALETTE.BUTTON.BORDER.COLOR_HOVER;
                lineWidth = GameConfig.PALETTE.BUTTON.BORDER.WIDTH_HOVER;
                alpha = GameConfig.PALETTE.BUTTON.FILL.ALPHA_DEFAULT;
            } else if (mode === 'down') {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.DOWN;
                lineColor = GameConfig.PALETTE.BUTTON.BORDER.COLOR_DOWN;
                lineWidth = GameConfig.PALETTE.BUTTON.BORDER.WIDTH_DOWN;
                alpha = GameConfig.PALETTE.BUTTON.FILL.ALPHA_DOWN;
            } else {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.DEFAULT;
                lineColor = GameConfig.PALETTE.BUTTON.BORDER.COLOR_DEFAULT;
                lineWidth = GameConfig.PALETTE.BUTTON.BORDER.WIDTH_DEFAULT;
                alpha = GameConfig.PALETTE.BUTTON.FILL.ALPHA_DEFAULT;
            }

            bg.fillStyle(fillColor, alpha);
            bg.lineStyle(lineWidth, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };

        drawBtn('default');

        const text = this.add.text(0, 0, label, {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', fontStyle: 'bold', color: GameConfig.PALETTE.BUTTON.TEXT.DEFAULT
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            drawBtn('hover');
            text.setColor(GameConfig.PALETTE.BUTTON.TEXT.HOVER);
            this.tweens.add({ targets: btn, scale: GameConfig.PALETTE.BUTTON.SCALE_HOVER, duration: 100 });
        });

        btn.on('pointerout', () => {
            drawBtn('default');
            text.setColor(GameConfig.PALETTE.BUTTON.TEXT.DEFAULT);
            this.tweens.add({ targets: btn, scale: 1, duration: 100 });
        });

        btn.on('pointerdown', () => {
            drawBtn('down');
            this.tweens.add({ targets: btn, scale: GameConfig.PALETTE.BUTTON.SCALE_DOWN, duration: 50 });
            this.time.delayedCall(100, () => { if(callback) callback(); });
        });

        btn.on('pointerup', () => {
            drawBtn('hover');
            this.tweens.add({ targets: btn, scale: GameConfig.PALETTE.BUTTON.SCALE_HOVER, duration: 50 });
        });

        return btn;
    }

    createSuspectSlots() {
        this.slots = [];
        const slotW = 200;
        const slotH = 280;
        const gap = 30;

        const totalW = (slotW * 3) + (gap * 2);
        const startX = (this.scale.width / 2) - (totalW / 2) + (slotW / 2);
        const y = this.panelY + (this.panelHeight * 0.55);

        this.suspectsData.forEach((suspect, index) => {
            const x = startX + (index * (slotW + gap));
            const container = this.add.container(x, y);
            const box = this.add.graphics();
            const drawBox = (state) => {
                box.clear();
                box.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 1);
                box.fillRoundedRect(-slotW/2, -slotH/2, slotW, slotH, 8);
                if (state === 'success') {
                    box.lineStyle(2, GameConfig.PALETTE.LOGIC.SUCCESS, 1);
                } else if (state === 'scanning') {
                    box.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY, 1);
                } else {
                    box.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 1);
                }
                box.strokeRoundedRect(-slotW/2, -slotH/2, slotW, slotH, 8);
                const barColor = state === 'success' ? GameConfig.PALETTE.LOGIC.SUCCESS : GameConfig.PALETTE.ACCENTS.PRIMARY;
                box.fillStyle(barColor, 1);
                box.fillRect(-slotW/2, -slotH/2, slotW, 4);
            };

            const isDone = suspect.isIdentified;
            drawBox(isDone ? 'success' : 'default');
            const print = this.add.sprite(0, -30, 'p7_print').setScale(1.2);
            if (isDone) {
                print.setTint(GameConfig.PALETTE.LOGIC.SUCCESS);
                print.setAlpha(0.3);
            } else {
                print.setAlpha(0.6);
            }

            const infoText = this.add.text(0, 60, "MATCHING...", {
                fontFamily: 'Monospace', fontSize: '14px', color: '#ffffff', align: 'center'
            }).setOrigin(0.5);

            const nameText = this.add.text(0, 90, "UNKNOWN", {
                fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', color: GameConfig.PALETTE.TEXT.PRIMARY, fontStyle: 'bold',
                align: 'center', wordWrap: { width: 150 }
            }).setOrigin(0.5, 0);

            if (isDone) {
                nameText.setText(Puzzle6.nameOf(suspect)).setVisible(true);
                infoText.setText("MATCH CONFIRMED").setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR).setVisible(true);
            } else {
                nameText.setVisible(false);
                infoText.setVisible(false);
            }

            container.add([box, print, infoText, nameText]);

            this.slots.push({
                container,
                box,
                drawBox,
                print,
                infoText,
                nameText,
                data: suspect,
                scanned: isDone ? 100 : 0,
                complete: isDone,
                bounds: new Phaser.Geom.Rectangle(x - slotW/2, y - slotH/2, slotW, slotH)
            });
        });
    }

    createScannerTool() {
        this.scanner = this.add.sprite(0, 0, 'scanner_frame').setOrigin(0.5);
        this.scanner.setAlpha(0);
        this.scanner.setDepth(50);

        this.tweens.add({
            targets: this.scanner,
            alpha: { from: 0.5, to: 1 },
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        this.input.on('pointermove', (pointer) => {
            this.scanner.setPosition(pointer.x, pointer.y);
            this.scanner.setAlpha(0.8);
            this.checkScanning(pointer.x, pointer.y);
        });
    }

    checkScanning(x, y) {
        let isScanningAny = false;

        this.slots.forEach(slot => {
            if (slot.complete) return;

            if (slot.bounds.contains(x, y)) {
                isScanningAny = true;
                slot.scanned += 1.5;

                slot.drawBox('scanning');
                slot.print.setTint(GameConfig.PALETTE.ACCENTS.SECONDARY);

                if (!slot.infoText.visible) slot.infoText.setVisible(true);
                slot.infoText.setText(`ANALYZING: ${Math.floor(slot.scanned)}%`);

                if (slot.scanned >= 100) {
                    this.revealSuspect(slot);
                }
            } else {
                if (!slot.complete) {
                    slot.drawBox('default');
                    slot.print.clearTint();
                    slot.infoText.setVisible(false);
                }
            }
        });

        if (isScanningAny) {
            this.input.setDefaultCursor('none');
        } else {
            this.input.setDefaultCursor('default');
            this.scanner.setAlpha(0.3);
        }
    }

    revealSuspect(slot) {
        slot.complete = true;
        slot.scanned = 100;

        slot.drawBox('success');
        slot.print.setTint(GameConfig.PALETTE.LOGIC.SUCCESS);
        this.tweens.add({
            targets: slot.print,
            alpha: 0.3,
            duration: 300
        });

        slot.infoText.setVisible(true);
        slot.infoText.setText("MATCH CONFIRMED").setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);
        slot.nameText.setVisible(true);
        slot.nameText.setText(Puzzle6.nameOf(slot.data));
        slot.data.isIdentified = true;

        const allDone = this.suspectsData.every(s => s.isIdentified);
        if (allDone) {
            Puzzle6.SESSION_DATA.completed = true;
            const names = this.suspectsData.map((s) => Puzzle6.nameOf(s)).join(', ');
            CaseFile.solve('P6', `Prints on the knife belong to: ${names}`);
            this.instructionText.setText("ALL SUBJECTS IDENTIFIED. CASE FILE UPDATED.");
            this.instructionText.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);
            if (this.scanner) this.scanner.setVisible(false);
            this.input.setDefaultCursor('default');
        }
    }
}

window.Puzzle6 = Puzzle6;