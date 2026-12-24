class Puzzle7 extends Phaser.Scene {
    #THEME_P7 = {
        ACCENTS: { PRIMARY: 0xffb74d, SECONDARY: 0x5dade2, TERTIARY: 0x2a2a38 },
        SLOT: { EMPTY: 0x13131a, FILLED: 0x1a1a25, GLOW: 0x5dade2 },
        CARD: { BG: 0x1a1a28, BORDER: 0x5dade2 }
    };

    constructor() {
        super(GameConfig.SCENES.PUZZLES.P7);

        this.panelWidth = 1000;
        this.panelHeight = 700;

        this.draggables = [];
        this.dropZones = [];
        this.mainContainer = null;

        this.leftView = {
            x: 40,
            y: 120,
            w: 260,
            h: 480,
            scrollY: 0,
            maxScroll: 0,
            container: null,
            content: null,
            mask: null
        };

        this.rightView = {
            x: 500,
            y: 120,
            w: 320,
            h: 480,
            scrollY: 0,
            maxScroll: 0,
            container: null,
            content: null,
            mask: null
        };
    }

    create() {
        this.pausedScenes = [];
        this.scene.manager.getScenes(false).forEach(s => {
            if (s.scene.key !== this.scene.key && s.scene.key !== GameConfig.SCENES.HUD && s.scene.isActive()) {
                s.scene.pause();
                this.pausedScenes.push(s.scene.key);
            }
        });

        const session = window.SessionManager.getSessionData();
        const allPassengers = session.passengers || [];

        this.updatePanelBounds();
        this.createBackground();
        this.createUI();
        this.setupPuzzle(allPassengers, 1);
        this.createCaseNotes();

        this.add.text(
            this.panelX + 170,
            this.panelY + 85,
            "PASSENGERS",
            {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: "14px",
                color: GameConfig.PALETTE.TEXT.SECONDARY,
                fontStyle: "bold"
            }
        ).setOrigin(0.5).setDepth(10);

        this.add.text(
            this.panelX + 650,
            this.panelY + 85,
            "ACCUSED",
            {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: "14px",
                color: GameConfig.PALETTE.TEXT.SECONDARY,
                fontStyle: "bold"
            }
        ).setOrigin(0.5).setDepth(10);

        this.instructionText = this.add.text(
            this.panelX + 30,
            this.panelY + 30,
            "ACCUSATION :: Drag the passenger you suspect into the slot, then press ACCUSE.",
            {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: "16px",
                color: GameConfig.PALETTE.TEXT.TITLE
            }
        ).setDepth(10);

        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);
        this.keyEscape = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

        this.input.on("wheel", (pointer, gameObjects, deltaX, deltaY) => {
            const relX = pointer.x - this.panelX;
            const relY = pointer.y - this.panelY;

            if (this.checkBounds(relX, relY, this.leftView)) this.handleScroll(this.leftView, deltaY);
            else if (this.checkBounds(relX, relY, this.rightView)) this.handleScroll(this.rightView, deltaY);
        });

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
            this.updateScrollMasks();

            if (this.mainContainer) {
                this.mainContainer.setPosition(this.panelX, this.panelY);
            }
        });
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave) || Phaser.Input.Keyboard.JustDown(this.keyEscape)) {
            PuzzleUtils.handleClose(this, this.pausedScenes);
        }
    }

    checkBounds(x, y, view) {
        return x > view.x && x < view.x + view.w && y > view.y && y < view.y + view.h;
    }

    handleScroll(view, deltaY) {
        view.scrollY -= deltaY * 0.5;
        view.scrollY = Phaser.Math.Clamp(view.scrollY, -view.maxScroll, 0);

        this.tweens.add({
            targets: view.content,
            y: view.scrollY,
            duration: 100,
            ease: "Power2"
        });

        this.updateScrollbar(view);
    }

    updateScrollbar(view) {
        if (view.maxScroll > 0) {
            const percent = Math.abs(view.scrollY) / view.maxScroll;
            const barTravel = view.h - 40;
            view.scrollbar.y = view.y + 10 + barTravel * percent;
            view.scrollbar.setVisible(true);
        } else {
            view.scrollbar.setVisible(false);
        }
    }

    setupPuzzle(passengers, numBoxes) {
        if (this.draggables.length) this.draggables.forEach((d) => d.destroy());
        this.draggables = [];

        if (this.dropZones.length) this.dropZones.forEach((z) => z.destroy());
        this.dropZones = [];

        if (this.mainContainer) this.mainContainer.destroy();
        if (this.leftView.mask) this.leftView.mask.destroy();
        if (this.rightView.mask) this.rightView.mask.destroy();

        this.mainContainer = this.add.container(this.panelX, this.panelY);

        this.initScrollPanel(this.leftView);
        this.initScrollPanel(this.rightView);

        this.createDropZones(numBoxes);
        this.createPassengerList(passengers);
        this.setupDragEvents();
        this.updateScrollMasks();
    }

    initScrollPanel(view) {
        view.scrollY = 0;
        view.maxScroll = 0;
        const trough = this.add.graphics();
        trough.fillStyle(0x000000, 0.3);
        trough.fillRoundedRect(view.x, view.y, view.w, view.h, 8);
        trough.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
        trough.strokeRoundedRect(view.x, view.y, view.w, view.h, 8);
        this.mainContainer.add(trough);

        view.container = this.add.container(view.x, view.y);
        this.mainContainer.add(view.container);

        view.content = this.add.container(0, 0);
        view.container.add(view.content);

        view.scrollbar = this.add
            .rectangle(view.x + view.w - 6, view.y + 10, 4, 40, GameConfig.PALETTE.ACCENTS.SECONDARY, 0.5)
            .setOrigin(0.5, 0)
            .setVisible(false);

        this.mainContainer.add(view.scrollbar);

        const graphics = this.make.graphics();
        view.mask = graphics.createGeometryMask();
        view.container.setMask(view.mask);
        view.maskGraphics = graphics;
    }

    createDropZones(count) {
        const gapY = 15;
        const boxHeight = 60;
        const boxWidth = 280;
        const startX = 20;

        for (let i = 0; i < count; i++) {
            const yPos = 10 + i * (boxHeight + gapY);

            const zoneContainer = this.add.container(startX, yPos);
            const zoneGraphics = this.add.graphics();

            const labelBg = this.add.graphics();
            labelBg.fillStyle(this.#THEME_P7.ACCENTS.TERTIARY, 1);
            labelBg.fillRoundedRect(0, 10, 50, boxHeight - 20, {
                tl: 8,
                tr: 0,
                bl: 0,
                br: 8
            });

            const numberText = this.add
                .text(25, boxHeight / 2, `S-${i + 1 < 10 ? "0" + (i + 1) : i + 1}`,
                    {
                        fontFamily: GameConfig.PALETTE.FONT,
                        fontSize: "14px",
                        fontStyle: "bold",
                        color: GameConfig.PALETTE.ACCENTS.PRIMARY
                    }
                )
                .setOrigin(0.5);

            const zone = this.add.zone(boxWidth / 2 + 20, boxHeight / 2, boxWidth, boxHeight).setRectangleDropZone(boxWidth, boxHeight);
            zone.graphics = zoneGraphics;
            zone.occupiedBy = null;
            zone.baseWidth = boxWidth;
            zone.baseHeight = boxHeight;

            zone.parentScrollContent = this.rightView.content;
            zone.parentScrollContainer = this.rightView.container;
            zone.visualOffsetX = 50;
            zone.parentContainer = zoneContainer;

            this.updateZoneVisuals(zone, false);

            zoneContainer.add([labelBg, zoneGraphics, numberText, zone]);
            this.rightView.content.add(zoneContainer);
            this.dropZones.push(zone);
        }

        this.rightView.maxScroll = Math.max(0, count * (boxHeight + gapY) + 20 - this.rightView.h);
        this.updateScrollbar(this.rightView);
    }

    createPassengerList(passengers) {
        const gapY = 10;
        const cardHeight = 45;
        const cardWidth = 220;
        const startX = 20;

        passengers.forEach((p, i) => {
            const yPos = 10 + i * (cardHeight + gapY);
            const labelText = `${p.first_name} ${p.last_name}`;

            const container = this.add.container(startX, yPos);
            container.setSize(cardWidth, cardHeight);

            const bg = this.add.graphics();

            const drawCard = (hover) => {
                bg.clear();
                bg.fillStyle(this.#THEME_P7.CARD.BG, 0.9);
                bg.lineStyle(1, this.#THEME_P7.CARD.BORDER, hover ? 1 : 0.5);
                bg.fillRoundedRect(0, 0, cardWidth, cardHeight, 4);
                bg.strokeRoundedRect(0, 0, cardWidth, cardHeight, 4);

                bg.fillStyle(GameConfig.PALETTE.ACCENTS.SECONDARY, 0.8);
                bg.fillRect(0, 0, 6, cardHeight);

                if (hover) {
                    bg.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY, 0.3);
                    bg.strokeRoundedRect(-2, -2, cardWidth + 4, cardHeight + 4, 6);
                }
            };

            drawCard(false);
            container.bg = bg;
            container.drawCard = drawCard;

            const text = this.add
                .text(20, cardHeight / 2, labelText, {
                    fontFamily: GameConfig.PALETTE.FONT,
                    fontSize: "14px",
                    fontStyle: "bold",
                    color: GameConfig.PALETTE.TEXT.PRIMARY
                })
                .setOrigin(0, 0.5);

            const icon = this.add
                .rectangle(cardWidth - 20, cardHeight / 2, 8, 8, GameConfig.PALETTE.ACCENTS.SECONDARY)
                .setRotation(Math.PI / 4);

            container.add([bg, text, icon]);

            container.setInteractive({ useHandCursor: true, draggable: true });

            container.passengerFingerprint = p.fingerprint;
            container.homeList = "left";
            container.listX = startX;
            container.listY = yPos;

            container.on("pointerover", () => {
                if (!container.isDragging) drawCard(true);
            });

            container.on("pointerout", () => {
                if (!container.isDragging) drawCard(false);
            });

            this.leftView.content.add(container);
            this.draggables.push(container);
        });

        this.leftView.maxScroll = Math.max(0, passengers.length * (cardHeight + gapY) + 20 - this.leftView.h);
        this.updateScrollbar(this.leftView);
    }

    updateScrollMasks() {
        if (this.leftView.maskGraphics) {
            this.leftView.maskGraphics.clear();
            this.leftView.maskGraphics.fillStyle(0xffffff);
            this.leftView.maskGraphics.fillRect(
                this.panelX + this.leftView.x,
                this.panelY + this.leftView.y,
                this.leftView.w,
                this.leftView.h
            );
        }

        if (this.rightView.maskGraphics) {
            this.rightView.maskGraphics.clear();
            this.rightView.maskGraphics.fillStyle(0xffffff);
            this.rightView.maskGraphics.fillRect(
                this.panelX + this.rightView.x,
                this.panelY + this.rightView.y,
                this.rightView.w,
                this.rightView.h
            );
        }
    }

    setupDragEvents() {
        this.input.on("dragstart", (pointer, obj) => {
            obj.isDragging = true;

            const matrix = obj.getWorldTransformMatrix();
            const globalX = matrix.tx;
            const globalY = matrix.ty;

            this.mainContainer.add(obj);

            const localPos = this.mainContainer.pointToContainer({ x: globalX, y: globalY });
            obj.setPosition(localPos.x, localPos.y);

            this.mainContainer.bringToTop(obj);

            const pointerInMain = this.mainContainer.pointToContainer(pointer);
            obj.dragOffsetX = obj.x - pointerInMain.x;
            obj.dragOffsetY = obj.y - pointerInMain.y;

            this.tweens.add({ targets: obj, scale: 1.05, alpha: 1, duration: 100 });

            obj.drawCard(true);

            if (obj.currentZone) {
                obj.currentZone.occupiedBy = null;
                this.updateZoneVisuals(obj.currentZone, false);
                obj.currentZone = null;
            }
        });

        this.input.on("drag", (pointer, obj) => {
            const pointerInMain = this.mainContainer.pointToContainer(pointer);
            obj.x = pointerInMain.x + obj.dragOffsetX;
            obj.y = pointerInMain.y + obj.dragOffsetY;
        });

        this.input.on("drop", (pointer, obj, zone) => {
            obj.isDragging = false;

            if (zone.occupiedBy && zone.occupiedBy !== obj) {
                this.returnToHome(obj);
                return;
            }

            const targetScrollContent = zone.parentScrollContent;
            const zoneParent = zone.parentContainer;

            const targetX = zoneParent.x + (zone.x - zone.width / 2) + 10 + 50;
            const targetY = zoneParent.y + (zone.y - zone.height / 2) + (zone.height - 45) / 2;

            targetScrollContent.add(obj);

            zone.occupiedBy = obj;
            obj.currentZone = zone;
            obj.homeList = "right";

            this.updateZoneVisuals(zone, true);
            obj.drawCard(false);

            obj.setPosition(targetX, targetY);
            obj.setScale(1);

            this.tweens.add({ targets: obj, scale: 1, duration: 200 });
        });

        this.input.on("dragend", (pointer, obj, dropped) => {
            if (!dropped) this.returnToHome(obj);
            obj.isDragging = false;
        });
    }

    returnToHome(obj) {
        obj.drawCard(false);

        let targetParent,
            targetX,
            targetY;

        if (obj.homeList === "left") {
            targetParent = this.leftView.content;
            targetX = obj.listX;
            targetY = obj.listY;
        } else if (obj.currentZone) {
            const zone = obj.currentZone;
            const zp = zone.parentContainer;

            targetParent = this.rightView.content;
            targetX = zp.x + (zone.x - zone.width / 2) + 60;
            targetY = zp.y + (zone.y - zone.height / 2) + (zone.height - 45) / 2;
        } else {
            targetParent = this.leftView.content;
            targetX = obj.listX;
            targetY = obj.listY;
            obj.homeList = "left";
        }

        const view = obj.homeList === "left" ? this.leftView : this.rightView;

        const destInMainX = view.container.x + view.content.x + targetX;
        const destInMainY = view.container.y + view.content.y + targetY;

        this.tweens.add({
            targets: obj,
            x: destInMainX,
            y: destInMainY,
            scale: 1,
            alpha: 1,
            duration: 300,
            ease: "Power2",
            onComplete: () => {
                targetParent.add(obj);
                obj.setPosition(targetX, targetY);
            }
        });

        if (obj.currentZone && obj.homeList === "left") {
            obj.currentZone.occupiedBy = null;
            this.updateZoneVisuals(obj.currentZone, false);
            obj.currentZone = null;
        }
    }

    updateZoneVisuals(zone, isOccupied) {
        const g = zone.graphics;
        const w = zone.baseWidth;
        const h = zone.baseHeight;
        const offX = 50;

        g.clear();

        if (isOccupied) {
            g.fillStyle(this.#THEME_P7.SLOT.FILLED, 1);
            g.lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
            g.fillRoundedRect(offX, 0, w, h, { tl: 0, tr: 8, bl: 0, br: 8 });
            g.strokeRoundedRect(offX, 0, w, h, { tl: 0, tr: 8, bl: 0, br: 8 });

            g.lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY, 0.3);
            g.strokeRoundedRect(offX + 4, 4, w - 8, h - 8, 4);
        } else {
            g.fillStyle(this.#THEME_P7.SLOT.EMPTY, 0.8);
            g.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 1);
            g.fillRoundedRect(offX, 0, w, h, { tl: 0, tr: 8, bl: 0, br: 8 });

            g.lineStyle(2, GameConfig.PALETTE.ACCENTS.SECONDARY, 0.6);

            const bl = 15;

            g.beginPath();
            g.moveTo(offX, bl);
            g.lineTo(offX, 0);
            g.lineTo(offX + bl, 0);
            g.strokePath();

            g.beginPath();
            g.moveTo(offX, h - bl);
            g.lineTo(offX, h);
            g.lineTo(offX + bl, h);
            g.strokePath();

            g.beginPath();
            g.moveTo(offX + w - bl, 0);
            g.lineTo(offX + w, 0);
            g.lineTo(offX + w, h);
            g.strokePath();

            g.beginPath();
            g.moveTo(offX + w - bl, h);
            g.lineTo(offX + w, h);
            g.lineTo(offX + w, h - bl);
            g.strokePath();

            g.lineStyle(1, GameConfig.PALETTE.ACCENTS.SECONDARY, 0.2);
            g.lineBetween(offX + 20, h / 2, offX + w - 20, h / 2);
        }
    }

    // What the player has found so far, under the slot, so the choice can be made here.
    createCaseNotes() {
        const notes = CaseFile.notes();
        const lines = notes.length
            ? notes.map((n) => `${n.label}\n  ${n.note}`).join('\n\n')
            : 'No evidence yet.';
        const text = this.add.text(this.rightView.x + 20, this.rightView.y + 100, `CASE NOTES\n\n${lines}`, {
            fontFamily: GameConfig.PALETTE.FONT,
            fontSize: '13px',
            color: GameConfig.PALETTE.TEXT.SECONDARY,
            lineSpacing: 4,
            wordWrap: { width: this.rightView.w - 30 }
        });
        this.mainContainer.add(text);
    }

    handleSubmit() {
        if (!CaseFile.active()) return;
        const accused = this.dropZones.find((z) => z.occupiedBy)?.occupiedBy;
        if (!accused) {
            this.instructionText.setText("ACCUSATION :: Drag a passenger into the slot first.");
            this.instructionText.setColor(GameConfig.PALETTE.LOGIC.DANGER_STR);
            return;
        }
        const result = CaseFile.accuse(accused.passengerFingerprint);
        GameUtils.endCase(this, result);
    }

    updatePanelBounds() {
        this.panelX = (this.scale.width - this.panelWidth) / 2;
        this.panelY = (this.scale.height - this.panelHeight) / 2;
    }

    createBackground() {
        this.bgGraphics = this.add.graphics();
        this.gridGraphics = this.add.graphics();
        this.rebuildBackground(this.scale.width, this.scale.height);
    }

    rebuildBackground(w, h) {
        if (this.bgGraphics) {
            this.bgGraphics.clear();

            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.OVERLAY, 0.85);
            this.bgGraphics.fillRect(0, 0, w, h);

            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 24;

            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(3, GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(1, GameConfig.PALETTE.ACCENTS.SECONDARY, 0.5);
            this.bgGraphics.strokeRoundedRect(
                this.panelX + 10,
                this.panelY + 60,
                this.panelWidth - 20,
                this.panelHeight - 140,
                16
            );
        }

        if (this.gridGraphics) {
            this.gridGraphics.clear();
            this.gridGraphics.lineStyle(1, GameConfig.PALETTE.BACKGROUND.GRID, 0.3);

            const gridSize = 40;
            const startX = this.panelX + 10;
            const startY = this.panelY + 60;
            const endX = this.panelX + this.panelWidth - 10;
            const endY = this.panelY + this.panelHeight - 80;

            for (let x = startX; x < endX; x += gridSize) this.gridGraphics.lineBetween(x, startY, x, endY);
            for (let y = startY; y < endY; y += gridSize) this.gridGraphics.lineBetween(startX, y, endX, y);
        }
    }

    createUI() {
        this.footerHeight = 70;

        this.footerContainer = this.add.container(0, 0);

        const btnY = this.footerHeight / 2;

        this.btnClose = this.createButton("CLOSE", -100, btnY, () => this.scene.stop());
        this.btnSubmit = this.createButton("ACCUSE", 100, btnY, () => this.handleSubmit());

        this.footerContainer.add([this.btnClose, this.btnSubmit]);
        this.footerContainer.setDepth(100);

        this.repositionUI();
    }

    repositionUI() {
        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;

        this.footerContainer.setPosition(cx, footerY);
    }

    createButton(label, x, y, callback) {
        const btn = this.add.container(x, y);
        const w = 180;
        const h = 44;
        const radius = 8;

        const bg = this.add.graphics();
        const text = this.add
            .text(0, 0, label, {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: "14px",
                fontStyle: "bold",
                color: GameConfig.PALETTE.TEXT.PRIMARY
            })
            .setOrigin(0.5);

        btn.add([bg, text]);

        const drawBtn = (mode) => {
            let fillColor, lineColor, textColor;

            if (mode === "hover") {
                fillColor = GameConfig.PALETTE.ACCENTS.PRIMARY;
                lineColor = GameConfig.PALETTE.ACCENTS.PRIMARY;
                textColor = GameConfig.PALETTE.BACKGROUND.DEFAULT;
            } else if (mode === "down") {
                fillColor = Phaser.Display.Color.HexStringToColor("#FFB74D").darken(20).color;
                lineColor = GameConfig.PALETTE.ACCENTS.PRIMARY;
                textColor = GameConfig.PALETTE.BACKGROUND.DEFAULT;
            } else {
                fillColor = GameConfig.PALETTE.BACKGROUND.CONTAINER;
                lineColor = GameConfig.PALETTE.ACCENTS.PRIMARY;
                textColor = GameConfig.PALETTE.TEXT.PRIMARY;
            }

            bg.clear();
            bg.fillStyle(fillColor, 1);
            bg.lineStyle(2, lineColor, 1);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
            bg.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

            text.setColor(textColor);
        };

        drawBtn("default");

        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on("pointerover", () => drawBtn("hover"));
        btn.on("pointerout", () => drawBtn("default"));
        btn.on("pointerdown", () => {
            drawBtn("down");
            this.time.delayedCall(100, callback);
        });
        btn.on("pointerup", () => drawBtn("hover"));

        return btn;
    }
}

window.Puzzle7 = Puzzle7;
