/**
 * @class SupportScene
 * @extends Phaser.Scene
 *
 * @summary
 * Temporary placeholder for the Help & Credits interface.
 * Displays a title and message, then auto-returns to the Menu Scene.
 *
 * @description
 * Current Placeholder Behavior:
 *  - Displays a centered title "HELP & CREDITS"
 *  - Secondary description explaining this is a placeholder
 *  - Automatically returns to the Menu Scene after a timed delay
 *  - Logging through GameUtils for clean debugging
 *  - Uses global GameConfig palette, fonts, and sizes
 *
 * Intended Future Features:
 *  - Credits for developers, contributors, and assets
 *  - Support contacts and help resources
 *  - Possibly FAQ panels, scrollable info lists, or external link buttons
 */
class SupportScene extends Phaser.Scene {

    /**
     * Constructs the SupportScene.
     */
    constructor() {
        super(GameConfig.SCENES.SUPPORT);
        GameUtils.logger.debug(`[SupportScene] Scene constructed: ${GameConfig.SCENES.SUPPORT}`);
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

        this.add.text(width / 2, height * 0.35, 'HELP & CREDITS', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            color: P.TEXT.TITLE,
            fontWeight: '900',
            stroke: P.STROKE,
            strokeThickness: 6,
            shadow: {
                color: P.ACCENTS.PRIMARY,
                blur: 20,
                fill: true
            }
        }).setOrigin(0.5);

        // ---------------- Description ----------------
        const descFontSize = Math.floor(height * 0.035);

        this.add.text(
            width / 2,
            height * 0.58,
            'This is a placeholder scene.\nSupport and credits information will be implemented here.',
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: `${descFontSize}px`,
                color: P.TEXT.MUTED,
                fontStyle: 'italic',
                align: 'center',
                wordWrap: { width: width * 0.75 }
            }
        ).setOrigin(0.5);

        GameUtils.logger.debug(`[SupportScene] Placeholder UI displayed.`);

        // ---------------- Auto-Return to Menu ----------------
        const delay = 10000;
        this.time.delayedCall(delay, () => {
            GameUtils.logger.info(`[SupportScene] Returning to menu after ${delay / 1000}s placeholder wait.`);
            this.scene.start(GameConfig.SCENES.MENU);
        });
    }
}

/**
 * Expose `SupportScene` globally for access across all scenes.
 * @global
 * @type {typeof SupportScene}
 */
window.SupportScene = SupportScene;
