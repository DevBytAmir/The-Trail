/**
 * @class PuzzleUtils
 * @summary
 * Utility methods for Phaser puzzles: panel, background, UI, and buttons.
 */
class PuzzleUtils {

    /**
     * Closes the current puzzle scene and resumes any paused scenes.
     * @param {Phaser.Scene} scene
     * @param {string[]} pausedScenes
     */
    static handleClose(scene, pausedScenes = []) {
        pausedScenes.forEach(key => scene.scene.resume(key));
        scene.scene.stop();
    }

    /**
     * Calculates and updates the panel bounds for centering.
     * @param {Phaser.Scene} scene
     * @param {number} panelWidth
     * @param {number} panelHeight
     * @returns {{panelX:number,panelY:number}}
     */
    static updatePanelBounds(scene, panelWidth, panelHeight) {
        const panelX = (scene.scale.width - panelWidth) / 2;
        const panelY = (scene.scale.height - panelHeight) / 2;
        return { panelX, panelY };
    }

    /**
     * Creates a styled background with noise and grid.
     * @param {Phaser.Scene} scene
     * @param {number} panelWidth
     * @param {number} panelHeight
     * @returns {{bgGraphics: Phaser.GameObjects.Graphics, grid: Phaser.GameObjects.Grid,
     *   noise: Phaser.GameObjects.Rectangle}}
     */
    static createBackground(scene, panelWidth, panelHeight) {
        const bgGraphics = scene.add.graphics();
        const grid = scene.add.grid(
            scene.scale.width / 2, scene.scale.height / 2,
            panelWidth, panelHeight,
            50, 50, GameConfig.PALETTE.BACKGROUND.DEFAULT, 0,
            GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 0.1
        );

        const noise = scene.add.rectangle(
            scene.scale.width / 2, scene.scale.height / 2,
            panelWidth, panelHeight,
            0xffffff, 0.03
        ).setBlendMode(Phaser.BlendModes.ADD);

        scene.time.addEvent({
            delay: 80,
            loop: true,
            callback: () => noise?.setAlpha(Phaser.Math.FloatBetween(0.01, 0.04))
        });

        return { bgGraphics, grid, noise };
    }

    /**
     * Rebuilds the background and positions noise/grid correctly.
     * @param {Phaser.Scene} scene
     * @param {Phaser.GameObjects.Graphics} bgGraphics
     * @param {Phaser.GameObjects.Grid} grid
     * @param {Phaser.GameObjects.Rectangle} noise
     * @param {number} panelX
     * @param {number} panelY
     * @param {number} panelWidth
     * @param {number} panelHeight
     * @param {number} w
     * @param {number} h
     */
    static rebuildBackground(scene, bgGraphics, grid, noise, panelX, panelY, panelWidth, panelHeight, w, h) {
        if (!bgGraphics) return;

        bgGraphics.clear();
        bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.OVERLAY, 0.75);
        bgGraphics.fillRect(0, 0, w, h);
        bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

