// Runs on top of GameScene for the whole case: the clock, the evidence count and the case notes.
class HudScene extends Phaser.Scene {
    constructor() {
        super(GameConfig.SCENES.HUD);
    }

    create() {
        const P = GameConfig.PALETTE;
        const file = CaseFile.current();

        this.panel = this.add.graphics();
        this.title = this.add.text(20, 16, file.missionName.toUpperCase(), {
            fontFamily: P.FONT, fontSize: '14px', color: P.TEXT.TITLE, fontStyle: 'bold'
        });
        this.clock = this.add.text(20, 38, '', {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY, fontSize: '30px', color: P.TEXT.PRIMARY, fontStyle: 'bold'
        });
        this.evidence = this.add.text(130, 46, '', {
            fontFamily: P.FONT, fontSize: '14px', color: P.TEXT.SECONDARY
        });
        this.objective = this.add.text(20, 76, '', {
            fontFamily: P.FONT, fontSize: '13px', color: P.TEXT.MUTED, wordWrap: { width: 330 }, lineSpacing: 3
        });

        this.notes = this.add.text(0, 0, '', {
            fontFamily: P.FONT, fontSize: '14px', color: P.TEXT.PRIMARY, lineSpacing: 5,
            backgroundColor: '#0c0c10ee', padding: { x: 18, y: 16 }, wordWrap: { width: 520 }
        }).setOrigin(0.5).setVisible(false).setDepth(5);

        this.keyNotes = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TAB);
        this.keyLeave = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.leaveArmedUntil = 0;
        this.input.keyboard.addCapture(Phaser.Input.Keyboard.KeyCodes.TAB);

        this.scale.on('resize', this.layout, this);
        this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
        this.refresh();
        this.layout();
    }

    layout() {
        const { width, height } = this.scale;
        this.notes.setPosition(width / 2, height / 2);
        const w = Math.max(360, this.title.width + 24);
        const h = this.objective.y + this.objective.height + 4;
        this.objective.setWordWrapWidth(w - 30);
        this.panel.clear();
        this.panel.fillStyle(GameConfig.PALETTE.BACKGROUND.DEFAULT, 0.82);
        this.panel.fillRoundedRect(8, 8, w, h, 10);
        this.panel.lineStyle(1, GameConfig.PALETTE.ACCENTS.PRIMARY, 0.6);
        this.panel.strokeRoundedRect(8, 8, w, h, 10);
    }

    objectiveText(found, total) {
        const key = GameUtils.keyName(GameState.controls.interact);
        if (found === 0) return `Search the terminal for evidence. Walk up to a marked object and press ${key}. Tab shows your notes.`;
        if (!CaseFile.canAccuse()) return 'Keep looking. The name screen opens once you have found the changed records and matched the prints.';
        if (found < total) return 'You can accuse someone at the name screen now, or keep looking for more evidence.';
        return 'All evidence found. Compare your notes, then make the accusation at the name screen.';
    }

    refresh() {
        const left = CaseFile.secondsLeft();
        const found = CaseFile.notes().length;
        const total = Object.keys(CaseFile.EVIDENCE).length;
        this.clock.setText(CaseFile.formatSeconds(left));
        this.clock.setColor(left <= 60 ? GameConfig.PALETTE.LOGIC.DANGER_STR : GameConfig.PALETTE.TEXT.PRIMARY);
        this.evidence.setText(`Evidence ${found}/${total}`);
        const objective = this.time.now < this.leaveArmedUntil
            ? 'Press Esc again to leave this case and go back to the menu. Nothing will be scored.'
            : this.objectiveText(found, total);
        if (objective !== this.objective.text) {
            this.objective.setText(objective);
            this.layout();
        }
        if (this.notes.visible) this.notes.setText(this.notesText());
    }

    notesText() {
        const notes = CaseFile.notes();
        if (!notes.length) return 'CASE NOTES\n\nNothing yet.';
        return `CASE NOTES\n\n${notes.map((n) => `${n.label}: ${n.note}`).join('\n\n')}`;
    }

    update() {
        if (!CaseFile.active()) return;
        if (Phaser.Input.Keyboard.JustDown(this.keyNotes)) {
            this.notes.setVisible(!this.notes.visible);
            this.notes.setText(this.notesText());
        }
        // Esc in the terminal asks once, then leaves the case.
        // While a puzzle is open, Esc closes the puzzle instead.
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave) && this.scene.isActive(GameConfig.SCENES.GAME)) {
            if (this.time.now < this.leaveArmedUntil) return GameUtils.leaveCase(this);
            this.leaveArmedUntil = this.time.now + 4000;
        }
        this.refresh();
        if (CaseFile.secondsLeft() === 0) {
            GameUtils.endCase(this, CaseFile.timeUp());
        }
    }
}

window.HudScene = HudScene;
