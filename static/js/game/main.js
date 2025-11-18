class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
        this.player = null;
        this.cursors = null;
        this.fsButton = null;
        this.worldContainer = null;
        this.baseWidth = 800;
        this.baseHeight = 600;

        this.score = 0;
        this.scoreText = null;
        this.collectibles = null;
        this.enemies = null;
        this.bullets = null;
        this.lastShotTime = 0;
    }

    preload() {
        const g = this.add.graphics();
        g.fillStyle(0x00aaff, 1);
        g.fillRect(0, 0, 50, 50);
        g.generateTexture("player", 50, 50);
        g.destroy();

        const c = this.add.graphics();
        c.fillStyle(0xffcc00, 1);
        c.fillCircle(0, 0, 15);
        c.generateTexture("collectible", 30, 30);
        c.destroy();

        const e = this.add.graphics();
        e.fillStyle(0xff0000, 1);
        e.fillRect(0, 0, 40, 40);
        e.generateTexture("enemy", 40, 40);
        e.destroy();

        const b = this.add.graphics();
        b.fillStyle(0x00ff00, 1);
        b.fillRect(0, 0, 10, 10);
        b.generateTexture("bullet", 10, 10);
        b.destroy();
    }

    create() {
        const loading = document.getElementById("loading-message");
        if (loading) loading.remove();

        const width = window.innerWidth;
        const height = window.innerHeight;
        if (width > 1000 || height > 800) {
            this.baseWidth = 1920;
            this.baseHeight = 1080;
        } else {
            this.baseWidth = 800;
            this.baseHeight = 600;
        }

        this.worldContainer = this.add.container(0, 0);

        this.player = this.add.sprite(this.baseWidth / 2, this.baseHeight / 2, "player");
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);
        this.worldContainer.add(this.player);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.input.keyboard.on("keydown-SPACE", () => this.shoot());

        this.createFullscreenButton();
        this.scale.on("resize", this.onResize, this);

        this.scoreText = this.add.text(20, 20, "Score: 0", { font: "24px Arial", fill: "#ffffff" });
        this.scoreText.setScrollFactor(0);
        this.worldContainer.add(this.scoreText);

        this.collectibles = this.physics.add.group();
        this.enemies = this.physics.add.group();
        this.bullets = this.physics.add.group();

        for (let i = 0; i < 10; i++) this.spawnCollectible();
        for (let i = 0; i < 5; i++) this.spawnEnemy();

        this.physics.add.overlap(this.player, this.collectibles, this.collectItem, null, this);
        this.physics.add.overlap(this.bullets, this.enemies, this.hitEnemy, null, this);

        this.rescaleWorld();
    }

    createFullscreenButton() {
        const container = document.getElementById('game-container');
        this.fsButton = this.add.text(this.scale.width - 10, this.scale.height - 10, "⛶", { font: "32px Arial", fill: "#ffffff" })
            .setOrigin(1, 1)
            .setInteractive({ useHandCursor: true })
            .setScrollFactor(0);

        this.fsButton.on('pointerdown', () => {
            if (!this.scale.isFullscreen) this.scale.startFullscreen();
            else this.scale.stopFullscreen();
        });

        this.scale.on('enterfullscreen', () => {
            container.classList.add('fullscreen');
            this.baseWidth = 1920;
            this.baseHeight = 1080;
            this.rescaleWorld();
            this.fsButton.setPosition(this.scale.width - 10, this.scale.height - 10);
        });

        this.scale.on('leavefullscreen', () => {
            container.classList.remove('fullscreen');
            if (window.innerWidth < 1000 || window.innerHeight < 800) {
                this.baseWidth = 800;
                this.baseHeight = 600;
            } else {
                this.baseWidth = 1920;
                this.baseHeight = 1080;
            }
            this.rescaleWorld();
            this.fsButton.setPosition(this.scale.width - 10, this.scale.height - 10);
        });
    }

    rescaleWorld() {
        const scaleX = this.scale.width / this.baseWidth;
        const scaleY = this.scale.height / this.baseHeight;
        this.worldContainer.setScale(scaleX, scaleY);
        this.worldContainer.setPosition(
            (this.scale.width - this.baseWidth * scaleX) / 2,
            (this.scale.height - this.baseHeight * scaleY) / 2
        );
        this.physics.world.setBounds(0, 0, this.baseWidth * scaleX, this.baseHeight * scaleY);
    }

    onResize(gameSize) {
        if (!gameSize) return;
        this.fsButton.setPosition(gameSize.width - 10, gameSize.height - 10);
        this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
        this.rescaleWorld();
    }

    update(time, delta) {
        if (!this.player || !this.cursors) return;

        const speed = 300;
        this.player.body.setVelocity(0);

        if (this.cursors.left.isDown) this.player.body.setVelocityX(-speed);
        else if (this.cursors.right.isDown) this.player.body.setVelocityX(speed);

        if (this.cursors.up.isDown) this.player.body.setVelocityY(-speed);
        else if (this.cursors.down.isDown) this.player.body.setVelocityY(speed);

        if (this.player.body.velocity.x !== 0 && this.player.body.velocity.y !== 0)
            this.player.body.velocity.normalize().scale(speed);

        this.enemies.getChildren().forEach(enemy => {
            enemy.body.setVelocity(Phaser.Math.Between(-100, 100), Phaser.Math.Between(-100, 100));
        });
    }

    spawnCollectible() {
        const x = Phaser.Math.Between(50, this.baseWidth - 50);
        const y = Phaser.Math.Between(50, this.baseHeight - 50);
        const c = this.collectibles.create(x, y, "collectible");
        c.body.setImmovable(true);
        this.worldContainer.add(c);
    }

    spawnEnemy() {
        const x = Phaser.Math.Between(50, this.baseWidth - 50);
        const y = Phaser.Math.Between(50, this.baseHeight - 50);
        const e = this.enemies.create(x, y, "enemy");
        e.body.setCollideWorldBounds(true);
        e.body.setBounce(1, 1);
        this.worldContainer.add(e);
    }

    collectItem(player, collectible) {
        collectible.destroy();
        this.score += 10;
        this.scoreText.setText("Score: " + this.score);
        this.spawnCollectible();
    }

    shoot() {
        const now = this.time.now;
        if (now - this.lastShotTime < 300) return;
        this.lastShotTime = now;

        const bullet = this.physics.add.sprite(this.player.x, this.player.y, "bullet");
        bullet.body.setVelocityY(-400);
        this.bullets.add(bullet);
        this.worldContainer.add(bullet);
    }

    hitEnemy(bullet, enemy) {
        bullet.destroy();
        enemy.destroy();
        this.score += 50;
        this.scoreText.setText("Score: " + this.score);
        this.spawnEnemy();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("game-container");
    const gameConfig = {
        type: Phaser.AUTO,
        width: container.clientWidth,
        height: container.clientHeight,
        parent: container,
        backgroundColor: "#1a1a1a",
        physics: { default: "arcade", arcade: { gravity: { y: 0 }, debug: false } },
        scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
        scene: [MainScene]
    };
    new Phaser.Game(gameConfig);
});