        const r = 16;
        bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.DEFAULT, 1);
        bgGraphics.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, r);

        bgGraphics.lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
        bgGraphics.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, r);

        if (grid?.scene) grid.setPosition(w / 2, h / 2);
        if (noise?.scene) noise.setPosition(w / 2, h / 2);
    }

    /**
     * Creates a footer container with a close button.
     * * @param {Phaser.Scene} scene
     * @param {number} panelX
     * @param {number} panelY
     * @param {number} panelWidth
     * @param {number} panelHeight
     * @param {number} footerHeight
     * @param {Function} [closeCallback]
     * @returns {{footerContainer: Phaser.GameObjects.Container, btnClose: Phaser.GameObjects.Container,
     *   footerDivider: Phaser.GameObjects.Rectangle}}
     */
    static createUI(scene, panelX, panelY, panelWidth, panelHeight, footerHeight = 70, closeCallback) {
        const footerContainer = scene.add.container(0, 0);
        const footerDivider = scene.add.rectangle(0, 0, panelWidth, 1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const finalCloseCallback = closeCallback || (() => {
            console.warn("PuzzleUtils: Using default handleClose without pausedScenes context. Ensure closeCallback is passed if required.");
            PuzzleUtils.handleClose(scene);
        });

        const btnClose = PuzzleUtils.createButton(scene, "CLOSE", 0, footerHeight / 2, finalCloseCallback);
        footerContainer.add([footerDivider, btnClose]).setDepth(100);
        PuzzleUtils.repositionUI(scene, footerContainer, panelY, panelHeight, footerHeight);

        return { footerContainer, btnClose, footerDivider };
    }

    /**
     * Creates a styled button container.
     * @param {Phaser.Scene} scene
     * @param {string} label
     * @param {number} x
     * @param {number} y
     * @param {Function} callback
     * @returns {Phaser.GameObjects.Container}
     */
    static createButton(scene, label, x, y, callback) {
        const btn = scene.add.container(x, y);
        const w = 130, h = 40, r = 10;
        const bg = scene.add.graphics();

        const drawBtn = (mode) => {
            bg.clear();
            let fillColor = (mode === 'hover') ? GameConfig.PALETTE.BUTTON.FILL.HOVER : (mode === 'down' ? GameConfig.PALETTE.BUTTON.FILL.DOWN : GameConfig.PALETTE.BUTTON.FILL.DEFAULT);
            let lineColor = (mode === 'hover') ? GameConfig.PALETTE.BUTTON.BORDER.COLOR_HOVER : GameConfig.PALETTE.BUTTON.BORDER.COLOR_DEFAULT;
            let alpha = (mode === 'down') ? 0.4 : 1;
            bg.fillStyle(fillColor, alpha);
            bg.lineStyle(2, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };
        drawBtn('default');

        const text = scene.add.text(0, 0, label, { fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', fontStyle: 'bold', color: '#FFFFFF' }).setOrigin(0.5);
        btn.add([bg, text]).setSize(w, h).setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => { drawBtn('hover'); scene.tweens.add({ targets: btn, scale: 1.02, duration: 100 }); });
        btn.on('pointerout', () => { drawBtn('default'); scene.tweens.add({ targets: btn, scale: 1, duration: 100 }); });
        btn.on('pointerdown', () => { drawBtn('down'); scene.tweens.add({ targets: btn, scale: 0.98, duration: 50 }); scene.time.delayedCall(100, callback); });
        btn.on('pointerup', () => { drawBtn('hover'); });

        return btn;
    }

    /**
     * Positions the footer container at the bottom of the panel.
     * @param {Phaser.Scene} scene
     * @param {Phaser.GameObjects.Container} footerContainer
     * @param {number} panelY
     * @param {number} panelHeight
     * @param {number} footerHeight
     */
    static repositionUI(scene, footerContainer, panelY, panelHeight, footerHeight) {
        if (!scene || !scene.scale || !footerContainer) {
            console.warn('repositionUI: invalid parameters');
            return;
        }

        const cx = scene.scale.width / 2;
        const footerY = panelY + panelHeight - footerHeight;

        footerContainer.setPosition(cx, footerY);
    }

    /**
     * Adds a safe resize listener to a Phaser.Scene.
     * Ensures cameras and UI are updated only if initialized.
     * @param {Phaser.Scene} scene
     * @param {Function} [onResizeCallback] Optional additional callback to run on resize
     */
    static addSafeResizeListener(scene, onResizeCallback) {
        scene.scale.on("resize", (gameSize) => {
            if (scene.cameras && scene.cameras.main) {
                scene.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
            }

            if (typeof scene.updatePanelBounds === "function") scene.updatePanelBounds();
            if (typeof scene.rebuildBackground === "function") {
                scene.rebuildBackground(
                    gameSize.width,
                    gameSize.height
                );
            }

            if (typeof scene.repositionUI === "function") scene.repositionUI();
            if (typeof scene.updateScrollMasks === "function") scene.updateScrollMasks();

            if (scene.mainContainer) {
                scene.mainContainer.setPosition(scene.panelX, scene.panelY);
            }

            if (typeof onResizeCallback === "function") onResizeCallback(gameSize);
        });
    };
}

window.PuzzleUtils = PuzzleUtils;
