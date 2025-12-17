/**
 * @class Puzzle4
 * @extends Phaser.Scene
 *
 * @summary
 * Passenger Manifest Inspection Puzzle.
 * Expanded to 3-column layout: Queue -> Comparison -> Database.
 * Visuals updated to match Puzzle 3/1 (Unified Dark Panel style).
 * - Implements PERSISTENCE: Data is saved when closing/reopening.
 */


class Puzzle4 extends Phaser.Scene {
    static SESSION_DATA = null;

    constructor() {
        super(GameConfig.SCENES.PUZZLES.P4);

        this.panelWidth = 1100;
        this.panelHeight = 720;

        this.headerHeight = 70;
        this.footerHeight = 70;

        this.leftListItems = [];
        this.rightListItems = [];
        this.currentPassenger = null;
        this.currentRecord = null;

        this.scrollLeftY = 0;
        this.scrollRightY = 0;
        this.contentHeight = 0;

        this.pausedScenes = [];
        this.bgGraphics = null;

        this.passengers = [];
        this.database = [];
    }

    create() {
        this.leftListItems = [];
        this.rightListItems = [];
        this.passengers = [];
        this.database = [];
        this.currentPassenger = null;
        this.currentRecord = null;
        this.scrollLeftY = 0;
        this.scrollRightY = 0;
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

        this.generateData();
        this.createLeftPanel();
        this.createRightPanel();
        this.createCenterPanel();

        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);

        this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
            const relX = pointer.x - this.panelX;
            if (relX > 0 && relX < 280) {
                this.scrollList('left', deltaY * 0.5);
            }
            if (relX > this.panelWidth - 280 && relX < this.panelWidth) {
                this.scrollList('right', deltaY * 0.5);
            }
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

