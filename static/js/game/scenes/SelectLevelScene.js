/**
 * @class SelectLevelScene
 * @extends Phaser.Scene
 *
 * @summary
 * Temporary placeholder for the level selection screen.
 * Displays a title and message, then auto-returns to the Menu Scene.
 *
 * @description
 * Current Placeholder Behavior:
 *  - Displays a centered title "SELECT LEVEL"
 *  - Secondary description explaining this is a placeholder
 *  - Automatically returns to the Menu Scene after a timed delay
 *  - Logging through GameUtils for clean debugging
 *  - Uses global GameConfig palette, fonts, and sizes
 *
 * Intended Future Features:
 *  - Level buttons or thumbnails
 *  - Scrollable list/grid of available levels
 *  - Difficulty indicators and locks
 *  - Pagination and preview panels
 */
class SelectLevelScene extends Phaser.Scene {

    /**
     * Constructs the SelectLevelScene.
     */
    constructor() {
        super(GameConfig.SCENES.LEVEL_SELECT);
        GameUtils.logger.debug(`[SelectLevelScene] Scene constructed: ${GameConfig.SCENES.LEVEL_SELECT}`);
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

        // ---------------- Background ----------------
        this.cameras.main.setBackgroundColor(P.BACKGROUND.DEFAULT);

        // ---------------- Title ----------------
        const titleFontSize = Math.floor(height * GameConfig.SIZES.TITLE_RATIO);

        this.add.text(width / 2, height * 0.4, 'SELECT LEVEL', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            color: P.TEXT.TITLE,
            fontWeight: '900',
            stroke: P.STROKE,
            strokeThickness: 6,
            shadow: {
                color: P.ACCENTS.PRIMARY,
                blur: 20,
                stroke: false,
                fill: true
            }
        }).setOrigin(0.5);

        // ---------------- Description ----------------
        const descFontSize = Math.floor(height * 0.035);

        this.add.text(width / 2, height * 0.58,
            'This is a placeholder scene.\nSelect level screen will be implemented here.',
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: `${descFontSize}px`,
                color: P.TEXT.MUTED,
                fontStyle: 'italic',
                align: 'center',
                wordWrap: { width: width * 0.75 }
            }
        ).setOrigin(0.5);

        GameUtils.logger.debug(`[SelectLevelScene] Placeholder UI displayed.`);

        // ---------------- Auto-Return to Menu ----------------
        const delay = 10000;
        this.time.delayedCall(delay, () => {
            GameUtils.logger.info(`[SelectLevelScene] Auto-return to Menu after ${delay / 1000}s.`);
            this.scene.start(GameConfig.SCENES.MENU);
        });
    }
}

/**
 * Expose `SelectLevelScene` globally for access across all scenes.
 * @global
 * @type {typeof SelectLevelScene}
 */
window.SelectLevelScene = SelectLevelScene;
