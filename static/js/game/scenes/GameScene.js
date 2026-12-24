// The objects in the terminal that open a puzzle. Each one except the name screen holds a clue.
const PUZZLE_CONFIG = [
    { key: 'Puzzle1', evidence: 'P1', action: 'examine the CCTV tapes', x: 232.7, y: 901.2, texture: 'cliptape', scale: 0.05 },
    { key: 'Puzzle2', evidence: 'P2', action: 'piece together the torn boarding pass', x: 752.7, y: 885.2, texture: 'rippedbp', scale: 0.03 },
    { key: 'Puzzle3', evidence: 'P3', action: 'open the fuse box', x: 955.6, y: 485.1, texture: 'electricity', scale: 0.05 },
    { key: 'Puzzle4', evidence: 'P4', action: 'check the passenger records', x: 528.6, y: 335.1, texture: 'computer', scale: 0.08 },
    { key: 'Puzzle5', evidence: 'P5', action: 'dust the knife for prints', x: 600, y: 520, texture: 'station-knife', scale: 1 },
    { key: 'Puzzle6', evidence: 'P6', action: 'use the fingerprint scanner', x: 136.8, y: 294.2, texture: 'fingerprintscanner', scale: 0.03 },
    { key: 'Puzzle7', evidence: null, action: 'accuse a passenger', x: 825.2, y: 680.2, texture: 'namescreen', scale: 0.05 },
];

class GameScene extends Phaser.Scene {
    constructor() {
        super(GameConfig.SCENES.GAME);

        this.player = null;
        this.cursors = null;
        this.wasd = null;
        this.keyInteract = null;
        this.interactionText = null;
        this.speed = 250;

        this.selected = "man";
        this.lastDirection = "down";

        this.npcs = null;
        this.wallData = null;

        this.isInteractionOnCooldown = false;
    }

