/**
 * @class MapScene
 * @extends Phaser.Scene
 *
 * @summary
 * Temporary placeholder for the world/area map screen.
 * Displays a title and message, then auto-returns to the Menu Scene.
 *
 * @description
 * Current Placeholder Behavior:
 *  - Displays a centered title "MAP"
 *  - Secondary description explaining this is a placeholder
 *  - Automatically returns to the Menu Scene after a timed delay
 *  - Logging through GameUtils for clean debugging
 *  - Uses global GameConfig palette, fonts, and sizes
 *
 * Intended Future Features:
 *  - Interactive world map / airport map
 *  - Location pins, details, and hover tooltips
 *  - Fast-travel and mission selection
 *  - Zoom & pan controls
 *  - Animated transitions to GameScene or LevelSelectScene
 */
class MapScene extends Phaser.Scene {

    /**
     * Constructs the MapScene.
     */
    constructor() {
        super(GameConfig.SCENES.MAP);
        GameUtils.logger.debug(`[MapScene] Scene constructed: ${GameConfig.SCENES.MAP}`);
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

        this.add.text(width / 2, height * 0.35, 'MAP', {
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
            'This is a placeholder scene.\nA Full world/area map will be implemented here.',
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: `${descFontSize}px`,
                color: P.TEXT.MUTED,
                fontStyle: 'italic',
                align: 'center',
                wordWrap: { width: width * 0.75 }
            }
        ).setOrigin(0.5);

        GameUtils.logger.debug(`[MapScene] Placeholder UI displayed.`);

        // ---------------- Auto-Return to Menu ----------------
        const delay = 8000;
        this.time.delayedCall(delay, () => {
            GameUtils.logger.info(`[MapScene] Auto-returning to Menu after ${delay / 1000}s.`);
            this.scene.start(GameConfig.SCENES.MENU);
        });
    }
}

/**
 * Expose `MapScene` globally for access across all scenes.
 * @global
 * @type {typeof MapScene}
 */
window.MapScene = MapScene;
