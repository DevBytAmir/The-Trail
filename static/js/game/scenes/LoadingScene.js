class LoadingScene extends Phaser.Scene {
    constructor() {
        super(GameConfig.SCENES.LOADING);
    }

    create(data) {
        this.scene.bringToTop();
        const messageText = (data && data.message) ? data.message : "LOADING...";
        const P = (window.GameConfig && window.GameConfig.PALETTE) ? window.GameConfig.PALETTE : {
            BACKGROUND: { DEFAULT: 0x000000, CONTAINER: 0x222222 },
            ACCENTS: { PRIMARY: 0xFFB74D, SECONDARY: 0x5DADE2 },
            TEXT: { TITLE: '#FFFFFF' }
        };

        const { width, height } = this.scale;

        const overlay = this.add.rectangle(0, 0, width, height, P.BACKGROUND.DEFAULT, 0.7)
            .setOrigin(0, 0)
            .setInteractive();

        const charWidth = 14;
        const boxW = Math.max(200, messageText.length * charWidth + 60);
        const boxH = 80;
        const centerX = width / 2;
        const centerY = height / 2;

        const bgGraphics = this.add.graphics();
        bgGraphics.fillStyle(P.BACKGROUND.CONTAINER, 1);
        bgGraphics.fillRoundedRect(centerX - boxW / 2, centerY - boxH / 2, boxW, boxH, 12);
        bgGraphics.lineStyle(2, P.ACCENTS.PRIMARY, 1);
        bgGraphics.strokeRoundedRect(centerX - boxW / 2, centerY - boxH / 2, boxW, boxH, 12);

        const txt = this.add.text(centerX + 10, centerY, messageText, {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '18px', color: P.TEXT.TITLE, fontStyle: 'bold'
        }).setOrigin(0, 0.5);

        const spinnerRadius = 12;
        const spinner = this.add.graphics();
        const contentWidth = (spinnerRadius * 2) + 20 + txt.width;
        const startX = centerX - (contentWidth / 2);

        spinner.x = startX + spinnerRadius;
        spinner.y = centerY;
        txt.setX(spinner.x + 20);

        spinner.lineStyle(3, P.ACCENTS.SECONDARY, 1);
        spinner.beginPath();
        spinner.arc(0, 0, spinnerRadius, Phaser.Math.DegToRad(0), Phaser.Math.DegToRad(270), false);
        spinner.strokePath();

        this.tweens.add({ targets: spinner, angle: 360, duration: 1000, repeat: -1, ease: 'Linear' });

        this.cameras.main.setAlpha(0);
        this.tweens.add({ targets: this.cameras.main, alpha: 1, duration: 200 });
    }
}
window.LoadingScene = LoadingScene;