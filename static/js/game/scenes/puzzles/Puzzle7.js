/**
 * @class Puzzle7
 * @extends Phaser.Scene
 *
 * @summary
 * Crime Scene Seat Selector (Plane Interior).
 * Matches Unified Dark Panel style of Puzzle1.
 * * Mechanics:
 * - Top-down view of plane.
 * - One seat glows (pulsating).
 * - Player clicks seat -> turns Solid Red -> Reveals Seat Number.
 */

class Puzzle7 extends Phaser.Scene {
    static SESSION_DATA = null;

    #THEME_P8 = {
        BACKGROUND: {
            DEFAULT: 0x0c0c10,
            CONTAINER: 0x171720,
            OVERLAY: 0x000000
        },
        ACCENTS: {
            PRIMARY: 0xFFB74D,
            SECONDARY: 0x5DADE2,
            ALERT: 0xFF4444
        },
        STROKE: 0x000000,
        INTERNAL_HIGHLIGHT: 0x333340,
        TEXT: {
            TITLE: '#FFB74D',
            PRIMARY: '#FFFFFF',
            MUTED: '#e5e5e5ff',
            ALERT: '#FF4444'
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
            SUCCESS: 0xFF4444,
            SUCCESS_STR: '#FF4444'
        }
    };

    constructor() {
        super("Puzzle7");
        this.seatSize = 40;
        this.seatGap = 8;
        this.aisleGap = 50;

        this.panelWidth = 1000;
        this.panelHeight = 700;

        this.pausedScenes = [];
        this.seats = [];
        this.targetSeatData = null;
        this.isSolved = false;

        this.noise = null;
        this.bgGraphics = null;
        this.fuselageContainer = null;
    }

    create(data) {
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

        this.seats = [];
        this.isSolved = false;
        this.createBackground();
        this.createUI();

        this.generateSessionData();
        this.createPlaneInterior();

        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "BIO-SCAN ACTIVE: Locate the glowing seat to identify the crime scene.",
            {
                fontFamily: this.#THEME_P8.FONT,
                fontSize: '16px',
                color: this.#THEME_P8.TEXT.MUTED,
            }
        ).setDepth(10);

        if (Puzzle7.SESSION_DATA && Puzzle7.SESSION_DATA.completed) {
            this.restoreSolvedState();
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
            50, 50, this.#THEME_P8.BACKGROUND.DEFAULT, 0, this.#THEME_P8.INTERNAL_HIGHLIGHT, 0.1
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
            this.bgGraphics.fillStyle(this.#THEME_P8.BACKGROUND.OVERLAY, 0.75);
            this.bgGraphics.fillRect(0, 0, w, h);
            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
            const r = 16;
            this.bgGraphics.fillStyle(this.#THEME_P8.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, this.#THEME_P8.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);
        }

        if(this.grid && this.grid.scene) this.grid.setPosition(w/2, h/2);
        if(this.noise && this.noise.scene) this.noise.setPosition(w/2, h/2);
    }

    createUI() {
        this.footerHeight = 70;
        this.footerContainer = this.add.container(0, 0);

        const lineY = 0;
        this.footerDivider = this.add.rectangle(0, lineY, this.panelWidth, 1, this.#THEME_P8.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;
        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());

        this.footerContainer.add([this.footerDivider, this.btnClose]);
        this.footerContainer.setDepth(100);

        this.repositionUI();
    }

    createButton(label, x, y, callback) {
        const btn = this.add.container(x, y);
        const w = 130; const h = 40; const r = 10;
        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor = (mode === 'hover') ? this.#THEME_P8.BUTTON.FILL.HOVER : (mode === 'down' ? this.#THEME_P8.BUTTON.FILL.DOWN : this.#THEME_P8.BUTTON.FILL.DEFAULT);
            let lineColor = (mode === 'hover') ? this.#THEME_P8.BUTTON.BORDER.COLOR_HOVER : this.#THEME_P8.BUTTON.BORDER.COLOR_DEFAULT;
            let alpha = (mode === 'down') ? 0.4 : 1;
            bg.fillStyle(fillColor, alpha);
            bg.lineStyle(2, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };
        drawBtn('default');

        const text = this.add.text(0, 0, label, {
            fontFamily: this.#THEME_P8.FONT, fontSize: '14px', fontStyle: 'bold', color: '#FFFFFF'
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => { drawBtn('hover'); this.tweens.add({ targets: btn, scale: 1.02, duration: 100 }); });
        btn.on('pointerout', () => { drawBtn('default'); this.tweens.add({ targets: btn, scale: 1, duration: 100 }); });
        btn.on('pointerdown', () => { drawBtn('down'); this.tweens.add({ targets: btn, scale: 0.98, duration: 50 }); this.time.delayedCall(100, callback); });
        btn.on('pointerup', () => { drawBtn('hover'); });

        return btn;
    }

    repositionUI() {
        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);
    }

    generateSessionData() {
        const rows = 10;
        const seatLetters = ['A', 'B', 'C', 'D'];

        if (Puzzle7.SESSION_DATA) {
            this.targetSeatId = Puzzle7.SESSION_DATA.targetSeatId;
        } else {
            const r = Phaser.Math.Between(1, rows);
            const l = Phaser.Math.RND.pick(seatLetters);
            this.targetSeatId = `${r < 10 ? '0'+r : r}${l}`;

            Puzzle7.SESSION_DATA = {
                targetSeatId: this.targetSeatId,
                completed: false
            };
        }
    }

    createPlaneInterior() {
        this.fuselageContainer = this.add.container(this.scale.width/2, this.panelY + (this.panelHeight * 0.45));
        const numRows = 10;
        const seatsPerSide = 2;
        const rowHeight = this.seatSize + this.seatGap;
        const sideWidth = (this.seatSize * seatsPerSide) + (this.seatGap * (seatsPerSide-1));
        const totalPlaneWidth = (sideWidth * 2) + this.aisleGap + 60;
        const totalPlaneHeight = (numRows * rowHeight) + 100;

        const hull = this.add.graphics();
        hull.fillStyle(0x22222a, 1);
        hull.lineStyle(4, this.#THEME_P8.INTERNAL_HIGHLIGHT, 1);

        hull.fillRoundedRect(-totalPlaneWidth/2, -totalPlaneHeight/2, totalPlaneWidth, totalPlaneHeight, 80);
        hull.strokeRoundedRect(-totalPlaneWidth/2, -totalPlaneHeight/2, totalPlaneWidth, totalPlaneHeight, 80);

        hull.fillStyle(0x111115, 1);
        hull.fillRoundedRect(-totalPlaneWidth/2 + 20, -totalPlaneHeight/2 - 20, totalPlaneWidth - 40, 40, 10);

        this.fuselageContainer.add(hull);

        const startY = -(numRows * rowHeight) / 2 + (rowHeight/2) + 20;
        const leftStartX = -this.aisleGap/2 - this.seatSize/2;
        const rightStartX = this.aisleGap/2 + this.seatSize/2;

        const letters = ['A', 'B', 'C', 'D'];

        for(let r = 1; r <= numRows; r++) {
            let y = startY + ((r-1) * rowHeight);
            this.createSingleSeat(r, 'A', -this.aisleGap/2 - this.seatSize - this.seatGap - this.seatSize/2, y);
            this.createSingleSeat(r, 'B', -this.aisleGap/2 - this.seatSize/2, y);
            this.createSingleSeat(r, 'C', this.aisleGap/2 + this.seatSize/2, y);
            this.createSingleSeat(r, 'D', this.aisleGap/2 + this.seatSize + this.seatGap + this.seatSize/2, y);
        }
    }

    createSingleSeat(rowNum, letter, x, y) {
        const id = `${rowNum < 10 ? '0'+rowNum : rowNum}${letter}`;
        const isTarget = (id === this.targetSeatId);

        const seatCont = this.add.container(x, y);
        seatCont.setSize(this.seatSize, this.seatSize);
        const base = this.add.graphics();
        const highlight = this.add.graphics();

        base.fillStyle(0x2A2A38, 1);
        base.lineStyle(2, this.#THEME_P8.INTERNAL_HIGHLIGHT);
        base.fillRoundedRect(-this.seatSize/2, -this.seatSize/2, this.seatSize, this.seatSize, 8);
        base.strokeRoundedRect(-this.seatSize/2, -this.seatSize/2, this.seatSize, this.seatSize, 8);

        base.fillStyle(0x111111, 0.5);
        base.fillRect(-this.seatSize/2 + 4, -this.seatSize/2 + 2, this.seatSize - 8, 6);

        seatCont.add([base, highlight]);
        this.fuselageContainer.add(seatCont);

        const seatObj = { id, container: seatCont, base, highlight, isTarget, solved: false };
        this.seats.push(seatObj);

        if (isTarget && !this.isSolved) {
            this.setupGlowingEffect(seatObj);
        }

        seatCont.setInteractive({ useHandCursor: true });

        seatCont.on('pointerover', () => {
            if (this.isSolved) return;
            highlight.clear();
            highlight.lineStyle(2, this.#THEME_P8.ACCENTS.SECONDARY, 1);
            highlight.strokeRoundedRect(-this.seatSize/2, -this.seatSize/2, this.seatSize, this.seatSize, 8);
        });

        seatCont.on('pointerout', () => {
            if (this.isSolved) return;
            if (!isTarget) highlight.clear();
        });

        seatCont.on('pointerdown', () => {
            this.handleSeatSelect(seatObj);
        });
    }

    setupGlowingEffect(seatObj) {
        seatObj.glowTween = this.tweens.addCounter({
            from: 0,
            to: 100,
            duration: 800,
            yoyo: true,
            repeat: -1,
            onUpdate: (tween) => {
                if (seatObj.solved) return;

                const val = tween.getValue();
                const alpha = Phaser.Math.Interpolation.Linear([0.1, 0.6], val/100);

                seatObj.highlight.clear();
                seatObj.highlight.fillStyle(this.#THEME_P8.ACCENTS.ALERT, alpha);
                seatObj.highlight.fillRoundedRect(-this.seatSize/2, -this.seatSize/2, this.seatSize, this.seatSize, 8);

                seatObj.highlight.lineStyle(2, this.#THEME_P8.ACCENTS.ALERT, alpha + 0.2);
                seatObj.highlight.strokeRoundedRect(-this.seatSize/2, -this.seatSize/2, this.seatSize, this.seatSize, 8);
            }
        });
    }

    handleSeatSelect(seatObj) {
        if (this.isSolved) return;

        if (seatObj.isTarget) {
            this.onSolved(seatObj);
        } else {
            this.cameras.main.shake(100, 0.005);
            seatObj.highlight.clear();
            seatObj.highlight.lineStyle(2, this.#THEME_P8.LOGIC.SUCCESS, 1);
        }
    }

    onSolved(seatObj) {
        this.isSolved = true;
        seatObj.solved = true;

        if (seatObj.glowTween) seatObj.glowTween.stop();
        seatObj.highlight.clear();
        seatObj.highlight.fillStyle(this.#THEME_P8.ACCENTS.ALERT, 1);
        seatObj.highlight.lineStyle(2, 0xffffff, 1);
        seatObj.highlight.fillRoundedRect(-this.seatSize/2, -this.seatSize/2, this.seatSize, this.seatSize, 8);
        seatObj.highlight.strokeRoundedRect(-this.seatSize/2, -this.seatSize/2, this.seatSize, this.seatSize, 8);

        const text = this.add.text(0, 0, seatObj.id, {
            fontFamily: this.#THEME_P8.FONT,
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#FFFFFF'
        }).setOrigin(0.5);
        seatObj.container.add(text);

        this.instructionText.setText(`MATCH CONFIRMED: Homicide detected at Seat ${seatObj.id}.`);
        this.instructionText.setColor(this.#THEME_P8.TEXT.ALERT);

        if (Puzzle7.SESSION_DATA) {
            Puzzle7.SESSION_DATA.completed = true;
        }

        this.seats.forEach(s => {
            s.container.disableInteractive();
            if(s !== seatObj) s.container.setAlpha(0.3);
        });
    }

    restoreSolvedState() {
        const target = this.seats.find(s => s.id === this.targetSeatId);
        if (target) {
            this.onSolved(target);
        }
    }
}

/**
 * Expose `Puzzle7` globally.
 * @global
 * @type {typeof Puzzle7}
 */
window.Puzzle7 = Puzzle7;