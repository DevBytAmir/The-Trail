/**
 * @class Puzzle1
 * @extends Phaser.Scene
 *
 * @summary
 * CCTV Timeline Reconstruction Puzzle.
 * Visuals updated to match Unified Dark Panel style.
 * Updates:
 * - Removed CAM-ID numbers from clips (Hidden Information).
 * - Added Session Persistence (Remembers Solved State).
 */

class Puzzle1 extends Phaser.Scene {
    static SESSION_DATA = null;

    #THEME_P1 = {
        BACKGROUND: {
            DEFAULT: 0x0c0c10,
            CONTAINER: 0x171720,
            OVERLAY: 0x000000
        },
        ACCENTS: {
            PRIMARY: 0xFFB74D,   // Orange
            SECONDARY: 0x5DADE2  // Blue
        },
        STROKE: 0x000000,
        INTERNAL_HIGHLIGHT: 0x333340,
        TEXT: {
            TITLE: '#FFB74D',
            PRIMARY: '#FFFFFF',
            MUTED: '#e5e5e5ff'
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

    constructor() {
        super('Puzzle1');
        this.clipWidth = 140;
        this.clipHeight = 70;
        this.gap = 10;
        this.footerHeight = 70;

        this.panelWidth = 900;
        this.panelHeight = 550;

        this.clips = [];
        this.slots = [];
        this.slotted = [];
        this.pausedScenes = [];

        this.noise = null;
        this.bgGraphics = null;
    }

    create(data) {
        this.difficulty = (data && data.difficulty) || 1;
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

        this.slotted = [];
        this.slots = [];
        this.clips = [];
        this.noise = null;

        this.createBackground();
        this.createUI();
        this.generateClipData();
        this.createTimelineSlots();
        this.createClipObjects();
        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "SYSTEM STATUS:\nDrag timeline fragments to chronological slots.",
            {
                fontFamily: this.#THEME_P1.FONT,
                fontSize: '16px',
                color: this.#THEME_P1.TEXT.MUTED,
                padding: { x: 0, y: 0 },
            }
        ).setDepth(10);

        if (Puzzle1.SESSION_DATA && Puzzle1.SESSION_DATA.completed) {
            this.restoreSolvedState();
        }

        this.scale.on('resize', (gameSize) => {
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
            50, 50, this.#THEME_P1.BACKGROUND.DEFAULT, 0, this.#THEME_P1.INTERNAL_HIGHLIGHT, 0.1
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
            this.bgGraphics.fillStyle(this.#THEME_P1.BACKGROUND.OVERLAY, 0.5);
            this.bgGraphics.fillRect(0, 0, w, h);

            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 16;
            this.bgGraphics.fillStyle(this.#THEME_P1.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, this.#THEME_P1.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.fillStyle(this.#THEME_P1.BACKGROUND.CONTAINER, 0.3);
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

        const lineY = 0;
        this.footerDivider = this.add.rectangle(0, lineY, this.panelWidth, 1, this.#THEME_P1.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;
        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());
        this.btnValidate = this.createButton("EXECUTE", 0, btnY, () => this.validate());

        this.footerContainer.add([this.footerDivider, this.btnClose, this.btnValidate]);
        this.footerContainer.setDepth(100);

        this.repositionUI();
    }

    createButton(label, x, y, callback) {
        const btn = this.add.container(x, y);
        const w = 130;
        const h = 40;
        const r = this.#THEME_P1.BUTTON.RADIUS;

        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor, lineColor, lineWidth, alpha;

            if (mode === 'hover') {
                fillColor = this.#THEME_P1.BUTTON.FILL.HOVER;
                lineColor = this.#THEME_P1.BUTTON.BORDER.COLOR_HOVER;
                lineWidth = this.#THEME_P1.BUTTON.BORDER.WIDTH_HOVER;
                alpha = this.#THEME_P1.BUTTON.FILL.ALPHA_DEFAULT;
            } else if (mode === 'down') {
                fillColor = this.#THEME_P1.BUTTON.FILL.DOWN;
                lineColor = this.#THEME_P1.BUTTON.BORDER.COLOR_DOWN;
                lineWidth = this.#THEME_P1.BUTTON.BORDER.WIDTH_DOWN;
                alpha = this.#THEME_P1.BUTTON.FILL.ALPHA_DOWN;
            } else {
                fillColor = this.#THEME_P1.BUTTON.FILL.DEFAULT;
                lineColor = this.#THEME_P1.BUTTON.BORDER.COLOR_DEFAULT;
                lineWidth = this.#THEME_P1.BUTTON.BORDER.WIDTH_DEFAULT;
                alpha = this.#THEME_P1.BUTTON.FILL.ALPHA_DEFAULT;
            }

            bg.fillStyle(fillColor, alpha);
            bg.lineStyle(lineWidth, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };

        drawBtn('default');

        const text = this.add.text(0, 0, label, {
            fontFamily: this.#THEME_P1.FONT,
            fontSize: '14px',
            fontStyle: 'bold',
            color: this.#THEME_P1.BUTTON.TEXT.DEFAULT
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            drawBtn('hover');
            text.setColor(this.#THEME_P1.BUTTON.TEXT.HOVER);
            this.tweens.add({ targets: btn, scale: this.#THEME_P1.BUTTON.SCALE_HOVER, duration: 100 });
        });

        btn.on('pointerout', () => {
            drawBtn('default');
            text.setColor(this.#THEME_P1.BUTTON.TEXT.DEFAULT);
            this.tweens.add({ targets: btn, scale: 1, duration: 100 });
        });

        btn.on('pointerdown', () => {
            drawBtn('down');
            this.tweens.add({ targets: btn, scale: this.#THEME_P1.BUTTON.SCALE_DOWN, duration: 50 });

            this.time.delayedCall(100, () => {
                if(callback) callback();
            });
        });

        btn.on('pointerup', () => {
            drawBtn('hover');
            this.tweens.add({ targets: btn, scale: this.#THEME_P1.BUTTON.SCALE_HOVER, duration: 50 });
        });

        return btn;
    }

    repositionUI() {
        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);

        const spacing = 80;
        this.btnClose.x = -spacing;
        this.btnValidate.x = spacing;

        if(this.footerDivider) {
            this.footerDivider.setPosition(0, 0);
        }
    }

    generateClipData() {
        const totalClips = 5;

        if (Puzzle1.SESSION_DATA !== null) {
            this.correctOrder = [...Puzzle1.SESSION_DATA.correctOrder];
            this.clipsData = Phaser.Utils.Array.Shuffle([...Puzzle1.SESSION_DATA.clipsData]);
            this.slotted = new Array(totalClips).fill(null);
            return;
        }

        const generatedClips = [];
        let currentH = Phaser.Math.Between(0, 23);
        let currentM = Phaser.Math.Between(0, 50);
        let currentS = Phaser.Math.Between(0, 59);

        for (let i = 0; i < totalClips; i++) {
            let gap = Phaser.Math.Between(15, 90);
            currentS += gap;

            while (currentS >= 60) { currentS -= 60; currentM++; }
            while (currentM >= 60) { currentM -= 60; currentH++; }
            if (currentH >= 24) { currentH = 0; }

            const timeString = this.formatTime(currentH, currentM, currentS);
            generatedClips.push({
                id: (i + 1).toString(),
                timestamp: timeString,
                sequenceIndex: i
            });
        }

        this.correctOrder = [...generatedClips];
        this.clipsData = Phaser.Utils.Array.Shuffle([...generatedClips]);
        this.slotted = new Array(totalClips).fill(null);

        Puzzle1.SESSION_DATA = {
            correctOrder: [...this.correctOrder],
            clipsData: [...generatedClips],
            completed: false
        };
    }

    formatTime(h, m, s) {
        const pad = (n) => n.toString().padStart(2, '0');
        return `${pad(h)}:${pad(m)}:${pad(s)}`;
    }

    createTimelineSlots() {
        const totalSlots = this.clipsData.length;
        const totalW = totalSlots * this.clipWidth + (totalSlots - 1) * this.gap;
        const panelCenterX = this.scale.width / 2;
        const startX = panelCenterX - (totalW / 2) + (this.clipWidth / 2);
        const y = this.panelY + (this.panelHeight * 0.35);

        for (let i = 0; i < totalSlots; i++) {
            const x = startX + i * (this.clipWidth + this.gap);

            const slotZone = this.add.zone(x, y, this.clipWidth, this.clipHeight).setRectangleDropZone(this.clipWidth, this.clipHeight);
            const graphics = this.add.graphics();

            graphics.lineStyle(2, this.#THEME_P1.INTERNAL_HIGHLIGHT, 1);

            const cw = this.clipWidth;
            const ch = this.clipHeight;
            const len = 15;

            const drawBracket = () => {
                graphics.moveTo(x - cw/2, y - ch/2 + len); graphics.lineTo(x - cw/2, y - ch/2); graphics.lineTo(x - cw/2 + len, y - ch/2);
                graphics.moveTo(x + cw/2 - len, y - ch/2); graphics.lineTo(x + cw/2, y - ch/2); graphics.lineTo(x + cw/2, y - ch/2 + len);
                graphics.moveTo(x + cw/2, y + ch/2 - len); graphics.lineTo(x + cw/2, y + ch/2); graphics.lineTo(x + cw/2 - len, y + ch/2);
                graphics.moveTo(x - cw/2 + len, y + ch/2); graphics.lineTo(x - cw/2, y + ch/2); graphics.lineTo(x - cw/2, y + ch/2 - len);
                graphics.strokePath();
            };
            drawBracket();

            graphics.fillStyle(this.#THEME_P1.BACKGROUND.CONTAINER, 0.5);
            graphics.fillRect(x - cw/2 + 4, y - ch/2 + 4, cw - 8, ch - 8);

            this.add.text(x, y, `0${i+1}`, {
                fontFamily: this.#THEME_P1.FONT, fontSize: '20px', color: this.#THEME_P1.INTERNAL_HIGHLIGHT
            }).setOrigin(0.5);

            this.slots.push({
                x: x, y: y, graphics: graphics, zone: slotZone
            });
        }
    }

    createClipObjects() {
        const startY = this.panelY + (this.panelHeight * 0.65);
        const totalW = this.clipsData.length * (this.clipWidth + 10);
        const panelCenterX = this.scale.width / 2;
        const startX = panelCenterX - (totalW / 2) + (this.clipWidth/2);

        this.clipsData.forEach((data, index) => {
            const x = startX + index * (this.clipWidth + 10);

            const container = this.add.container(x, startY);
            container.setSize(this.clipWidth, this.clipHeight);
            container.setInteractive({ draggable: true });

            const shadow = this.add.graphics();
            shadow.fillStyle(0x000000, 0.5);
            shadow.fillRoundedRect(-this.clipWidth/2 + 4, -this.clipHeight/2 + 4, this.clipWidth, this.clipHeight, 4);
            container.add(shadow);

            const bg = this.add.graphics();
            bg.fillStyle(this.#THEME_P1.BACKGROUND.CONTAINER, 1);
            bg.fillRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
            bg.lineStyle(1, this.#THEME_P1.INTERNAL_HIGHLIGHT);
            bg.strokeRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
            container.add(bg);

            const accent = this.add.graphics();
            accent.fillStyle(this.#THEME_P1.ACCENTS.PRIMARY, 1);
            accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);
            container.add(accent);

            const timeText = this.add.text(0, 0, data.timestamp, {
                fontFamily: this.#THEME_P1.FONT, fontSize: '24px', color: this.#THEME_P1.TEXT.PRIMARY
            }).setOrigin(0.5, 0.5);

            container.add([timeText]);

            container.clipData = data;
            container.startX = x;
            container.startY = startY;
            container.visuals = { bg, accent, timeText };

            this.clips.push(container);
            this.enableDragInteraction(container);
        });
    }

    enableDragInteraction(container) {
        container.on('dragstart', () => {
            this.children.bringToTop(container);
            container.setScale(1.05);

            container.visuals.bg.clear();
            container.visuals.bg.fillStyle(this.#THEME_P1.BACKGROUND.CONTAINER, 1);
            container.visuals.bg.fillRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
            container.visuals.bg.lineStyle(2, this.#THEME_P1.ACCENTS.SECONDARY);
            container.visuals.bg.strokeRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
        });

        container.on('drag', (pointer, dragX, dragY) => {
            container.x = dragX;
            container.y = dragY;
        });

        container.on('dragend', () => {
            container.setScale(1);
            this.resetContainerVisuals(container);

            let dropped = false;

            this.slotted.forEach((c, i) => {
                if (c && c.id === container.clipData.id) this.slotted[i] = null;
            });

            this.slots.forEach((slot, index) => {
                const dist = Phaser.Math.Distance.Between(container.x, container.y, slot.x, slot.y);

                if (dist < 80) {
                    dropped = true;
                    this.slotted[index] = container.clipData;

                    this.tweens.add({
                        targets: container,
                        x: slot.x, y: slot.y,
                        duration: 150, ease: 'Sine.easeIn'
                    });
                }
            });

            if (!dropped) {
                this.tweens.add({
                    targets: container,
                    x: container.startX, y: container.startY,
                    duration: 200, ease: 'Back'
                });
            }
        });
    }

    resetContainerVisuals(container) {
        container.visuals.bg.clear();
        container.visuals.bg.fillStyle(this.#THEME_P1.BACKGROUND.CONTAINER, 1);
        container.visuals.bg.fillRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
        container.visuals.bg.lineStyle(1, this.#THEME_P1.INTERNAL_HIGHLIGHT);
        container.visuals.bg.strokeRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
    }

    validate() {
        if (this.slotted.includes(null)) {
            this.instructionText.setText("ERROR: Timeline incomplete. Fill all slots.");
            this.instructionText.setColor(this.#THEME_P1.LOGIC.DANGER_STR);
            this.cameras.main.shake(150, 0.005);
            return;
        }

        const playerOrder = this.slotted.map(c => c.timestamp);
        const correctOrder = this.correctOrder.map(c => c.timestamp);
        const isCorrect = JSON.stringify(playerOrder) === JSON.stringify(correctOrder);

        if (isCorrect) {
            this.onSolved();
        } else {
            this.onFail();
        }
    }

    onFail() {
        this.cameras.main.flash(200, 100, 0, 0);
        this.instructionText.setText("ERROR: Sequence mismatch. Verify timestamps.");
        this.instructionText.setColor(this.#THEME_P1.LOGIC.DANGER_STR);

        this.clips.forEach(c => {
            c.visuals.accent.clear();
            c.visuals.accent.fillStyle(this.#THEME_P1.LOGIC.DANGER, 1);
            c.visuals.accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);

            this.time.delayedCall(500, () => {
                c.visuals.accent.clear();
                c.visuals.accent.fillStyle(this.#THEME_P1.ACCENTS.PRIMARY, 1);
                c.visuals.accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);
            });
        });
    }

    onSolved() {
        if (Puzzle1.SESSION_DATA) {
            Puzzle1.SESSION_DATA.completed = true;
        }

        this.instructionText.setText("SUCCESS: Timeline reconstruction verified.");
        this.instructionText.setColor(this.#THEME_P1.LOGIC.SUCCESS_STR);

        this.clips.forEach(c => {
            c.disableInteractive();

            c.visuals.accent.clear();
            c.visuals.accent.fillStyle(this.#THEME_P1.LOGIC.SUCCESS, 1);
            c.visuals.accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);

            c.visuals.bg.lineStyle(2, this.#THEME_P1.LOGIC.SUCCESS);
            c.visuals.bg.strokeRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
        });

        this.slots.forEach(s => {
            s.graphics.lineStyle(2, this.#THEME_P1.LOGIC.SUCCESS, 1);
            const cw = this.clipWidth;
            const ch = this.clipHeight;
            const len = 15;
            const x = s.x; const y = s.y;

            s.graphics.beginPath();
            s.graphics.moveTo(x - cw/2, y - ch/2 + len); s.graphics.lineTo(x - cw/2, y - ch/2); s.graphics.lineTo(x - cw/2 + len, y - ch/2);
            s.graphics.moveTo(x + cw/2 - len, y - ch/2); s.graphics.lineTo(x + cw/2, y - ch/2); s.graphics.lineTo(x + cw/2, y - ch/2 + len);
            s.graphics.moveTo(x + cw/2, y + ch/2 - len); s.graphics.lineTo(x + cw/2, y + ch/2); s.graphics.lineTo(x + cw/2 - len, y + ch/2);
            s.graphics.moveTo(x - cw/2 + len, y + ch/2); s.graphics.lineTo(x - cw/2, y + ch/2); s.graphics.lineTo(x - cw/2, y + ch/2 - len);
            s.graphics.strokePath();
        });

        this.btnValidate.disableInteractive();
        this.btnValidate.setAlpha(0.5);
    }

    restoreSolvedState() {
        this.correctOrder.forEach((data, index) => {
            const clip = this.clips.find(c => c.clipData.id === data.id);
            const slot = this.slots[index];

            if (clip && slot) {
                clip.x = slot.x;
                clip.y = slot.y;
                this.slotted[index] = clip.clipData;
            }
        });
        this.onSolved();
    }
}

/**
 * Expose `Puzzle1` globally for access across all scenes.
 * @global
 * @type {typeof Puzzle1}
 */
window.Puzzle1 = Puzzle1;