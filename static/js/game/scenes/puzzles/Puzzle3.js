/**
 * @class Puzzle3
 * @extends Phaser.Scene
 *
 * @summary
 * Temporary placeholder for testing transitions and layout.
 * Displays a title and message, then auto-returns to the Map Scene.
 *
 * @description
 * Current Placeholder Behavior:
 *  - Displays a centered title "PUZZLE 3"
 *  - Secondary description explaining this is a placeholder
 *  - Automatically returns to the Map Scene after a timed delay
 *  - Logging through GameUtils for clean debugging
 *  - Uses global GameConfig palette, fonts, and sizes
 */
class Puzzle3 extends Phaser.Scene {

    /**
     * Constructs the Puzzle3.
     */
    constructor() {
        super(GameConfig.SCENES.PUZZLES.P3);
        GameUtils.logger.debug(`[Puzzle3] Scene constructed: ${GameConfig.SCENES.PUZZLES.P3}`);
    }

    /**
     * Preloads assets needed for the scene.
     * @private
     */
    preload() {
        // Placeholder
    }

    /**
     * Creates the placeholder UI elements and schedules automatic return.
     */
    create() {
        const { width, height } = this.scale;
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;

        // ------------------ Background ------------------
        this.cameras.main.setBackgroundColor(P.BACKGROUND.DEFAULT);

        // ------------------ Title ------------------
        const titleFontSize = Math.floor(height * GameConfig.SIZES.TITLE_RATIO);

        this.add.text(width / 2, height * 0.35, 'PUZZLE 3', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            color: P.TEXT.TITLE,
            fontWeight: '900',
            stroke: P.STROKE,
            strokeThickness: 6,
            shadow: {
                color: P.ACCENTS.PRIMARY,
                blur: 25,
                stroke: true,
                fill: true
            }
        }).setOrigin(0.5);

        // ------------------ Explanation Text ------------------
        const descriptionFontSize = Math.floor(height * 0.035);

        this.add.text(
            width / 2,
            height * 0.55,
            'This is a placeholder scene.\nPuzzle 3 will be implemented here.',
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: `${descriptionFontSize}px`,
                color: P.TEXT.MUTED,
                align: 'center',
                fontStyle: 'italic',
                wordWrap: { width: width * 0.7 }
            }
        ).setOrigin(0.5);

        GameUtils.logger.info(`[Puzzle3] Placeholder text displayed.`);

        // ---------------- Auto-Return to Map ----------------
        const delayMs = 10000;
        this.time.delayedCall(delayMs, () => {
            GameUtils.logger.info(`[Puzzle3] Auto-return triggered after ${delayMs / 1000}s.`);
            this.scene.start(GameConfig.SCENES.MAP);
        });
    }
}

/**
 * Expose `Puzzle3` globally for access across all scenes.
 * @global
 * @type {typeof Puzzle3}
 */
window.Puzzle3 = Puzzle3;
