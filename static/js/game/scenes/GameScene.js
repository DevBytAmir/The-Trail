/**
 * @class GameScene
 * @extends Phaser.Scene
 *
 * @summary
 * Temporary placeholder for the main gameplay scene.
 * Displays a title and message, then auto-returns to the Menu Scene.
 *
 * @description
 * Current Placeholder Behavior:
 *  - Displays a centered title "GAMEPLAY PLACEHOLDER"
 *  - Secondary description explaining this is a placeholder
 *  - Automatically returns to the Menu Scene after a timed delay
 *  - Logging through GameUtils for clean debugging
 *  - Uses global GameConfig palette, fonts, and sizes
 *
 * Intended Future Features:
 *  - Full game mechanics: movement, puzzles, objectives
 *  - HUD and score display
 *  - Audio/visual feedback and effects
 *  - Tilemaps, NPCs, and interactive elements
 */
class GameScene extends Phaser.Scene {

    /**
     * Constructs the GameScene.
     */
    constructor() {
        super(GameConfig.SCENES.GAME);
        GameUtils.logger.debug(`[GameScene] Scene constructed: ${GameConfig.SCENES.GAME}`);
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
        const titleFontSize = Math.floor(height * GameConfig.SIZES.TITLE_RATIO * 1.1);
        this.add.text(width / 2, height * 0.4, 'GAMEPLAY PLACEHOLDER', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            color: P.TEXT.TITLE,
            fontWeight: '900',
            stroke: P.STROKE,
            strokeThickness: 6,
            shadow: {
                color: P.ACCENTS.PRIMARY,
                blur: 22,
                stroke: true,
                fill: true
            }
        }).setOrigin(0.5);

        // ---------------- Description ----------------
        const descFontSize = Math.floor(height * 0.035);
        this.add.text(width / 2, height * 0.58,
            'This is a placeholder scene.\nGameplay module will be implemented here.',
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: `${descFontSize}px`,
                color: P.TEXT.MUTED,
                fontStyle: 'italic',
                align: 'center',
                wordWrap: { width: width * 0.75 }
            }
        ).setOrigin(0.5);

        GameUtils.logger.debug(`[GameScene] Placeholder UI displayed.`);

        // ---------------- Auto-Return to Menu ----------------
        const delay = 10000;
        this.time.delayedCall(delay, () => {
            GameUtils.logger.info(`[GameScene] Auto-return to Menu after ${delay / 1000}s.`);
            this.scene.start(GameConfig.SCENES.MENU);
        });
    }
}

/**
 * Expose `GameScene` globally for access across all scenes.
 * @global
 * @type {typeof GameScene}
 */
window.GameScene = GameScene;