            this.createBackground();
            this.createLeftPanel();
            this.createRightPanel();
            this.createCenterPanel();
        });

        if (this.passengers.length > 0) {
            this.selectPassenger(this.passengers[0], 0);
        }
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave)) {
            PuzzleUtils.handleClose(this, this.pausedScenes);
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

    generateData() {
        if (Puzzle4.SESSION_DATA) {
            this.passengers = Puzzle4.SESSION_DATA.passengers;
            this.database = Puzzle4.SESSION_DATA.database;
            this._mismatchIndices = Puzzle4.SESSION_DATA.mismatchIndices || [];
            this._mismatchSet = new Set(this._mismatchIndices);
            return;
        }

        const hasSessionMgr = !!(window.SessionManager && window.SessionManager.getSessionData);
        const hasPuzzleGen = !!window.PuzzleGenerator;
        let leftList = null;
        let rightList = null;
        let mismatchIndices = [];

        if (hasSessionMgr && hasPuzzleGen) {
            try {
                const session = window.SessionManager.getSessionData() || {};
                const boarding = session.boardingPasses && session.boardingPasses.length > 0
                    ? session.boardingPasses
                    : (session.passengers && session.passengers.length > 0 ? session.passengers : null);

                const difficulty = session.missionConfig?.difficulty || 'Medium';

                if (boarding && typeof window.PuzzleGenerator._generatePuzzle4Data === 'function') {
                    const p4 = window.PuzzleGenerator._generatePuzzle4Data(difficulty, boarding);
                    leftList = p4.leftList || boarding;
                    rightList = p4.rightList || boarding;
                    mismatchIndices = Array.isArray(p4.mismatchIndices) ? p4.mismatchIndices.slice() : [];
                } else if (window.PuzzleGenerator.generateAll) {
                    const all = window.PuzzleGenerator.generateAll(difficulty);
                    if (all && all.P4) {
                        leftList = all.P4.leftList;
                        rightList = all.P4.rightList;
                        mismatchIndices = all.P4.mismatchIndices || [];
                    }
                }
            } catch (err) {
                console.warn("[Puzzle4] PuzzleGenerator integration failed:", err);
                leftList = rightList = null;
            }
        }

        if (!leftList || !rightList) {
            console.warn("[Puzzle4] No passenger or database data available. Puzzle cannot be generated.");
            this.passengers = [];
            this.database = [];
            this._mismatchIndices = [];
            this._mismatchSet = new Set();
            return;
        }

        this.passengers = leftList.map((p, i) => ({
            name: (p.name || `${(p.first_name||'').toUpperCase()} ${(p.last_name||'').toUpperCase()}`).toUpperCase(),
            fingerprint: p.fingerprint,
            flight: p.flight || "PH-742",
            gate: p.gate || "A4",
            time: p.time || "14:30",
            origin: p.origin || "LAX",
            dest: p.dest || "FHL",
            seat: p.seat || `${Math.floor(i / 6) + 1}${String.fromCharCode(65 + (i % 6))}`,
            id: p.id || `PAX-${1000 + i}`,
            isFlagged: !!p.isFlagged
        }));

        this.database = rightList.map((p, i) => ({
            name: p.name,
            fingerprint: p.fingerprint,
            flight: p.flight || "PH-742",
            gate: p.gate || "A4",
            time: p.time || "14:30",
            origin: p.origin || "LAX",
            dest: p.dest || "FHL",
            seat: p.seat || `${Math.floor(i / 6) + 1}${String.fromCharCode(65 + (i % 6))}`,
            id: p.id || `DB-${1000 + i}`,
            isTampered: !!p.isTampered
        }));

        this._mismatchIndices = Array.isArray(mismatchIndices) ? mismatchIndices.slice() : [];
        this._mismatchSet = new Set(this._mismatchIndices);

        Puzzle4.SESSION_DATA = {
            passengers: this.passengers,
            database: this.database,
            mismatchIndices: this._mismatchIndices
        };

        console.log("[Puzzle4] Session data loaded:", Puzzle4.SESSION_DATA);
    }

    getPassengerList() {
        return this.passengers || [];
    }

    getMismatchList() {
        const mismatches = [];
        const db = this.database || [];
        const set = this._mismatchSet || new Set();

        set.forEach(idx => {
            if (db[idx]) mismatches.push({ index: idx, record: db[idx] });
        });

        db.forEach((rec, i) => {
            if (rec && rec.isTampered && !set.has(i)) mismatches.push({ index: i, record: rec });
        });

        return mismatches;
    }

    createBackground() {
        this.bgGraphics = this.add.graphics();
        this.rebuildBackground(this.scale.width, this.scale.height);

        if(this.grid) this.grid.destroy();
        this.grid = this.add.grid(
            this.scale.width / 2, this.scale.height / 2,
            this.panelWidth, this.panelHeight,
            40, 40, GameConfig.PALETTE.BACKGROUND.DEFAULT, 0, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 0.08
        );
    }

    rebuildBackground(w, h) {
        if (this.bgGraphics) {
            this.bgGraphics.clear();

            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.OVERLAY, 0.5);
            this.bgGraphics.fillRect(0, 0, w, h);
            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 16;
            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);
        }
    }

    createUI() {
        this.headerText = this.add.text(
            this.panelX + 30,
            this.panelY + 25,
            "IDENTITY VERIFICATION:\nMatch incoming passengers with database records via fingerprint.",
            {
                fontFamily: GameConfig.PALETTE.FONT,
                fontSize: '16px',
                color: GameConfig.PALETTE.TEXT.MUTED,
                lineSpacing: 6
            }
        ).setOrigin(0, 0);

        this.footerContainer = this.add.container(0, 0);
        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;
        this.btnFlag = this.createButton("FLAG MISMATCH", 0, btnY, () => {
             this.toggleFlag();
        }, GameConfig.PALETTE.LOGIC.DANGER);

        this.btnFlagText = this.btnFlag.list[1];

        this.btnClose = this.createButton("CLOSE", 0, btnY, () => this.handleClose());

        this.footerContainer.add([this.footerDivider, this.btnFlag, this.btnClose]);
        this.repositionUI();
    }

    repositionUI() {
        if(this.headerText) this.headerText.setPosition(this.panelX + 30, this.panelY + 25);

        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);

        const spacing = 120;
        this.btnFlag.x = -spacing;
        this.btnClose.x = spacing;
    }

    createButton(label, x, y, callback, overrideColor = null) {
        const btn = this.add.container(x, y);
        const w = 160;
        const h = 40;
        const r = 10;

        const bg = this.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor, lineColor;
            const borderCol = overrideColor || GameConfig.PALETTE.BUTTON.BORDER.COLOR_DEFAULT;

            if (mode === 'hover') {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.HOVER;
                lineColor = overrideColor || GameConfig.PALETTE.BUTTON.BORDER.COLOR_HOVER;
            } else if (mode === 'down') {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.DOWN;
                lineColor = overrideColor || GameConfig.PALETTE.BUTTON.BORDER.COLOR_DOWN;
            } else {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.DEFAULT;
                lineColor = borderCol;
            }

            bg.fillStyle(fillColor, 1);
            bg.lineStyle(2, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };

        drawBtn('default');

        const text = this.add.text(0, 0, label, {
            fontFamily: GameConfig.PALETTE.FONT,
            fontSize: '14px',
            fontStyle: 'bold',
            color: GameConfig.PALETTE.BUTTON.TEXT.DEFAULT
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => { drawBtn('hover'); });
        btn.on('pointerout', () => { drawBtn('default'); });
        btn.on('pointerdown', () => { drawBtn('down'); callback(); });
        btn.on('pointerup', () => { drawBtn('hover'); });

        return btn;
    }

    createLeftPanel() {
        const label = this.add.text(this.panelX + 30, this.panelY + 85, "INCOMING QUEUE", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '12px', color: GameConfig.PALETTE.TEXT.MUTED, fontStyle: 'bold'
        });

        this.leftContainer = this.add.container(this.panelX + 30, this.panelY + 110);

        let yPos = 0;
        this.passengers.forEach((p, index) => {
            const item = this.createListItem(p, index, 'left');
            item.y = yPos;
            this.leftListItems.push({ container: item, bg: item.getData('bg'), dot: item.getData('dot'), data: p });
            this.leftContainer.add(item);
            yPos += 65;
        });

        this.contentHeight = yPos;

        this.leftMask = this.make.graphics();
        this.leftMask.fillStyle(0xffffff);
        this.leftMask.fillRect(this.panelX + 30, this.panelY + 110, 250, this.panelHeight - 200);
        this.leftContainer.setMask(this.leftMask.createGeometryMask());
    }

    createRightPanel() {
        const xOffset = this.panelWidth - 270;

        const label = this.add.text(this.panelX + xOffset, this.panelY + 85, "DATABASE RECORDS", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '12px', color: GameConfig.PALETTE.TEXT.MUTED, fontStyle: 'bold'
        });

        this.rightContainer = this.add.container(this.panelX + xOffset, this.panelY + 110);

        let yPos = 0;
        this.database.forEach((p, index) => {
            const item = this.createListItem(p, index, 'right');
            item.y = yPos;
            this.rightListItems.push({ container: item, bg: item.getData('bg'), data: p });
            this.rightContainer.add(item);
            yPos += 65;
        });

        this.rightMask = this.make.graphics();
        this.rightMask.fillStyle(0xffffff);
        this.rightMask.fillRect(this.panelX + xOffset, this.panelY + 110, 250, this.panelHeight - 200);
        this.rightContainer.setMask(this.rightMask.createGeometryMask());
    }

    createListItem(p, index, side) {
        const w = 240;
        const h = 55;
        const container = this.add.container(0, 0);

        const bg = this.add.graphics();
        bg.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 1);
        bg.lineStyle(1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
        bg.strokeRoundedRect(0, 0, w, h, 4);
        bg.fillRoundedRect(0, 0, w, h, 4);

        const nameStr = p.name;
        const subStr = `ID: ${p.id || 'DB-REC'}`;

        const name = this.add.text(10, 10, nameStr, {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', fontStyle: 'bold', color: GameConfig.PALETTE.TEXT.PRIMARY
        });
        const sub = this.add.text(10, 30, subStr, {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '11px', color: GameConfig.PALETTE.TEXT.MUTED
        });

        let dot = null;
        if (side === 'left') {
            dot = this.add.graphics();
            dot.fillStyle(GameConfig.PALETTE.LOGIC.DANGER, 1);
            dot.fillCircle(w - 20, h / 2, 6);
            dot.visible = false;
            container.add(dot);
        }

        container.add([bg, name, sub]);
        container.setData('bg', bg);
        container.setData('dot', dot);

        container.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

        container.on('pointerdown', () => {
            if (side === 'left') {
                this.selectPassenger(p, index);
            }
        });

        return container;
    }

    scrollList(side, delta) {
        const visibleH = this.panelHeight - 200;
        const minScroll = Math.min(0, -(this.contentHeight - visibleH));

        if (side === 'left') {
            this.scrollLeftY -= delta;
            this.scrollLeftY = Phaser.Math.Clamp(this.scrollLeftY, minScroll, 0);
            this.leftContainer.y = (this.panelY + 110) + this.scrollLeftY;
        } else {
            this.scrollRightY -= delta;
            this.scrollRightY = Phaser.Math.Clamp(this.scrollRightY, minScroll, 0);
            this.rightContainer.y = (this.panelY + 110) + this.scrollRightY;
        }
    }

    createCenterPanel() {
        const centerX = this.panelX + this.panelWidth / 2;
        const topY = this.panelY + 110;
        this.centerLabel1 = this.add.text(centerX, topY - 25, "SCAN RESULT", {
             fontFamily: GameConfig.PALETTE.FONT, fontSize: '12px', color: GameConfig.PALETTE.ACCENTS.SECONDARY, fontStyle: 'bold'
        }).setOrigin(0.5);

        this.cardIncoming = this.createDetailCard(centerX, topY, "INCOMING");
        const midY = topY + 280;
        this.centerLabel2 = this.add.text(centerX, midY - 25, "MATCHED RECORD", {
             fontFamily: GameConfig.PALETTE.FONT, fontSize: '12px', color: GameConfig.PALETTE.ACCENTS.PRIMARY, fontStyle: 'bold'
        }).setOrigin(0.5);

        this.cardDatabase = this.createDetailCard(centerX, midY, "DATABASE");

        this.connector = this.add.graphics();
    }

    createDetailCard(x, y, type) {
        const w = 420;
        const h = 240;
        const container = this.add.container(x, y + h/2);

        const headerColor = GameConfig.PALETTE.ACCENTS.PRIMARY;
        const bodyColor = 0x111115;
        const strokeColor = GameConfig.PALETTE.ACCENTS.SECONDARY;

        const bg = this.add.graphics();
        bg.fillStyle(bodyColor, 1);
        bg.lineStyle(2, strokeColor);
        bg.fillRoundedRect(-w/2, -h/2, w, h, 16);
        bg.strokeRoundedRect(-w/2, -h/2, w, h, 16);

        const headerBg = this.add.graphics();
        headerBg.fillStyle(headerColor, 1);
        headerBg.fillRoundedRect(-w/2, -h/2, w, 60, { tl: 16, tr: 16, bl: 0, br: 0 });

        const lines = this.add.graphics();
        lines.lineStyle(1, GameConfig.PALETTE.ACCENTS.SECONDARY, 0.5);
        lines.lineBetween(-w/2, -h/2 + 120, w/2, -h/2 + 120);
        lines.lineBetween(-w/2, -h/2 + 180, w/2, -h/2 + 180);

        const lblHeader = this.add.text(-w/2 + 20, -h/2 + 20, "BOARDING PASS", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '18px', color: '#000000', fontStyle: '900'
        });
        const valFlight = this.add.text(w/2 - 20, -h/2 + 20, "PH-742", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '18px', color: '#000000', fontStyle: '900'
        }).setOrigin(1, 0);

        const lblName = this.add.text(-w/2 + 20, -h/2 + 70, "PASSENGER NAME", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valName = this.add.text(-w/2 + 20, -h/2 + 85, "---", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '24px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const lblID = this.add.text(w/2 - 20, -h/2 + 70, "PASSENGER ID", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        }).setOrigin(1, 0);
        const valID = this.add.text(w/2 - 20, -h/2 + 85, "---", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '24px', color: '#FFFFFF', fontStyle: 'bold'
        }).setOrigin(1, 0);

        const lblOrigin = this.add.text(-w/2 + 20, -h/2 + 130, "ORIGIN", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valOrigin = this.add.text(-w/2 + 20, -h/2 + 145, "---", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '22px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const arrow = this.add.text(-w/2 + 110, -h/2 + 148, "►", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', color: '#555566'
        });

        const lblDest = this.add.text(-w/2 + 150, -h/2 + 130, "DESTINATION", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valDest = this.add.text(-w/2 + 150, -h/2 + 145, "---", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '22px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const lblGate = this.add.text(w/2 - 60, -h/2 + 130, "GATE", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        }).setOrigin(0.5, 0);
        const valGate = this.add.text(w/2 - 60, -h/2 + 145, "---", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '22px', color: '#FFFFFF', fontStyle: 'bold'
        }).setOrigin(0.5, 0);

        const lblTime = this.add.text(-w/2 + 20, -h/2 + 190, "BOARDING TIME", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        });
        const valTime = this.add.text(-w/2 + 20, -h/2 + 205, "---", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '20px', color: '#FFFFFF', fontStyle: 'bold'
        });

        const lblSeat = this.add.text(w/2 - 20, -h/2 + 190, "SEAT", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '10px', color: '#888899', fontStyle: 'bold'
        }).setOrigin(1, 0);
        const valSeat = this.add.text(w/2 - 20, -h/2 + 205, "---", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '20px', color: '#FFFFFF', fontStyle: 'bold'
        }).setOrigin(1, 0);

        container.add([bg, headerBg, lines]);
        container.add([lblHeader, valFlight]);
        container.add([lblName, valName, lblID, valID]);
        container.add([lblOrigin, valOrigin, arrow, lblDest, valDest, lblGate, valGate]);
        container.add([lblTime, valTime, lblSeat, valSeat]);

        const fields = {
            flight: valFlight,
            name: valName,
            id: valID,
            origin: valOrigin,
            dest: valDest,
            gate: valGate,
            time: valTime,
            seat: valSeat
        };

        container.setData('fields', fields);
        return container;
    }

    selectPassenger(p, index) {
        this.currentPassenger = p;
        this.leftListItems.forEach((item, i) => {
            this.updateListVisuals(item, this.passengers[i], i === index);
        });

        if (this.btnFlagText) {
            this.btnFlagText.setText(p.isFlagged ? "REMOVE FLAG" : "FLAG MISMATCH");
        }

        const matchRecord = this.database.find(r => r.fingerprint === p.fingerprint);
        this.currentRecord = matchRecord;
        const matchIndex = this.database.indexOf(matchRecord);

        if(matchIndex !== -1) {
            const targetY = -(matchIndex * 65) + 100;
            const visibleH = this.panelHeight - 200;
            const minScroll = Math.min(0, -(this.contentHeight - visibleH));
            this.scrollRightY = Phaser.Math.Clamp(targetY, minScroll, 0);
            this.tweens.add({
                targets: this.rightContainer,
                y: (this.panelY + 110) + this.scrollRightY,
                duration: 300,
                ease: 'Cubic.out'
            });
        }

        this.rightListItems.forEach((item, i) => {
            const isSel = i === matchIndex;
            const bg = item.bg;
            bg.clear();
            bg.fillStyle(isSel ? 0x2A2A38 : GameConfig.PALETTE.BACKGROUND.CONTAINER, 1);
            bg.lineStyle(isSel ? 2 : 1, isSel ? GameConfig.PALETTE.ACCENTS.PRIMARY : GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
            bg.strokeRoundedRect(0, 0, 240, 55, 4).fillRoundedRect(0, 0, 240, 55, 4);
        });

        this.updateCard(this.cardIncoming, p);
        this.updateCard(this.cardDatabase, matchRecord);
        this.drawConnection();
    }

    updateListVisuals(item, data, isSelected) {
        const bg = item.bg;
        bg.clear();

        let borderColor = GameConfig.PALETTE.INTERNAL_HIGHLIGHT;
        let borderWidth = 1;
        let fillColor = GameConfig.PALETTE.BACKGROUND.CONTAINER;

        if (data.isFlagged) {
            borderColor = GameConfig.PALETTE.LOGIC.DANGER;
            borderWidth = 2;
        } else if (isSelected) {
            borderColor = GameConfig.PALETTE.ACCENTS.SECONDARY;
            borderWidth = 2;
        }

        if (isSelected) {
            fillColor = 0x2A2A38;
        }

        bg.fillStyle(fillColor, 1);
        bg.lineStyle(borderWidth, borderColor);
        bg.strokeRoundedRect(0, 0, 240, 55, 4).fillRoundedRect(0, 0, 240, 55, 4);
    }

    updateCard(cardContainer, data) {
        const f = cardContainer.getData('fields');
        if (!data) {
            f.name.setText("NO MATCH FOUND");
            f.id.setText("---");
            f.flight.setText("---");
            f.origin.setText("---");
            f.dest.setText("---");
            f.gate.setText("---");
            f.time.setText("---");
            f.seat.setText("---");
            return;
        }

        f.name.setText(data.name);
        const shortID = data.fingerprint ? data.fingerprint.substring(0, 6).toUpperCase() : "---";
        f.id.setText(shortID);
        f.flight.setText(data.flight || "PH-742");
        f.origin.setText(data.origin);
        f.dest.setText(data.dest);
        f.gate.setText(data.gate || "A4");
        f.time.setText(data.time || "14:30");
        f.seat.setText(data.seat);
        cardContainer.setScale(0.95);
        this.tweens.add({ targets: cardContainer, scale: 1, duration: 150 });
    }

    drawConnection() {
        if(this.connector) this.connector.clear();
        const startX = this.cardIncoming.x;
        const startY = this.cardIncoming.y + 120;
        const endY = this.cardDatabase.y - 120;

        this.connector.lineStyle(2, GameConfig.PALETTE.INTERNAL_HIGHLIGHT);
        this.connector.lineBetween(startX, startY, startX, endY);

        this.connector.lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY);
        this.connector.lineBetween(startX, startY, startX, startY + (endY-startY)*0.5);
    }

    toggleFlag() {
        if (!this.currentPassenger) return;
        this.currentPassenger.isFlagged = !this.currentPassenger.isFlagged;

        const index = this.passengers.indexOf(this.currentPassenger);
        if (index !== -1 && this.leftListItems[index]) {
            const item = this.leftListItems[index];
            if (item.dot) {
                item.dot.visible = this.currentPassenger.isFlagged;
            }
            this.updateListVisuals(item, this.currentPassenger, true);
        }

        if (this.btnFlagText) {
            this.btnFlagText.setText(this.currentPassenger.isFlagged ? "REMOVE FLAG" : "FLAG MISMATCH");
        }
    }
}

window.Puzzle4 = Puzzle4;