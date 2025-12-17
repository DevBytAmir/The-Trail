/**
 * @class Puzzle2
 * @extends Phaser.Scene
 *
 * @summary
 * Boarding Pass Assembly Puzzle.
 * Visuals updated to match specific "Gold Header" design.
 * Features:
 * - Uses specific passenger list from JSON.
 * - Session Persistence (Remembers Passenger & Solved State).
 * - Removed Hint Button.
 * - Removed Reset Button.
 * - Displays Fingerprint ID (first 6 chars) on pass.
 */

class Puzzle2 extends Phaser.Scene {
    static SESSION_DATA = null;

    constructor() {
        super(GameConfig.SCENES.PUZZLES.P2);
        this.pieceWidth = 500;
        this.pieceHeights = [70, 80, 80, 80];
        this.cornerRadius = 20;

        this.panelWidth = 1200;
        this.panelHeight = 720;
        this.footerHeight = 70;

        this.pieces = [];
        this.frameZone = null;
        this.frameGraphics = null;
        this.isComplete = false;
        this.currentPassenger = null;
        this.pausedScenes = [];

        this.noise = null;
        this.bgGraphics = null;
    }

    create(data) {
        this.pieces = [];
        this.isComplete = false;
        this.pausedScenes = [];

        this.scene.manager.getScenes(false).forEach(s => {
            if (s.scene.key !== this.scene.key && s.scene.isActive()) {
                s.scene.pause();
                this.pausedScenes.push(s.scene.key);
            }
        });

        this.input.keyboard.enabled = true;
        this.input.topOnly = true;

        this.initializeSession();
        this.currentPassenger = Puzzle2.SESSION_DATA.passenger;

        this.updatePanelBounds();

        this.createBackground();
        this.createUI();
        this.createAssemblyFrame();
        this.createPieces();

        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "SYSTEM STATUS:\nReattach boarding pass fragments to verify passenger.",
            {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: '16px',
                color: GameConfig.PALETTE.TEXT.MUTED,
            }
        ).setDepth(10);

