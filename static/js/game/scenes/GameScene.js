const THEME_P1 = {
    BACKGROUND: {
        DEFAULT: 0x0c0c10,
        CONTAINER: 0x171720
    },
    ACCENTS: {
        PRIMARY: 0xFFB74D,
        SECONDARY: 0x5DADE2
    },
    STROKE: 0x000000,
    INTERNAL_HIGHLIGHT: 0x333340,
    TEXT: {
        TITLE: '#FFB74D',
        PRIMARY: '#FFFFFF',
        MUTED: '#e5e5e5ff'
    },
    BUTTON: {
        TEXT: { DEFAULT: '#FFFFFF', HOVER: '#FFFFFF' },
        SCALE_HOVER: 1.02,
        SCALE_DOWN: 0.98,
        BORDER: {
            WIDTH_DEFAULT: 2,
            WIDTH_HOVER: 2,
            WIDTH_DOWN: 1,
            COLOR_DEFAULT: 0xFFB74D,
            COLOR_HOVER: 0x5DADE2,
            COLOR_DOWN: 0xFFB74D
        },
        FILL: {
            DEFAULT: 0x171720,
            HOVER: 0x2A2A38,
            DOWN: 0xFFB74D,
            ALPHA_DEFAULT: 1,
            ALPHA_DOWN: 0.4
        },
        RADIUS: 10
    },
    FONT: 'Arial, Verdana, sans-serif'
};

const PUZZLE_CONFIG = [
    { key: 'Puzzle1', x: 400, y: 400 },
    { key: 'Puzzle2', x: 1000, y: 300 },
    { key: 'Puzzle3', x: 1600, y: 400 },
    { key: 'Puzzle5', x: 400, y: 1000 },
    { key: 'Puzzle6', x: 1000, y: 1000 },
    { key: 'Puzzle7', x: 1600, y: 1000 },
    { key: 'Puzzle8', x: 1000, y: 1600 }
];

/**
 * @class GameScene
 * @extends Phaser.Scene
 */
class GameScene extends Phaser.Scene {

    constructor() {
        super(GameConfig.SCENES.GAME);
        GameUtils.logger.debug(`[GameScene] Scene constructed: ${GameConfig.SCENES.GAME}`);

        this.player = null;
        this.cursors = null;
        this.wasd = null;
        this.keyE = null;
        this.dots = null;
        this.interactionText = null;
        this.speed = 250;

        this.selected = "woman";
        this.lastDirection = "down";

        this.isDrawing = false;
        this.startX = 0;
        this.startY = 0;
        this.rectangleGraphics = null;
    }

