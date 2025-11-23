/**
 * @class ShopScene
 * @extends Phaser.Scene
 *
 * @summary
 * Temporary placeholder for the Upgrade Shop.
 * Displays a title and message, then auto-returns to the Menu Scene.
 *
 * @description
 * Current Placeholder Behavior:
 *  - Displays a centered title "UPGRADE SHOP"
 *  - Secondary description explaining this is a placeholder
 *  - Automatically returns to the Menu Scene after a timed delay
 *  - Logging through GameUtils for clean debugging
 *  - Uses global GameConfig palette, fonts, and sizes
 *
 * Intended Future Features:
 *  - Scrolling inventory list
 *  - Sound effects and animations for transactions
 */
class ShopScene extends Phaser.Scene {

    /**
     * Constructs the ShopScene.
     */
    constructor() {
        super(GameConfig.SCENES.SHOP);
        GameUtils.logger.debug(`[ShopScene] Scene constructed: ${GameConfig.SCENES.SHOP}`);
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

        this.add.text(width / 2, height * 0.35, 'UPGRADE SHOP', {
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
            'This is a placeholder scene.\nShop functionality will be implemented here.',
            {
                fontFamily: A.FONT.PRIMARY,
                fontSize: `${descFontSize}px`,
                color: P.TEXT.MUTED,
                fontStyle: 'italic',
                align: 'center',
                wordWrap: { width: width * 0.75 }
            }
        ).setOrigin(0.5);

        GameUtils.logger.debug(`[ShopScene] Placeholder UI displayed.`);

        // ---------------- Auto-Return to Menu ----------------
        const delay = 10000;
        this.time.delayedCall(delay, () => {
            GameUtils.logger.info(`[ShopScene] Auto-returning to Menu after ${delay / 1000}s.`);
            this.scene.start(GameConfig.SCENES.MENU);
        });
    }
}

/**
 * Expose `ShopScene` globally for access across all scenes.
 * @global
 * @type {typeof ShopScene}
 */
window.ShopScene = ShopScene;
