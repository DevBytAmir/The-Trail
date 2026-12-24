// The verdict: who did it, the score, and a place to put it on the leaderboard.
class MissionEndScene extends Phaser.Scene {
    constructor() {
        super(GameConfig.SCENES.END);
    }

    init(data) {
        this.result = data.result;
        this.name = GameState.username || '';
        this.submitted = false;
    }

    create() {
        const P = GameConfig.PALETTE;
        const { width, height } = this.scale;
        const r = this.result;
        const culprit = SessionManager.getImposters()[0];
        const culpritName = culprit ? `${culprit.first_name} ${culprit.last_name}` : 'unknown';

        this.cameras.main.setBackgroundColor(P.BACKGROUND.DEFAULT);
        const cx = width / 2;
        let y = Math.max(60, height / 2 - 260);

        const headline = { 'accused-right': 'CASE SOLVED', 'accused-wrong': 'WRONG SUSPECT', time: 'OUT OF TIME' }[r.outcome];
        const colour = r.solved ? P.LOGIC.SUCCESS_STR : P.LOGIC.DANGER_STR;
        this.add.text(cx, y, headline, {
            fontFamily: P.FONT, fontSize: '44px', color: colour, fontStyle: 'bold'
        }).setOrigin(0.5);

        y += 50;
        const story = r.solved
            ? `${culpritName} is in custody. ${r.missionName}, ${r.difficulty}, closed in ${r.time}.`
            : `It was ${culpritName}. ${r.outcome === 'time' ? 'The clock ran out' : 'The wrong person was accused'}, and the trail went cold.`;
        this.add.text(cx, y, story, {
            fontFamily: P.FONT, fontSize: '17px', color: P.TEXT.MUTED, align: 'center', wordWrap: { width: 640 }
        }).setOrigin(0.5, 0);

        y += 70;
        if (!r.solved) {
            this.add.text(cx, y, `Evidence found: ${r.evidenceCount} of ${Object.keys(CaseFile.EVIDENCE).length}`, {
                fontFamily: P.FONT, fontSize: '16px', color: P.TEXT.PRIMARY
            }).setOrigin(0.5, 0);
            this.addButtons(cx, y + 30);
            return;
        }
        const b = r.breakdown;
        const rows = [
            [`${r.difficulty} case`, b.base],
            [`Evidence found (${r.evidenceCount})`, b.evidence],
            [`Time left (${CaseFile.formatSeconds(r.secondsLeft)})`, b.time]
        ];
        rows.forEach(([label, points]) => {
            this.add.text(cx - 160, y, label, { fontFamily: P.FONT, fontSize: '16px', color: P.TEXT.PRIMARY });
            this.add.text(cx + 160, y, String(points), { fontFamily: P.FONT, fontSize: '16px', color: P.TEXT.PRIMARY }).setOrigin(1, 0);
            y += 26;
        });
        const line = this.add.graphics();
        line.lineStyle(1, P.ACCENTS.PRIMARY, 0.6);
        line.lineBetween(cx - 160, y + 4, cx + 160, y + 4);
        y += 12;
        this.add.text(cx - 160, y, 'Score', { fontFamily: P.FONT, fontSize: '20px', color: P.TEXT.TITLE, fontStyle: 'bold' });
        this.add.text(cx + 160, y, String(r.score), { fontFamily: P.FONT, fontSize: '20px', color: P.TEXT.TITLE, fontStyle: 'bold' }).setOrigin(1, 0);

        y += 44;
        if (r.achievements.length) {
            this.add.text(cx, y, r.achievements.join('   ·   '), {
                fontFamily: P.FONT, fontSize: '15px', color: P.TEXT.SECONDARY
            }).setOrigin(0.5, 0);
            y += 36;
        }

        y = this.createSubmitForm(cx, y);

        this.addButtons(cx, y);
    }

    addButtons(cx, y) {
        const buttons = [
            ['NEW CASE', () => this.scene.start(GameConfig.SCENES.MISSION_SELECT)],
            ['MAIN MENU', () => this.scene.start(GameConfig.SCENES.MENU)]
        ];
        buttons.forEach(([label, action], i) => {
            GameUtils.createButton(this, cx + (i === 0 ? -110 : 110), y + 40, 190, 46, label, action, { fontSize: '16px' });
        });
    }

    createSubmitForm(cx, y) {
        const P = GameConfig.PALETTE;
        this.add.text(cx, y, 'Your name for the leaderboard', {
            fontFamily: P.FONT, fontSize: '14px', color: P.TEXT.MUTED
        }).setOrigin(0.5, 0);

        const box = this.add.graphics();
        box.lineStyle(2, P.ACCENTS.PRIMARY, 1);
        box.strokeRoundedRect(cx - 160, y + 24, 230, 40, 8);
        this.nameText = this.add.text(cx - 148, y + 44, '', {
            fontFamily: 'monospace', fontSize: '18px', color: P.TEXT.PRIMARY
        }).setOrigin(0, 0.5);
        this.status = this.add.text(cx, y + 76, '', {
            fontFamily: P.FONT, fontSize: '14px', color: P.TEXT.SECONDARY
        }).setOrigin(0.5, 0);
        this.submitButton = GameUtils.createButton(this, cx + 125, y + 44, 90, 40, 'SAVE', () => this.submit(), { fontSize: '15px' });
        this.drawName();

        this.input.keyboard.on('keydown', (event) => {
            if (this.submitted) return;
            if (event.key === 'Enter') return this.submit();
            if (event.key === 'Backspace') this.name = this.name.slice(0, -1);
            else if (event.key.length === 1 && /[\w .'-]/.test(event.key) && this.name.length < 20) this.name += event.key;
            this.drawName();
        });
        return y + 100;
    }

    drawName() {
        const cursor = this.submitted ? '' : '_';
        this.nameText.setText(this.name + cursor);
    }

    async submit() {
        const name = this.name.trim();
        if (this.submitted) return;
        if (!/^[\w .'-]{1,20}$/.test(name)) {
            this.status.setText('Use 1 to 20 letters, numbers, spaces or . \' -').setColor(GameConfig.PALETTE.LOGIC.DANGER_STR);
            return;
        }
        this.submitted = true;
        this.drawName();
        GameState.username = name;
        saveSettings();
        this.status.setText('Saving...').setColor(GameConfig.PALETTE.TEXT.SECONDARY);

        const r = this.result;
        try {
            const response = await fetch(GameConfig.API.route('/api/leaderboard'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    score: r.score,
                    time: r.time,
                    difficulty: r.difficulty,
                    casesSolved: r.casesSolved,
                    achievements: r.achievements
                })
            });
            const body = await response.json();
            if (!response.ok) throw new Error(body.error || `HTTP ${response.status}`);
            this.status.setText(body.personalBest ? 'Saved. A new personal best.' : 'Saved. Your best run is still on the board.')
                .setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);
            this.submitButton.setVisible(false);
        } catch (err) {
            GameUtils.logger.warn('[MissionEndScene] Leaderboard save failed:', err);
            this.submitted = false;
            this.drawName();
            this.status.setText('Could not save the score. Try again.').setColor(GameConfig.PALETTE.LOGIC.DANGER_STR);
        }
    }
}

window.MissionEndScene = MissionEndScene;