    preload() {
        this.load.image(GameConfig.ASSETS.IMAGES.GAME_BACKGROUND.key, GameConfig.ASSETS.IMAGES.GAME_BACKGROUND.file);

        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.MAN.WALK.key, GameConfig.ASSETS.IMAGES.SPRITES.MAN.WALK.file, { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.MAN.IDLE.key, GameConfig.ASSETS.IMAGES.SPRITES.MAN.IDLE.file, { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.WALK.key, GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.WALK.file, { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.IDLE.key, GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.IDLE.file, { frameWidth: 64, frameHeight: 64 });
    }

    create() {
        const { width, height } = this.scale;
        GameUtils.logger.debug(`[GameScene] Starting Gameplay.`);

        this.physics.world.drawDebug = false;
        if (this.physics.world.debugGraphic) {
            this.physics.world.debugGraphic.clear();
            this.physics.world.debugGraphic.destroy();
        }

        const mapSize = 1024;

        const bg = this.add.tileSprite(0, 0, mapSize, mapSize, GameConfig.ASSETS.IMAGES.GAME_BACKGROUND.key);
        bg.setOrigin(0, 0);
        bg.setTint(0xdddddd);
        const bgWidth = bg.width || mapSize;
        const bgHeight = bg.height || mapSize;

        if (bgWidth !== mapSize || bgHeight !== mapSize) {
            bg.setDisplaySize(bgWidth, bgHeight);
        }

        this.physics.world.setBounds(0, 0, mapSize, mapSize);

        const walkingSheet = this.selected + "-walk";
        const idleSheet = this.selected + "-idle";

        if (this.textures.exists(walkingSheet)) {
            this.createAnimations(walkingSheet, idleSheet);
        } else {
            console.warn("Spritesheets not found.");
        }

        const dotGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        dotGraphics.fillStyle(0xffff00);
        dotGraphics.fillCircle(16, 16, 16);
        dotGraphics.generateTexture('dotTexture', 32, 32);
        dotGraphics.destroy();

        this.player = this.physics.add.sprite(400, 300, idleSheet);
        this.player.setScale(1);
        this.player.body.setSize(32, 32);
        this.player.body.setOffset(16, 32);
        this.player.setCollideWorldBounds(true);
        this.safePlayAnimation(this.selected + "-idle-down");

        this.walls = this.physics.add.staticGroup();
        const wallData = [
            { x: 341.5, y: 237.5, width: 33.5, height: 263 },
            { x: 28.5, y: 216, width: 314, height: 101 },
            { x: 156.5, y: 368.5, width: 24, height: 11 },
            { x: 373.5, y: 230.5, width: 262, height: 112.5 },
            { x: 634.5, y: 253.5, width: 46, height: 111 },
            { x: 454, y: 319, width: 147.5, height: 59.5 },
            { x: 679, y: 240.5, width: 344.5, height: 132 },
            { x: 679.5, y: 413.5, width: 316.5, height: 97 },
            { x: 680.5, y: 511, width: 37, height: 67 },
            { x: 975, y: 413.5, width: 48.5, height: 609.5 },
            { x: 0, y: 972, width: 1022.5, height: 48.5 },
            { x: 341, y: 608, width: 33.5, height: 275 },
            { x: 0, y: 723.5, width: 345, height: 108 },
            { x: 647.5, y: 616.5, width: 30.5, height: 173.5 },
            { x: 646, y: 614.5, width: 331, height: 97 },
            { x: 340.5, y: 938, width: 33.5, height: 46.5 },
            { x: 5.481540930979122, y: 234.5, width: 20.829855537720732, height: 786 },
            { x: 488.45184590690207, y: 714, width: 43.304173354735155, height: 21 }, //flowers
            { x: 747.3715890850722, y: 801, width: 26.311396468699854, height: 20.5 },
            { x: 820.2760834670946, y: 797, width: 30.148475120385342, height: 24 },
            { x: 745.1789727126805, y: 885, width: 26.859550561797846, height: 21 },
            { x: 824.661316211878, y: 884.5, width: 26.311396468699854, height: 20.5 },
        ];

        wallData.forEach(wall => {
            const wallRect = this.add.rectangle(wall.x + wall.width / 2, wall.y + wall.height / 2, wall.width, wall.height, 0x000000, 0);
            wallRect.setVisible(false);
            this.physics.add.existing(wallRect, true);
            this.walls.add(wallRect);
        });
        this.physics.add.collider(this.player, this.walls);

        this.dots = this.physics.add.group();
        PUZZLE_CONFIG.forEach(config => {
            const dot = this.dots.create(config.x, config.y, 'dotTexture');
            dot.setImmovable(true);
            dot.setData('puzzleKey', config.key);
        });

        const borderGraphics = this.add.graphics();
        borderGraphics.lineStyle(10, THEME_P1.ACCENTS.PRIMARY, 1);
        borderGraphics.strokeRect(0, 0, mapSize, mapSize);

        this.interactionText = this.add.text(0, 0, "Press 'E' to interact", {
            fontFamily: THEME_P1.FONT,
            fontSize: '16px',
            color: THEME_P1.TEXT.PRIMARY,
            backgroundColor: '#000000',
            padding: { x: 10, y: 6 }
        });

        this.interactionText.setStyle({
            backgroundColor: '#' + THEME_P1.BUTTON.FILL.DEFAULT.toString(16),
            fixedWidth: 0
        });
        this.interactionText.setStroke(THEME_P1.BUTTON.BORDER.COLOR_DEFAULT, 2);

        this.interactionText.setOrigin(0.5, 1.5);
        this.interactionText.setVisible(false);
        this.interactionText.setDepth(100);

        this.cameras.main.setBounds(0, 0, mapSize, mapSize);
        this.cameras.main.startFollow(this.player, true);
        this.cameras.main.setZoom(1.2);
        this.cameras.main.roundPixels = true;

        this.cursors = this.input.keyboard.createCursorKeys();

        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D
        });

        this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

        this.rectangleGraphics = this.add.graphics();
        this.rectangleGraphics.setDepth(1000);
        this.input.on('pointerdown', (pointer) => {
            const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
            this.isDrawing = true;
            this.startX = worldPoint.x;
            this.startY = worldPoint.y;
        });

        this.input.on('pointerup', (pointer) => {
            if (this.isDrawing) {
                const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                const endX = worldPoint.x;
                const endY = worldPoint.y;

                const x = Math.min(this.startX, endX);
                const y = Math.min(this.startY, endY);
                const width = Math.abs(endX - this.startX);
                const height = Math.abs(endY - this.startY);

                console.log({ x, y, width, height });

                this.rectangleGraphics.clear();
                this.isDrawing = false;
            }

            this.checkInteraction();
        });
    }