        if (Puzzle2.SESSION_DATA.completed) {
            this.restoreSolvedState();
        }

        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);

        PuzzleUtils.addSafeResizeListener(this, (gameSize) => {
            this.updatePanelBounds();
            this.rebuildBackground(gameSize.width, gameSize.height);
            this.repositionUI();
            this.repositionFrame();
        });
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave)) {
            PuzzleUtils.handleClose(this, this.pausedScenes);
        }
    }

    initializeSession() {
        if (!Puzzle2.SESSION_DATA) {

            const session = window.SessionManager?.getSessionData?.();
            const missing = session?.boardingPasses?.find(bp => bp.is_missing);

            if (!missing) {
                console.warn("[Puzzle2] No missing boarding pass found. Using fallback passenger.");
                return;
            }

            const passenger = {
                name: missing.name,
                id: missing.fingerprint.substring(0, 6).toUpperCase(),
                seat: missing.seat,
                flight: missing.flight,
                gate: missing.gate,
                time: missing.time,
                origin: missing.origin,
                dest: missing.dest
            };

            Puzzle2.SESSION_DATA = {
                passenger,
                completed: false,
                boardingPassId: missing.id
            };

            console.log("[Puzzle2] Loaded missing passenger:", passenger);
        }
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

        this.grid = this.add.grid(this.scale.width/2, this.scale.height/2, this.panelWidth, this.panelHeight, 50, 50, GameConfig.PALETTE.BACKGROUND.DEFAULT, 0, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 0.1);
        this.noise = this.add.rectangle(this.scale.width/2, this.scale.height/2, this.panelWidth, this.panelHeight, 0xffffff, 0.03).setBlendMode(Phaser.BlendModes.ADD);

        this.time.addEvent({ delay: 80, loop: true, callback: () => { if(this.noise && this.noise.scene) this.noise.setAlpha(Phaser.Math.FloatBetween(0.01, 0.04)); }});
    }

    rebuildBackground(w, h) {
        if (this.bgGraphics) {
            this.bgGraphics.clear();
            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.OVERLAY, 0.5).fillRect(0, 0, w, h)
                .setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 16;
            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.DEFAULT, 1).fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r)
                .lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY, 1).strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);
            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 0.3).fillCircle(w/2, h/2, this.panelHeight * 0.6);
        }
        if(this.noise && this.noise.scene) this.noise.setPosition(w/2, h/2);
        if(this.grid && this.grid.scene) this.grid.setPosition(w/2, h/2);
    }

    createUI() {
        this.footerContainer = this.add.container(0, 0);
        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT).setOrigin(0.5);
        const btnY = this.footerHeight / 2;

        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());

        this.footerContainer.add([this.footerDivider, this.btnClose]).setDepth(100);
        this.repositionUI();
    }

    createButton(label, x, y, callback) {
        const btn = this.add.container(x, y);
        const w = 130, h = 40, r = 10;
        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor = mode==='hover'?GameConfig.PALETTE.BUTTON.FILL.HOVER:mode==='down'?GameConfig.PALETTE.BUTTON.FILL.DOWN:GameConfig.PALETTE.BUTTON.FILL.DEFAULT;
            let lineColor = mode==='hover'?GameConfig.PALETTE.BUTTON.BORDER.COLOR_HOVER:mode==='down'?GameConfig.PALETTE.BUTTON.BORDER.COLOR_DOWN:GameConfig.PALETTE.BUTTON.BORDER.COLOR_DEFAULT;
            bg.fillStyle(fillColor, 1).lineStyle(2, lineColor).strokeRoundedRect(-w/2, -h/2, w, h, r).fillRoundedRect(-w/2, -h/2, w, h, r);
        };
        drawBtn('default');
        const text = this.add.text(0, 0, label, { fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', fontStyle: 'bold', color: '#FFF' }).setOrigin(0.5);

        btn.add([bg, text]).setSize(w, h).setInteractive({ useHandCursor: true });
        btn.on('pointerover', () => { drawBtn('hover'); text.setColor(GameConfig.PALETTE.BUTTON.TEXT.HOVER); })
            .on('pointerout', () => { drawBtn('default'); text.setColor(GameConfig.PALETTE.BUTTON.TEXT.DEFAULT); })
            .on('pointerdown', () => { drawBtn('down'); this.time.delayedCall(100, () => callback()); })
            .on('pointerup', () => drawBtn('hover'));
        return btn;
    }

    repositionUI() {
        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);
        this.btnClose.x = 0;

        if(this.footerDivider) this.footerDivider.setPosition(0, 0);
    }

    createAssemblyFrame() {
        const totalH = this.pieceHeights.reduce((a, b) => a + b, 0);
        this.frameGraphics = this.add.graphics();
        this.frameZone = this.add.zone(0, 0, this.pieceWidth + 20, totalH + 20);
        this.frameLabel = this.add.text(0, 0, "BOARDING PASS SCANNER", { fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', color: GameConfig.PALETTE.TEXT.TITLE }).setOrigin(0.5);
        this.repositionFrame();
    }

    repositionFrame() {
        const panelCenterX = this.scale.width / 2;
        const panelCenterY = this.panelY + (this.panelHeight / 2) - (this.footerHeight / 2);
        this.frameZone.setPosition(panelCenterX, panelCenterY);
        this.frameGraphics.setPosition(0, 0);

        const x = this.frameZone.x - this.frameZone.width/2;
        const y = this.frameZone.y - this.frameZone.height/2;
        const w = this.frameZone.width;
        const h = this.frameZone.height;
        const r = this.cornerRadius;

        this.frameGraphics.clear();

        if (this.isComplete) {
            this.frameGraphics.lineStyle(4, GameConfig.PALETTE.LOGIC.SUCCESS);
            this.frameGraphics.strokeRoundedRect(x, y, w, h, r);
        } else {
            this.frameGraphics.lineStyle(2, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
            const len = 30;
            this.frameGraphics.beginPath();
            this.frameGraphics.arc(x + r, y + r, r, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(270));
            this.frameGraphics.moveTo(x + r, y).lineTo(x + r + len, y);
            this.frameGraphics.moveTo(x, y + r).lineTo(x, y + r + len);
            this.frameGraphics.strokePath();

            this.frameGraphics.beginPath();
            this.frameGraphics.arc(x + w - r, y + r, r, Phaser.Math.DegToRad(270), Phaser.Math.DegToRad(360));
            this.frameGraphics.moveTo(x + w - r, y).lineTo(x + w - r - len, y);
            this.frameGraphics.moveTo(x + w, y + r).lineTo(x + w, y + r + len);
            this.frameGraphics.strokePath();

            this.frameGraphics.beginPath();
            this.frameGraphics.arc(x + w - r, y + h - r, r, Phaser.Math.DegToRad(0), Phaser.Math.DegToRad(90));
            this.frameGraphics.moveTo(x + w - r, y + h).lineTo(x + w - r - len, y + h);
            this.frameGraphics.moveTo(x + w, y + h - r).lineTo(x + w, y + h - r - len);
            this.frameGraphics.strokePath();

            this.frameGraphics.beginPath();
            this.frameGraphics.arc(x + r, y + h - r, r, Phaser.Math.DegToRad(90), Phaser.Math.DegToRad(180));
            this.frameGraphics.moveTo(x + r, y + h).lineTo(x + r + len, y + h);
            this.frameGraphics.moveTo(x, y + h - r).lineTo(x, y + h - r - len);
            this.frameGraphics.strokePath();
        }
        this.frameLabel.setPosition(panelCenterX, y - 25);
        this.updatePieceTargets(panelCenterX, y + 10);
    }

    updatePieceTargets(centerX, topY) {
        let currentY = topY;
        this.pieces.forEach((p, index) => {
            p.targetX = centerX;
            p.targetY = currentY + (this.pieceHeights[index] / 2);
            currentY += this.pieceHeights[index];
            if(p.isLocked) { p.dom.x = p.targetX; p.dom.y = p.targetY; }
        });
    }

    createPieces() {
        const m = this.currentPassenger;

        const cr = this.cornerRadius;
        const definitions = [
            { type: 'header',    h: this.pieceHeights[0], r: { tl: cr, tr: cr, bl: 0, br: 0 } },
            { type: 'passenger', h: this.pieceHeights[1], r: { tl: 0, tr: 0, bl: 0, br: 0 } },
            { type: 'route',     h: this.pieceHeights[2], r: { tl: 0, tr: 0, bl: 0, br: 0 } },
            { type: 'footer',    h: this.pieceHeights[3], r: { tl: 0, tr: 0, bl: cr, br: cr } }
        ];

        definitions.forEach((def, index) => {
            const side = Phaser.Math.Between(0, 1);
            let startX = side === 0 ? Phaser.Math.Between(this.panelX + 100, this.panelX + 300) : Phaser.Math.Between(this.panelX + this.panelWidth - 300, this.panelX + this.panelWidth - 100);
            const startY = Phaser.Math.Between(this.panelY + 100, this.panelY + this.panelHeight - 200);

            const container = this.add.container(startX, startY);

            const isHeader = def.type === 'header';
            const bgColor = isHeader ? GameConfig.PALETTE.ACCENTS.PRIMARY : 0x171720;
            const borderColor = isHeader ? GameConfig.PALETTE.ACCENTS.PRIMARY : GameConfig.PALETTE.INTERNAL_HIGHLIGHT;

            const shadow = this.add.graphics();
            shadow.fillStyle(0x000000, 0.5);
            shadow.fillRoundedRect(-this.pieceWidth/2 + 4, -def.h/2 + 4, this.pieceWidth, def.h, def.r);
            container.add(shadow);

            const bg = this.add.graphics();
            bg.fillStyle(bgColor, 1);
            bg.lineStyle(1, borderColor);
            bg.fillRoundedRect(-this.pieceWidth/2, -def.h/2, this.pieceWidth, def.h, def.r);
            bg.strokeRoundedRect(-this.pieceWidth/2, -def.h/2, this.pieceWidth, def.h, def.r);
            container.add(bg);

            this.addContentToPiece(container, def.type, m);
            container.setSize(this.pieceWidth, def.h).setInteractive({ draggable: true });

            const pieceData = { id: index, dom: container, targetX: 0, targetY: 0, isLocked: false, bgGraphic: bg, def: def, bgColor: bgColor };

            container.on('dragstart', () => {
                if (pieceData.isLocked) return;
                this.children.bringToTop(container);
                bg.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY).strokeRoundedRect(-this.pieceWidth/2, -def.h/2, this.pieceWidth, def.h, def.r);
            });
            container.on('drag', (pointer, dragX, dragY) => { if (!pieceData.isLocked) { container.x = dragX; container.y = dragY; }});
            container.on('dragend', () => {
                if (!pieceData.isLocked) {
                    bg.lineStyle(1, borderColor).strokeRoundedRect(-this.pieceWidth/2, -def.h/2, this.pieceWidth, def.h, def.r);
                    this.checkSnap(pieceData);
                }
            });
            this.pieces.push(pieceData);
        });
        this.repositionFrame();
    }

    addContentToPiece(container, type, m) {
        const w = this.pieceWidth;
        const left = -w/2 + 30;
        const right = w/2 - 30;

        if (type === 'header') {
            container.add(this.add.text(left, 0, "BOARDING PASS", {
                fontFamily: 'Arial', fontSize: '24px', fontStyle: '900', color: GameConfig.PALETTE.TEXT.BLACK
            }).setOrigin(0, 0.5));

            container.add(this.add.text(right, 0, m.flight, {
                fontFamily: 'Arial', fontSize: '24px', fontStyle: '900', color: GameConfig.PALETTE.TEXT.BLACK
            }).setOrigin(1, 0.5));
        }
        else if (type === 'passenger') {
            this.addLabelVal(container, left, -15, "PASSENGER NAME", 10, GameConfig.PALETTE.TEXT.MUTED);
            this.addLabelVal(container, left, 15, m.name, 26, GameConfig.PALETTE.TEXT.PRIMARY, true);

            this.addLabelVal(container, right, -15, "PASSENGER ID", 10, GameConfig.PALETTE.TEXT.MUTED, false, 1);
            this.addLabelVal(container, right, 15, m.id, 26, GameConfig.PALETTE.TEXT.PRIMARY, true, 1);
        }
        else if (type === 'route') {
            this.addLabelVal(container, left, -15, "ORIGIN", 10, GameConfig.PALETTE.TEXT.MUTED);
            this.addLabelVal(container, left, 15, m.origin, 24, GameConfig.PALETTE.TEXT.PRIMARY, true);

            const arrowX = left + 120;
            container.add(this.add.text(arrowX, 15, "►", { fontSize: '14px', color: '#555' }).setOrigin(0.5));

            const destX = arrowX + 50;
            this.addLabelVal(container, destX, -15, "DESTINATION", 10, GameConfig.PALETTE.TEXT.MUTED);
            this.addLabelVal(container, destX, 15, m.dest, 24, GameConfig.PALETTE.TEXT.PRIMARY, true);

            this.addLabelVal(container, right, -15, "GATE", 10, GameConfig.PALETTE.TEXT.MUTED, false, 1);
            this.addLabelVal(container, right, 15, m.gate, 24, GameConfig.PALETTE.TEXT.PRIMARY, true, 1);
        }
        else if (type === 'footer') {
            this.addLabelVal(container, left, -15, "BOARDING TIME", 10, GameConfig.PALETTE.TEXT.MUTED);
            this.addLabelVal(container, left, 15, m.time, 24, GameConfig.PALETTE.TEXT.PRIMARY, true);

            this.addLabelVal(container, right, -15, "SEAT", 10, GameConfig.PALETTE.TEXT.MUTED, false, 1);
            this.addLabelVal(container, right, 15, m.seat, 24, GameConfig.PALETTE.TEXT.PRIMARY, true, 1);
        }
    }

    addLabelVal(c, x, y, txt, size, color, bold=false, align=0) {
        c.add(this.add.text(x, y, txt, {
            fontFamily: 'Arial',
            fontSize: `${size}px`,
            color: color,
            fontStyle: bold ? 'bold' : 'normal'
        }).setOrigin(align, 0.5));
    }

    checkSnap(piece) {
        const dist = Phaser.Math.Distance.Between(piece.dom.x, piece.dom.y, piece.targetX, piece.targetY);
        if (dist < 50) {
            piece.isLocked = true;
            piece.dom.disableInteractive();
            this.tweens.add({
                targets: piece.dom, x: piece.targetX, y: piece.targetY, duration: 200, ease: 'Back.out',
                onComplete: () => {
                    this.checkWinCondition();
                }
            });
        }
    }

    checkWinCondition() {
        if (this.pieces.every(p => p.isLocked)) {
            this.isComplete = true;
            Puzzle2.SESSION_DATA.completed = true;
            const session = window.SessionManager?.getSessionData?.();
            if (session) {
                const bp = session.boardingPasses?.find(
                    b => b.id === Puzzle2.SESSION_DATA.boardingPassId
                );
                if (bp) {
                    bp.is_missing = false;
                    console.log("[Puzzle2] Verified missing passenger:", bp.name);
                }
            }

            const gw = this.frameZone.width;
            const gh = this.frameZone.height;
            const r = this.cornerRadius;

            this.frameGraphics.clear().lineStyle(4, GameConfig.PALETTE.LOGIC.SUCCESS)
                .strokeRoundedRect(this.frameZone.x - gw/2, this.frameZone.y - gh/2, gw, gh, r);

            this.instructionText.setText(`[SUCCESS] BOARDING PASS FOR ${this.currentPassenger.name} VERIFIED`);
            this.instructionText.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);
        }
    }

    restoreSolvedState() {
        this.isComplete = true;
        this.pieces.forEach(p => {
            p.isLocked = true;
            p.dom.disableInteractive();
            p.dom.x = p.targetX;
            p.dom.y = p.targetY;
        });
        this.repositionFrame();
        this.instructionText.setText(`[SUCCESS] BOARDING PASS FOR ${this.currentPassenger.name} VERIFIED`);
        this.instructionText.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);
    }
}

window.Puzzle2 = Puzzle2;