    preload() {
        this.load.image(GameConfig.ASSETS.IMAGES.GAME_BACKGROUND.key, GameConfig.ASSETS.IMAGES.GAME_BACKGROUND.file);

        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.MAN.WALK.key, GameConfig.ASSETS.IMAGES.SPRITES.MAN.WALK.file, { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.MAN.IDLE.key, GameConfig.ASSETS.IMAGES.SPRITES.MAN.IDLE.file, { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.WALK.key, GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.WALK.file, { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet(GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.IDLE.key, GameConfig.ASSETS.IMAGES.SPRITES.WOMAN.IDLE.file, { frameWidth: 64, frameHeight: 64 });

        this.load.image('electricity', 'static/assets/images/puzzles/electricity.png');
        this.load.image('computer', 'static/assets/images/puzzles/computer.png');
        this.load.image('fingerprintscanner', '/static/assets/images/puzzles/fingerprintscanner.webp');
        this.load.image('cliptape', 'static/assets/images/puzzles/cliptape.png');
        this.load.image('rippedbp', 'static/assets/images/puzzles/rippedbp.png');
        this.load.image('namescreen', 'static/assets/images/puzzles/namescreen.png');

        this.loadNPCSprites();
    }

    create() {
        const { width, height } = this.scale;
        // The scene object is reused for every case, so clear what the last case left behind.
        this.isInteractionOnCooldown = false;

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

        this.createThunderstormEffect(mapSize);

        const walkingSheet = this.selected + "-walk";
        const idleSheet = this.selected + "-idle";

        if (this.textures.exists(walkingSheet)) {
            this.createAnimations(walkingSheet, idleSheet);
        } else {
            console.warn("Spritesheets not found.");
        }

        this.createNPCAnimations();
        this.createKnifeTexture();

        this.puzzleInteractables = this.physics.add.staticGroup();
        PUZZLE_CONFIG.forEach(config => {
            const obj = this.puzzleInteractables.create(config.x, config.y, config.texture);
            obj.setScale(config.scale);
            obj.refreshBody();
            obj.body.setSize(obj.body.width, obj.body.height * 0.5);
            obj.body.setOffset(0, obj.body.height * 0.5);
            obj.setDepth(9);
            obj.setData('config', config);
            obj.marker = this.add.circle(config.x, config.y - obj.displayHeight / 2 - 8, 4, GameConfig.PALETTE.ACCENTS.PRIMARY)
                .setDepth(10);
            this.tweens.add({ targets: obj.marker, y: obj.marker.y - 4, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        });

        this.player = this.physics.add.sprite(400, 300, idleSheet);
        this.player.setScale(1);
        this.player.body.setSize(32, 32);
        this.player.body.setOffset(16, 32);
        this.player.setCollideWorldBounds(true);
        this.safePlayAnimation(this.selected + "-idle-down");

        this.walls = this.physics.add.staticGroup();
        this.wallData = [
            { x: 378.524937633628, y: 245.66667597823638, width: 252.07126543910778, height: 93.33332962460005 },
            { x: 459.08592105040685, y: 341.50000296036393, width: 132.68581519637877, height: 28.333332207467834 },
            { x: 639.8592128951377, y: 271.83333906200176, width: 35.62035307285328, height: 85.83332992262325 },
            { x: 687.0561807166685, y: 222.6666743490428, width: 333.05030123117854, height: 139.16666113668037 },
            { x: 687.1793097914297, y: 422.1666600637968, width: 24.488992737586727, height: 144.24999426802026 },
            { x: 720.5733907972296, y: 422.83332670397255, width: 258.2475597781869, height: 79.16666352086611 },
            { x: 651.5589567185764, y: 624.1666520370384, width: 21.721625780656495, height: 157.58332707153454 },
            { x: 682.2815112439123, y: 624.0833187070164, width: 295.2036760912722, height: 74.1666637195483 },
            { x: 491.92309971144937, y: 712.3333152002765, width: 36.06560748626407, height: 26.249998956918716 },
            { x: 346.3612129855533, y: 234.7500008443991, width: 21.817466257122703, height: 253.74998991688136 },
            { x: 30.959495958743105, y: 223.0833346413241, width: 313.01385262769884, height: 83.83333000209609 },
            { x: 345.75436624008466, y: 615.1666523946662, width: 23.153229497354687, height: 260.08332299855056 },
            { x: 744.171874707995, y: 799.4999784032514, width: 32.94882659238931, height: 25.83333230680887 },
            { x: 820.7556338146297, y: 799.0833117531415, width: 33.3940810058001, height: 24.166665706369713 },
            { x: 744.6171291214057, y: 884.0833083755449, width: 31.613063352157383, height: 24.58333235647956 },
            { x: 821.2008882280404, y: 884.9166416757646, width: 36.51086189967475, height: 24.166665706369713 },
            { x: 951.2151769439552, y: 908.3749740769476, width: 20.03644860348004, height: 62.08333086636344 },
            { x: 914.2590606308698, y: 944.2083059863924, width: 56.54731050315479, height: 22.916665756040175 },
            { x: 29.178478305100384, y: 729.3333145247573, width: 309.89707173382425, height: 89.49999644358968 },
            { x: 130.6964845627325, y: 891.2916414224449, width: 114.4303842465414, height: 44.999998211860884 },
            { x: 185.46277741224446, y: 861.7083092646476, width: 17.364922123016015, height: 19.99999920527148 },
            { x: 140.9373360711778, y: 614.7499857445564, width: 37.401370726496054, height: 23.749999056259867 },
            { x: 192.14159361340455, y: 565.1666543814877, width: 14.24814122914131, height: 12.083332853184857 },
            { x: 44.76238277447379, y: 430.4999930659933, width: 7.1240706145705985, height: 9.166666302416047 },
            { x: 2.0179590870496895, y: 226.91666782233446, width: 20.48170301689072, height: 792.2916351838256 },
            { x: 7.361012047977738, y: 978.3749712953977, width: 1002.1824930527749, height: 34.16666530900534 },
            { x: 347.0330254231232, y: 947.124972537161, width: 19.59119419006936, height: 27.499998907248255 },
            { x: 983.2734947095232, y: 418.9999935229622, width: 34.28458983262135, height: 593.5416430814408 },
            { x: 44.76238277447379, y: 800.5833116935369, width: 16.029158882783975, height: 40.416665060652576 },
            ];

        this.wallData.forEach(wall => {
            const wallRect = this.add.rectangle(wall.x + wall.width / 2, wall.y + wall.height / 2, wall.width, wall.height, 0x000000, 0);
            wallRect.setVisible(false);
            this.physics.add.existing(wallRect, true);
            this.walls.add(wallRect);
        });
        this.physics.add.collider(this.player, this.walls);

        this.npcs = this.physics.add.group();
        this.spawnNPCs();

        this.physics.add.collider(this.npcs, this.walls, (npc, wall) => {
            this.handleNPCWallCollision(npc);
        });

        const borderGraphics = this.add.graphics();
        borderGraphics.lineStyle(10, GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
        borderGraphics.strokeRect(0, 0, mapSize, mapSize);

        this.interactionText = this.add.text(0, 0, "Press 'E' to interact", {
            fontFamily: GameConfig.PALETTE.FONT,
            fontSize: '16px',
            color: GameConfig.PALETTE.TEXT.PRIMARY,
            backgroundColor: '#000000',
            padding: { x: 10, y: 6 }
        });

        this.interactionText.setStyle({
            backgroundColor: '#' + GameConfig.PALETTE.BUTTON.FILL.DEFAULT.toString(16),
            fixedWidth: 0
        });
        this.interactionText.setStroke(GameConfig.PALETTE.BUTTON.BORDER.COLOR_DEFAULT, 2);

        this.interactionText.setOrigin(0.5, 1.5);
        this.interactionText.setVisible(false);
        this.interactionText.setDepth(100);

        this.cameras.main.setBounds(0, 0, mapSize, mapSize);
        this.cameras.main.startFollow(this.player, true);
        this.cameras.main.setZoom(2);
        this.cameras.main.roundPixels = true;

        this.cursors = this.input.keyboard.createCursorKeys();

        this.wasd = this.input.keyboard.addKeys(GameState.controls);
        this.keyInteract = this.input.keyboard.addKey(GameState.controls.interact);

        // A click on a station opens it too, when the detective is standing close enough.
        this.input.on('pointerup', (pointer) => {
            const onStation = this.puzzleInteractables.getChildren()
                .some((o) => Phaser.Math.Distance.Between(pointer.worldX, pointer.worldY, o.x, o.y) < 60);
            if (onStation) this.checkInteraction();
        });

        this.scene.launch(GameConfig.SCENES.HUD);
    }

    createThunderstormEffect(mapSize) {
        const rainGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        rainGraphics.lineStyle(2, 0x99bbff, 0.7);
        rainGraphics.beginPath(); rainGraphics.moveTo(0, 0); rainGraphics.lineTo(0, 15);
        rainGraphics.strokePath();
        rainGraphics.generateTexture('stormRain', 2, 15);
        rainGraphics.destroy();

        const maskShape = this.make.graphics();
        maskShape.fillStyle(0xffffff);
        maskShape.fillRect(373, -103, 309, 377);
        maskShape.fillRect(683, 1, 326, 368);
        const windowMask = maskShape.createGeometryMask();

        this.rainParticles = this.add.particles(0, 0, 'stormRain', {
            x: { min: 360, max: 1024 }, y: -150, lifespan: 800, speedY: { min: 800, max: 1200 }, speedX: { min: -100, max: -50 }, scaleY: { min: 1.0, max: 1.8 }, quantity: 8, frequency: 5, blendMode: 'ADD', alpha: { start: 0.6, end: 0.1 }
        });
        this.rainParticles.setMask(windowMask);
        this.rainParticles.setDepth(2);

        const stormOverlay = this.add.rectangle(mapSize/2, mapSize/2, mapSize, mapSize, 0x000022);
        stormOverlay.setAlpha(0.5); stormOverlay.setDepth(1); stormOverlay.setMask(windowMask);

        const lightning = this.add.rectangle(mapSize/2, mapSize/2, mapSize, mapSize, 0xffffff);
        lightning.setAlpha(0); lightning.setDepth(1.5); lightning.setMask(windowMask);

        const triggerLightning = () => {
            const delay = Phaser.Math.Between(3000, 10000);
            this.time.delayedCall(delay, () => {
                const flashes = Phaser.Math.Between(1, 3);
                this.tweens.add({
                    targets: lightning, alpha: 0.8, duration: 60, yoyo: true, repeat: flashes,
                    onComplete: () => { lightning.setAlpha(0); triggerLightning(); }
                });
            });
        };
        triggerLightning();
    }

    createAnimations(walkKey, idleKey) {
        // Animations are global and outlive the scene, so the second case finds them already made.
        if (this.anims.exists(this.selected + "-walk-up")) return;
        this.anims.create({ key: this.selected + "-idle-down", frames: this.anims.generateFrameNumbers(idleKey, { start: 0, end: 4 }), frameRate: 5, repeat: -1 });
        this.anims.create({ key: this.selected + "-idle-left", frames: this.anims.generateFrameNumbers(idleKey, { start: 5, end: 9 }), frameRate: 5, repeat: -1 });
        this.anims.create({ key: this.selected + "-idle-right", frames: this.anims.generateFrameNumbers(idleKey, { start: 10, end: 14 }), frameRate: 5, repeat: -1 });
        this.anims.create({ key: this.selected + "-idle-up", frames: this.anims.generateFrameNumbers(idleKey, { start: 15, end: 19 }), frameRate: 5, repeat: -1 });

        this.anims.create({ key: this.selected + "-walk-down", frames: this.anims.generateFrameNumbers(walkKey, { start: 0, end: 6 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: this.selected + "-walk-left", frames: this.anims.generateFrameNumbers(walkKey, { start: 7, end: 13 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: this.selected + "-walk-right", frames: this.anims.generateFrameNumbers(walkKey, { start: 14, end: 20 }), frameRate: 10, repeat: -1 });
        this.anims.create({ key: this.selected + "-walk-up", frames: this.anims.generateFrameNumbers(walkKey, { start: 21, end: 27 }), frameRate: 10, repeat: -1 });
    }

    loadNPCSprites() {
        const npcConfig = GameConfig.ASSETS.IMAGES.SPRITES.NPC;

        if (npcConfig.NPC_1?.IDLE) {
            this.load.spritesheet(npcConfig.NPC_1.IDLE.key, npcConfig.NPC_1.IDLE.file, { frameWidth: 64, frameHeight: 64 });
        }
        if (npcConfig.NPC_2?.IDLE) {
            this.load.spritesheet(npcConfig.NPC_2.IDLE.key, npcConfig.NPC_2.IDLE.file, { frameWidth: 64, frameHeight: 64 });
        }
        if (npcConfig.NPC_3?.IDLE) {
            this.load.spritesheet(npcConfig.NPC_3.IDLE.key, npcConfig.NPC_3.IDLE.file, { frameWidth: 64, frameHeight: 64 });
        }
        if (npcConfig.NPC_10?.IDLE) {
            this.load.spritesheet(npcConfig.NPC_10.IDLE.key, npcConfig.NPC_10.IDLE.file, { frameWidth: 64, frameHeight: 64 });
        }
        if (npcConfig.POLICE?.IDLE) {
            this.load.spritesheet(npcConfig.POLICE.IDLE.key, npcConfig.POLICE.IDLE.file, { frameWidth: 64, frameHeight: 64 });
        }

        if (npcConfig.NPC_4?.WALK) {
            this.load.spritesheet(npcConfig.NPC_4.WALK.key, npcConfig.NPC_4.WALK.file, { frameWidth: 64, frameHeight: 64 });
        }
        if (npcConfig.NPC_5?.WALK) {
            this.load.spritesheet(npcConfig.NPC_5.WALK.key, npcConfig.NPC_5.WALK.file, { frameWidth: 64, frameHeight: 64 });
        }
        if (npcConfig.NPC_6?.WALK) {
            this.load.spritesheet(npcConfig.NPC_6.WALK.key, npcConfig.NPC_6.WALK.file, { frameWidth: 64, frameHeight: 64 });
        }
        if (npcConfig.NPC_9?.WALK) {
            this.load.spritesheet(npcConfig.NPC_9.WALK.key, npcConfig.NPC_9.WALK.file, { frameWidth: 64, frameHeight: 64 });
        }
    }

    createNPCAnimations() {
        const npcConfig = GameConfig.ASSETS.IMAGES.SPRITES.NPC;

        const idleNPCs = [
            { name: 'npc-1', key: npcConfig.NPC_1?.IDLE?.key },
            { name: 'npc-2', key: npcConfig.NPC_2?.IDLE?.key },
            { name: 'npc-3', key: npcConfig.NPC_3?.IDLE?.key },
            { name: 'npc-10', key: npcConfig.NPC_10?.IDLE?.key },
            { name: 'police', key: npcConfig.POLICE?.IDLE?.key }
        ];

        idleNPCs.forEach(npc => {
            if (npc.key && this.textures.exists(npc.key) && !this.anims.exists(npc.name + "-idle-down")) {
                this.anims.create({ key: npc.name + "-idle-down", frames: this.anims.generateFrameNumbers(npc.key, { start: 0, end: 4 }), frameRate: 5, repeat: -1 });
                this.anims.create({ key: npc.name + "-idle-left", frames: this.anims.generateFrameNumbers(npc.key, { start: 5, end: 9 }), frameRate: 5, repeat: -1 });
                this.anims.create({ key: npc.name + "-idle-right", frames: this.anims.generateFrameNumbers(npc.key, { start: 10, end: 14 }), frameRate: 5, repeat: -1 });
                this.anims.create({ key: npc.name + "-idle-up", frames: this.anims.generateFrameNumbers(npc.key, { start: 15, end: 19 }), frameRate: 5, repeat: -1 });
            }
        });

        const walkNPCs = [
            { name: 'npc-4', key: npcConfig.NPC_4?.WALK?.key },
            { name: 'npc-5', key: npcConfig.NPC_5?.WALK?.key },
            { name: 'npc-6', key: npcConfig.NPC_6?.WALK?.key },
            { name: 'npc-9', key: npcConfig.NPC_9?.WALK?.key }
        ];

        walkNPCs.forEach(npc => {
            if (npc.key && this.textures.exists(npc.key) && !this.anims.exists(npc.name + "-walk-down")) {
                this.anims.create({ key: npc.name + "-walk-down", frames: this.anims.generateFrameNumbers(npc.key, { start: 0, end: 6 }), frameRate: 10, repeat: -1 });
                this.anims.create({ key: npc.name + "-walk-left", frames: this.anims.generateFrameNumbers(npc.key, { start: 7, end: 13 }), frameRate: 10, repeat: -1 });
                this.anims.create({ key: npc.name + "-walk-right", frames: this.anims.generateFrameNumbers(npc.key, { start: 14, end: 20 }), frameRate: 10, repeat: -1 });
                this.anims.create({ key: npc.name + "-walk-up", frames: this.anims.generateFrameNumbers(npc.key, { start: 21, end: 27 }), frameRate: 10, repeat: -1 });
            }
        });
    }

    spawnNPCs() {
        const npcConfig = GameConfig.ASSETS.IMAGES.SPRITES.NPC;

        const npcPositions = [
            { x: 470, y: 440, name: 'npc-1', type: 'idle' },
            { x: 540, y: 640, name: 'npc-2', type: 'idle' },
            { x: 800, y: 150, name: 'npc-3', type: 'idle' },
            { x: 200, y: 600, name: 'npc-4', type: 'walk' },
            { x: 900, y: 700, name: 'npc-5', type: 'walk' },
            { x: 500, y: 800, name: 'npc-6', type: 'walk' },
            { x: 750, y: 900, name: 'npc-9', type: 'walk' },
            { x: 150, y: 400, name: 'npc-10', type: 'idle' },
            { x: 850, y: 500, name: 'police', type: 'idle' }
        ];

        npcPositions.forEach(({ x, y, name, type }) => {
            let spriteKey = null;
            let animationKey = null;

            if (type === 'idle') {
                if (name === 'npc-1' && npcConfig.NPC_1?.IDLE) {
                    spriteKey = npcConfig.NPC_1.IDLE.key;
                    animationKey = 'npc-1-idle-down';
                } else if (name === 'npc-2' && npcConfig.NPC_2?.IDLE) {
                    spriteKey = npcConfig.NPC_2.IDLE.key;
                    animationKey = 'npc-2-idle-down';
                } else if (name === 'npc-3' && npcConfig.NPC_3?.IDLE) {
                    spriteKey = npcConfig.NPC_3.IDLE.key;
                    animationKey = 'npc-3-idle-down';
                } else if (name === 'npc-10' && npcConfig.NPC_10?.IDLE) {
                    spriteKey = npcConfig.NPC_10.IDLE.key;
                    animationKey = 'npc-10-idle-down';
                } else if (name === 'police' && npcConfig.POLICE?.IDLE) {
                    spriteKey = npcConfig.POLICE.IDLE.key;
                    animationKey = 'police-idle-down';
                }
            } else if (type === 'walk') {
                if (name === 'npc-4' && npcConfig.NPC_4?.WALK) {
                    spriteKey = npcConfig.NPC_4.WALK.key;
                    animationKey = 'npc-4-walk-down';
                } else if (name === 'npc-5' && npcConfig.NPC_5?.WALK) {
                    spriteKey = npcConfig.NPC_5.WALK.key;
                    animationKey = 'npc-5-walk-down';
                } else if (name === 'npc-6' && npcConfig.NPC_6?.WALK) {
                    spriteKey = npcConfig.NPC_6.WALK.key;
                    animationKey = 'npc-6-walk-down';
                } else if (name === 'npc-9' && npcConfig.NPC_9?.WALK) {
                    spriteKey = npcConfig.NPC_9.WALK.key;
                    animationKey = 'npc-9-walk-down';
                }
            }

            if (spriteKey && this.textures.exists(spriteKey)) {
                const npc = this.physics.add.sprite(x, y, spriteKey);
                npc.setScale(1);
                npc.body.setSize(32, 32);
                npc.body.setOffset(16, 32);
                npc.setCollideWorldBounds(true);
                npc.setData('npcName', name);
                npc.setData('npcType', type);
                npc.setData('lastX', x);
                npc.setData('lastY', y);

                if (type === 'walk') {
                    npc.setData('moveDirection', null);
                    npc.setData('changeDirectionTimer', 0);
                    npc.setData('walkSpeed', Phaser.Math.Between(50, 100));
                }

                if (animationKey && this.anims.exists(animationKey)) {
                    npc.anims.play(animationKey);
                }

                this.npcs.add(npc);
            }
        });
    }

    checkNPCCollidesWithWall(npc, nextX, nextY) {
        if (!this.wallData) return false;

        const npcWidth = 32;
        const npcHeight = 32;
        const npcLeft = nextX - npcWidth / 2;
        const npcRight = nextX + npcWidth / 2;
        const npcTop = nextY - npcHeight / 2;
        const npcBottom = nextY + npcHeight / 2;

        for (const wall of this.wallData) {
            const wallLeft = wall.x;
            const wallRight = wall.x + wall.width;
            const wallTop = wall.y;
            const wallBottom = wall.y + wall.height;

            if (npcLeft < wallRight && npcRight > wallLeft &&
                npcTop < wallBottom && npcBottom > wallTop) {
                return true;
            }
        }

        return false;
    }

    handleNPCWallCollision(npc) {
        const directions = ['up', 'down', 'left', 'right'];
        const currentDirection = npc.getData('moveDirection');

        const availableDirections = directions.filter(dir => dir !== currentDirection);
        const newDirection = Phaser.Utils.Array.GetRandom(availableDirections);

        npc.setData('moveDirection', newDirection);
        npc.setData('changeDirectionTimer', 0);
    }

    updateNPCMovement(delta) {
        if (!this.npcs) return;

        const directions = ['up', 'down', 'left', 'right'];
        const mapSize = 1024;
        const directionChangeInterval = 2000;

        this.npcs.getChildren().forEach(npc => {
            const npcType = npc.getData('npcType');

            if (npcType === 'walk') {
                let moveDirection = npc.getData('moveDirection');
                let changeDirectionTimer = npc.getData('changeDirectionTimer') || 0;
                const walkSpeed = npc.getData('walkSpeed') || 75;

                changeDirectionTimer += delta;
                npc.setData('changeDirectionTimer', changeDirectionTimer);

                if (!moveDirection || changeDirectionTimer >= directionChangeInterval) {
                    moveDirection = this.findValidDirection(npc, directions);
                    npc.setData('moveDirection', moveDirection);
                    npc.setData('changeDirectionTimer', 0);
                }

                const margin = 50;
                if (npc.x < margin && moveDirection === 'left') {
                    moveDirection = this.findValidDirection(npc, ['up', 'down', 'right']);
                    npc.setData('moveDirection', moveDirection);
                    npc.setData('changeDirectionTimer', 0);
                } else if (npc.x > mapSize - margin && moveDirection === 'right') {
                    moveDirection = this.findValidDirection(npc, ['up', 'down', 'left']);
                    npc.setData('moveDirection', moveDirection);
                    npc.setData('changeDirectionTimer', 0);
                } else if (npc.y < margin && moveDirection === 'up') {
                    moveDirection = this.findValidDirection(npc, ['down', 'left', 'right']);
                    npc.setData('moveDirection', moveDirection);
                    npc.setData('changeDirectionTimer', 0);
                } else if (npc.y > mapSize - margin && moveDirection === 'down') {
                    moveDirection = this.findValidDirection(npc, ['up', 'left', 'right']);
                    npc.setData('moveDirection', moveDirection);
                    npc.setData('changeDirectionTimer', 0);
                }

                let dx = 0;
                let dy = 0;
                switch (moveDirection) {
                    case 'up':
                        dy = -1;
                        break;
                    case 'down':
                        dy = 1;
                        break;
                    case 'left':
                        dx = -1;
                        break;
                    case 'right':
                        dx = 1;
                        break;
                }

                const nextX = npc.x + (dx * walkSpeed * delta / 1000);
                const nextY = npc.y + (dy * walkSpeed * delta / 1000);

                if (this.checkNPCCollidesWithWall(npc, nextX, nextY)) {
                    moveDirection = this.findValidDirection(npc, directions.filter(dir => dir !== moveDirection));
                    npc.setData('moveDirection', moveDirection);
                    npc.setData('changeDirectionTimer', 0);

                    dx = 0;
                    dy = 0;
                    switch (moveDirection) {
                        case 'up':
                            dy = -1;
                            break;
                        case 'down':
                            dy = 1;
                            break;
                        case 'left':
                            dx = -1;
                            break;
                        case 'right':
                            dx = 1;
                            break;
                    }
                }

                const vector = new Phaser.Math.Vector2(dx, dy).normalize().scale(walkSpeed);
                npc.setVelocity(vector.x, vector.y);

                npc.x = Phaser.Math.Clamp(npc.x, 0, mapSize);
                npc.y = Phaser.Math.Clamp(npc.y, 0, mapSize);

                const npcName = npc.getData('npcName');
                const animKey = `${npcName}-walk-${moveDirection}`;
                if (this.anims.exists(animKey)) {
                    npc.anims.play(animKey, true);
                }
            }
        });
    }

    findValidDirection(npc, directionOptions) {
        const walkSpeed = npc.getData('walkSpeed') || 75;
        const lookAheadDistance = 40;
        const shuffled = Phaser.Utils.Array.Shuffle([...directionOptions]);

        for (const dir of shuffled) {
            let dx = 0;
            let dy = 0;
            switch (dir) {
                case 'up':
                    dy = -1;
                    break;
                case 'down':
                    dy = 1;
                    break;
                case 'left':
                    dx = -1;
                    break;
                case 'right':
                    dx = 1;
                    break;
            }

            const nextX = npc.x + (dx * lookAheadDistance);
            const nextY = npc.y + (dy * lookAheadDistance);

            if (!this.checkNPCCollidesWithWall(npc, nextX, nextY)) {
                return dir;
            }
        }

        return Phaser.Utils.Array.GetRandom(directionOptions);
    }

    // A plain knife drawn in code, for the crime scene. The other objects are image files.
    createKnifeTexture() {
        if (this.textures.exists('station-knife')) return;
        const g = this.make.graphics({ add: false });
        g.fillStyle(0x3b2a1e).fillRoundedRect(0, 5, 10, 6, 2);
        g.fillStyle(0x777777).fillRect(10, 4, 2, 8);
        g.fillStyle(0xd8dde3).fillTriangle(12, 5, 30, 8, 12, 11);
        g.fillStyle(0x8b1a1a, 0.8).fillCircle(24, 9, 1.5);
        g.generateTexture('station-knife', 30, 16);
        g.destroy();
    }

    update(time, delta) {
        if (!this.player) return;
        if (this.isInteractionOnCooldown) {
            this.player.setVelocity(0);
            this.safePlayAnimation(this.selected + "-idle-" + this.lastDirection, true);
            this.updateNPCMovement(delta);
            return;
        }
        this.handleMovementAndAnimation();
        this.handleInteractionUpdates();
        this.updateNPCMovement(delta);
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
        if (!this.isInteractionOnCooldown && Phaser.Input.Keyboard.JustDown(this.keyInteract)) {
            this.checkInteraction();
        }

        const interactionRadius = 50;
        let closestDot = null;
        let closestDist = Infinity;

        this.puzzleInteractables.getChildren().forEach(obj => {
            const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, obj.x, obj.y);

            const { evidence } = obj.getData('config');
            const solved = evidence && CaseFile.isSolved(evidence);
            obj.marker.setFillStyle(solved ? GameConfig.PALETTE.LOGIC.SUCCESS : GameConfig.PALETTE.ACCENTS.PRIMARY);
            if (dist < interactionRadius) obj.setTint(0x9fd3ff);
            else obj.clearTint();

            if (dist < closestDist) {
                closestDist = dist;
                closestDot = obj;
            }
        });

        if (closestDot && closestDist < interactionRadius && !this.isInteractionOnCooldown) {
            this.interactionText.setVisible(true);
            const { key, action } = closestDot.getData('config');
            const locked = key === GameConfig.SCENES.PUZZLES.P7 && !CaseFile.canAccuse();
            this.interactionText.setText(locked
                ? 'Find the changed records and match the prints before you accuse anyone'
                : `Press ${GameUtils.keyName(GameState.controls.interact)} to ${action}`);
            this.interactionText.setPosition(closestDot.x, closestDot.y - 25);
        } else {
            this.interactionText.setVisible(false);
        }
    }

    checkInteraction() {
        const interactionRadius = 100;

        let closestDot = null;
        let closestDist = Infinity;

        this.puzzleInteractables.getChildren().forEach(obj => {
            const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, obj.x, obj.y);
            if (dist < closestDist) {
                closestDist = dist;
                closestDot = obj;
            }
        });

        if (closestDot && closestDist < interactionRadius) {
            this.launchSomething(closestDot);
        }
    }

    launchSomething(obj) {
        if (!obj) return;
        if (this.isInteractionOnCooldown) return;

        this.player.setVelocity(0);

        const puzzleKey = obj.getData('config')?.key;

        if (puzzleKey === GameConfig.SCENES.PUZZLES.P7 && !CaseFile.canAccuse()) return;

        if (puzzleKey) {
            this.isInteractionOnCooldown = true;
            this.interactionText.setVisible(false);

            this.scene.launch(puzzleKey);

            const puzzleScene = this.scene.get(puzzleKey);
            if (puzzleScene) {
                puzzleScene.events.once('shutdown', () => {
                    this.time.delayedCall(500, () => {
                        this.isInteractionOnCooldown = false;
                    });
                });
            }

        } else {
            console.warn("No puzzle key assigned to this obj.");
        }
    }

    safePlayAnimation(key, ignoreIfPlaying = false) {
        if (this.anims.exists(key)) {
            this.player.anims.play(key, ignoreIfPlaying);
        }
    }
}

window.GameScene = GameScene;