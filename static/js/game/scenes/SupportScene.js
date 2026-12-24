// How to play, and who made what the game uses.
class SupportScene extends Phaser.Scene {
    constructor() {
        super(GameConfig.SCENES.SUPPORT);
    }

    create() {
        const { width, height } = this.scale;
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;
        const key = (name) => GameUtils.keyName(GameState.controls[name]);

        this.cameras.main.setBackgroundColor(P.BACKGROUND.DEFAULT);

        this.add.text(width / 2, Math.max(50, height * 0.1), 'HELP & CREDITS', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${Math.floor(height * GameConfig.SIZES.TITLE_RATIO * 0.6)}px`,
            color: P.TEXT.TITLE,
            stroke: P.STROKE,
            strokeThickness: 6
        }).setOrigin(0.5);

        const left = [
            ['HOW TO PLAY', [
                'Pick an airport on the map. Each pin is a case at a real airport, with its weather right now.',
                `Walk with ${key('up')} ${key('left')} ${key('down')} ${key('right')} or the arrow keys. Press ${key('interact')} next to a marked object to examine it, and ${key('leave')} or Esc to put it down again.`,
                'Six objects hold a clue. Solve their puzzles and each clue goes into your case notes. Press Tab to read them, and Esc twice to leave a case.',
                'The name screen opens once you have found the changed passenger records and matched the prints on the knife. Accuse the person they point to. Accuse the wrong one, or run out of time, and the case is lost.'
            ]]
        ];
        const right = [
            ['SCORE', [
                'A solved case earns points for its difficulty, 150 for each clue and 1 for each second left on the clock.',
                'Solving a case opens the next difficulty: Easy, then Medium, Hard and Expert.',
                'Key bindings, volume and your name stay in this browser. Change them in Settings.'
            ]],
            ['CREDITS', [
                'Built with Phaser 3 (phaser.io).',
                'Airport list from OurAirports (ourairports.com), public domain.',
                'Live weather from Open-Meteo (open-meteo.com), CC BY 4.0.',
                'World map drawn from Natural Earth country outlines, public domain.'
            ]]
        ];

        const columnWidth = Math.min(520, width * 0.4);
        const top = Math.max(120, height * 0.2);
        this.writeColumn(left, width / 2 - columnWidth - 30, top, columnWidth);
        this.writeColumn(right, width / 2 + 30, top, columnWidth);

        GameUtils.createButton(this, width / 2, height - 70, 200, 48, 'BACK', () => this.back(), { fontSize: '16px' });
        this.input.keyboard.on('keydown-ESC', () => this.back());
        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);
        this.keyLeave.on('down', () => this.back());
    }

    writeColumn(sections, x, y, columnWidth) {
        const P = GameConfig.PALETTE;
        sections.forEach(([heading, paragraphs]) => {
            this.add.text(x, y, heading, { fontFamily: P.FONT, fontSize: '15px', color: P.TEXT.TITLE, fontStyle: 'bold' });
            y += 30;
            paragraphs.forEach((text) => {
                const t = this.add.text(x, y, text, {
                    fontFamily: P.FONT, fontSize: '16px', color: P.TEXT.MUTED, lineSpacing: 5, wordWrap: { width: columnWidth }
                });
                y += t.height + 12;
            });
            y += 18;
        });
    }

    back() {
        this.scene.start(GameConfig.SCENES.MENU);
    }
}

window.SupportScene = SupportScene;