    createAnimations(walkKey, idleKey) {
        this.anims.create({ key: this.selected + "-idle-down", frames: this.anims.generateFrameNumbers(idleKey, { start: 0, end: 4 }), frameRate: 5, repeat: -1 });
        this.anims.create({ key: this.selected + "-idle-left", frames: this.anims.generateFrameNumbers(idleKey, { start: 5, end: 9 }), frameRate: 5, repeat: -1 });
        this.anims.create({ key: this.selected + "-idle-right", frames: this.anims.generateFrameNumbers(idleKey, { start: 10, end: 14 }), frameRate: 5, repeat: -1 });
        this.anims.create({ key: this.selected + "-idle-up", frames: this.anims.generateFrameNumbers(idleKey, { start: 15, end: 19 }), frameRate: 5, repeat: -1 });

        this.anims.create({ key: this.selected + "-walk-down", frames: this.anims.generateFrameNumbers(walkKey, { start: 0, end: 6 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: this.selected + "-walk-left", frames: this.anims.generateFrameNumbers(walkKey, { start: 7, end: 13 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: this.selected + "-walk-right", frames: this.anims.generateFrameNumbers(walkKey, { start: 14, end: 20 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: this.selected + "-walk-up", frames: this.anims.generateFrameNumbers(walkKey, { start: 21, end: 27 }), frameRate: 10, repeat: -1 });
    }

    update(time, delta) {
        if (!this.player) return;
        this.handleMovementAndAnimation();
        this.handleMovementAndAnimation();
        this.handleInteractionUpdates();
    }

    handleRectangleDrawing() {
        if (this.isDrawing && this.input.activePointer.isDown) {
            const worldPoint = this.cameras.main.getWorldPoint(this.input.activePointer.x, this.input.activePointer.y);
            const currentX = worldPoint.x;
            const currentY = worldPoint.y;

            const x = Math.min(this.startX, currentX);
            const y = Math.min(this.startY, currentY);
            const width = Math.abs(currentX - this.startX);
            const height = Math.abs(currentY - this.startY);

            this.rectangleGraphics.clear();
            this.rectangleGraphics.lineStyle(2, 0xff0000, 1);
            this.rectangleGraphics.strokeRect(x, y, width, height);
        }
    }

    handleMovementAndAnimation() {
        this.player.setVelocity(0);

        let dx = 0;
        let dy = 0;
        let moving = false;

        if (this.cursors.left.isDown || this.wasd.left.isDown) {
            dx = -1;
            this.lastDirection = "left";
        } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
            dx = 1;
            this.lastDirection = "right";
        }

        if (this.cursors.up.isDown || this.wasd.up.isDown) {
            dy = -1;
            this.lastDirection = "up";
        } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
            dy = 1;
            this.lastDirection = "down";
        }

        if (dx !== 0 || dy !== 0) {
            moving = true;
            const vector = new Phaser.Math.Vector2(dx, dy).normalize().scale(this.speed);
            this.player.setVelocity(vector.x, vector.y);
        }

        if (moving) {
            this.safePlayAnimation(this.selected + "-walk-" + this.lastDirection, true);
        } else {
            this.safePlayAnimation(this.selected + "-idle-" + this.lastDirection, true);
        }
    }

    handleInteractionUpdates() {
        if (Phaser.Input.Keyboard.JustDown(this.keyE)) {
            this.checkInteraction();
        }

        const interactionRadius = 100;
        let closestDot = null;
        let closestDist = Infinity;

        this.dots.getChildren().forEach(dot => {
            const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, dot.x, dot.y);

            if (dist < interactionRadius) {
                dot.setTint(0x0000ff);
            } else {
                dot.clearTint();
            }

            if (dist < closestDist) {
                closestDist = dist;
                closestDot = dot;
            }
        });

        if (closestDot && closestDist < interactionRadius) {
            this.interactionText.setVisible(true);
            const puzzleKey = closestDot.getData('puzzleKey');
            this.interactionText.setText(`Press 'E' to open ${puzzleKey}`);
            this.interactionText.setPosition(closestDot.x, closestDot.y - 25);
        } else {
            this.interactionText.setVisible(false);
        }
    }

    checkInteraction() {
        const interactionRadius = 100;

        let closestDot = null;
        let closestDist = Infinity;

        this.dots.getChildren().forEach(dot => {
            const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, dot.x, dot.y);
            if (dist < closestDist) {
                closestDist = dist;
                closestDot = dot;
            }
        });

        if (closestDot && closestDist < interactionRadius) {
            this.launchSomething(closestDot);
        }
    }

    launchSomething(dot) {
        if (!dot) return;

        this.player.setVelocity(0);

        const puzzleKey = dot.getData('puzzleKey');

        if (puzzleKey) {
            this.scene.launch(puzzleKey);
        } else {
            console.warn("No puzzle key assigned to this dot.");
        }
    }

    safePlayAnimation(key, ignoreIfPlaying = false) {
        if (this.anims.exists(key)) {
            this.player.anims.play(key, ignoreIfPlaying);
        }
    }
}

window.GameScene = GameScene;