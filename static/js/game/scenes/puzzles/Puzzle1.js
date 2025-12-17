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

    constructor() {
        super(GameConfig.SCENES.PUZZLES.P1);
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
        this.grid = null;
        this.bgGraphics = null;
        this.footerContainer = null;
        this.btnClose = null;
        this.btnValidate = null;
        this.footerDivider = null;

        this.p1Data = { correctOrder: [] };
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

        this.slotted = [];
        this.slots = [];
        this.clips = [];
        this.noise = null;

        const sessionPuzzleData = window.SessionManager.getPuzzleData();
        if (sessionPuzzleData && sessionPuzzleData.P1) {
            this.p1Data = sessionPuzzleData.P1;
            GameUtils.logger.info("[Puzzle1] Loaded P1 data from SessionManager:", this.p1Data);
        } else {
            GameUtils.logger.error("[Puzzle1] Failed to load P1 data from SessionManager. Check SessionManager prepareAndStart.");
            PuzzleUtils.handleClose(this, this.pausedScenes);
            return;
        }

        this.panelWidth = this.calculateRequiredPanelWidth();
        this.updatePanelBounds();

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
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: '16px',
                color: GameConfig.PALETTE.TEXT.MUTED,
                padding: { x: 0, y: 0 },
            }
        ).setDepth(10);

        if (Puzzle1.SESSION_DATA && Puzzle1.SESSION_DATA.completed) {
            this.restoreSolvedState();
        }

        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);

        PuzzleUtils.addSafeResizeListener(this, (gameSize) => {
            this.panelWidth = this.calculateRequiredPanelWidth();
            this.updatePanelBounds();

            this.rebuildBackground(gameSize.width, gameSize.height);
            this.repositionUI();
            this.repositionTimelineContent();
        });
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave)) {
            PuzzleUtils.handleClose(this, this.pausedScenes);
        }
    }

    calculateRequiredPanelWidth() {
        const totalClips = (this.p1Data && this.p1Data.correctOrder) ? this.p1Data.correctOrder.length : 0;

        if (totalClips === 0) {
            return 900;
        }

        const contentWidth = (totalClips * this.clipWidth) + ((totalClips - 1) * this.gap);
        const paddedWidth = contentWidth + 60;
        return Math.max(900, paddedWidth);
    }

    updatePanelBounds() {
        const { panelX, panelY } = PuzzleUtils.updatePanelBounds(this, this.panelWidth, this.panelHeight);
        this.panelX = panelX;
        this.panelY = panelY;
    }

    createBackground() {
        const { bgGraphics, grid, noise } = PuzzleUtils.createBackground(this, this.panelWidth, this.panelHeight);

        this.bgGraphics = bgGraphics;
        this.grid = grid;
        this.noise = noise;

        this.rebuildBackground(this.scale.width, this.scale.height);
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
        const { footerContainer, btnClose, footerDivider } = PuzzleUtils.createUI(
            this,
            this.panelX,
            this.panelY,
            this.panelWidth,
            this.panelHeight,
            this.footerHeight,
            () => PuzzleUtils.handleClose(this, this.pausedScenes)
        );

        this.footerContainer = footerContainer;
        this.btnClose = btnClose;
        this.footerDivider = footerDivider;

        this.btnValidate = PuzzleUtils.createButton(this, "EXECUTE", 0, this.footerHeight / 2, () => this.validate());
        this.footerContainer.add(this.btnValidate);
        this.repositionUI();
    }

    repositionUI() {
        PuzzleUtils.repositionUI(this, this.footerContainer, this.panelY, this.panelHeight, this.footerHeight);

        const spacing = 80;
        this.btnValidate.x = -spacing;
        this.btnClose.x = spacing;

        if(this.footerDivider) {
            this.footerDivider.setPosition(0, 0);
        }
    }

    generateClipData() {
        const totalClips = this.p1Data.correctOrder.length;
        if (Puzzle1.SESSION_DATA !== null) {
            this.correctOrder = [...Puzzle1.SESSION_DATA.correctOrder];
            this.clipsData = Phaser.Utils.Array.Shuffle([...Puzzle1.SESSION_DATA.clipsData]);
            this.slotted = new Array(totalClips).fill(null);
            return;
        }

        this.correctOrder = this.p1Data.correctOrder;
        this.clipsData = Phaser.Utils.Array.Shuffle([...this.correctOrder]);
        this.slotted = new Array(totalClips).fill(null);

        Puzzle1.SESSION_DATA = {
            correctOrder: [...this.correctOrder],
            clipsData: this.p1Data.correctOrder.map(c => ({...c})),
            completed: false
        };
    }

    repositionTimelineContent() {
        const totalSlots = this.clipsData.length;
        const totalW_Slots = totalSlots * this.clipWidth + (totalSlots - 1) * this.gap;
        const totalW_Clips = totalSlots * (this.clipWidth + 10);

        const panelCenterX = this.scale.width / 2;
        const startX_Slots = panelCenterX - (totalW_Slots / 2) + (this.clipWidth / 2);
        const y_Slots = this.panelY + (this.panelHeight * 0.35);

        this.slots.forEach((slot, i) => {
            const x = startX_Slots + i * (this.clipWidth + this.gap);
            slot.x = x;
            slot.y = y_Slots;
            slot.zone.setPosition(x, y_Slots);

            slot.graphics.clear();
            slot.graphics.lineStyle(2, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 1);

            const cw = this.clipWidth;
            const ch = this.clipHeight;
            const len = 15;

            slot.graphics.moveTo(x - cw/2, y_Slots - ch/2 + len); slot.graphics.lineTo(x - cw/2, y_Slots - ch/2); slot.graphics.lineTo(x - cw/2 + len, y_Slots - ch/2);
            slot.graphics.moveTo(x + cw/2 - len, y_Slots - ch/2); slot.graphics.lineTo(x + cw/2, y_Slots - ch/2); slot.graphics.lineTo(x + cw/2, y_Slots - ch/2 + len);
            slot.graphics.moveTo(x + cw/2, y_Slots + ch/2 - len); slot.graphics.lineTo(x + cw/2, y_Slots + ch/2); slot.graphics.lineTo(x + cw/2 - len, y_Slots + ch/2);
            slot.graphics.moveTo(x - cw/2 + len, y_Slots + ch/2); slot.graphics.lineTo(x - cw/2, y_Slots + ch/2); slot.graphics.lineTo(x - cw/2, y_Slots + ch/2 - len);
            slot.graphics.strokePath();

            slot.graphics.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 0.5);
            slot.graphics.fillRect(x - cw/2 + 4, y_Slots - ch/2 + 4, cw - 8, ch - 8);
            this.children.getByName(`slot_text_${i}`).setPosition(x, y_Slots);
        });

        const startY_Clips = this.panelY + (this.panelHeight * 0.65);
        const startX_Clips = panelCenterX - (totalW_Clips / 2) + (this.clipWidth/2);

        this.clips.forEach((container, index) => {
            const x = startX_Clips + index * (this.clipWidth + 10);

            if (container.y === container.startY) {
                container.x = x;
                container.startY = startY_Clips;
                container.y = startY_Clips;
            }
            container.startX = x;
        });

        if (this.instructionText) {
            this.instructionText.setPosition(this.panelX + 30, this.panelY + 30);
        }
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

            graphics.lineStyle(2, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 1);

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

            graphics.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 0.5);
            graphics.fillRect(x - cw/2 + 4, y - ch/2 + 4, cw - 8, ch - 8);

            this.add.text(x, y, `0${i+1}`, {
                fontFamily: GameConfig.PALETTE.FONT, fontSize: '20px', color: GameConfig.PALETTE.INTERNAL_HIGHLIGHT
            }).setOrigin(0.5).setName(`slot_text_${i}`);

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
            bg.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 1);
            bg.fillRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
            bg.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
            bg.strokeRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
            container.add(bg);

            const accent = this.add.graphics();
            accent.fillStyle(GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
            accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);
            container.add(accent);

            const timeText = this.add.text(0, 0, data.timestamp, {
                fontFamily: GameConfig.PALETTE.FONT, fontSize: '24px', color: GameConfig.PALETTE.TEXT.PRIMARY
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
            container.visuals.bg.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 1);
            container.visuals.bg.fillRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
            container.visuals.bg.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY);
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
        container.visuals.bg.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 1);
        container.visuals.bg.fillRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
        container.visuals.bg.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
        container.visuals.bg.strokeRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
    }

    validate() {
        if (this.slotted.includes(null)) {
            this.instructionText.setText("ERROR: Timeline incomplete. Fill all slots.");
            this.instructionText.setColor(GameConfig.PALETTE.LOGIC.DANGER_STR);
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
        this.instructionText.setColor(GameConfig.PALETTE.LOGIC.DANGER_STR);

        this.clips.forEach(c => {
            c.visuals.accent.clear();
            c.visuals.accent.fillStyle(GameConfig.PALETTE.LOGIC.DANGER, 1);
            c.visuals.accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);

            this.time.delayedCall(500, () => {
                c.visuals.accent.clear();
                c.visuals.accent.fillStyle(GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
                c.visuals.accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);
            });
        });
    }

    onSolved() {
        if (Puzzle1.SESSION_DATA) {
            Puzzle1.SESSION_DATA.completed = true;
        }

        this.instructionText.setText("SUCCESS: Timeline reconstruction verified.");
        this.instructionText.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);

        this.clips.forEach(c => {
            c.disableInteractive();

            c.visuals.accent.clear();
            c.visuals.accent.fillStyle(GameConfig.PALETTE.LOGIC.SUCCESS, 1);
            c.visuals.accent.fillRect(-this.clipWidth/2, -this.clipHeight/2, 4, this.clipHeight);

            c.visuals.bg.lineStyle(2, GameConfig.PALETTE.LOGIC.SUCCESS);
            c.visuals.bg.strokeRoundedRect(-this.clipWidth/2, -this.clipHeight/2, this.clipWidth, this.clipHeight, 4);
        });

        this.slots.forEach(s => {
            s.graphics.lineStyle(2, GameConfig.PALETTE.LOGIC.SUCCESS, 1);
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