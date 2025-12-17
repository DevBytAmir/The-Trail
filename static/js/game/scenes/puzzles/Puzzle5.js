/**
 * @class Puzzle5
 * @extends Phaser.Scene
 *
 * @summary
 * Forensic Analysis Puzzle (UV, Powder, Tape).
 * Visuals updated to match Puzzle 5 (Unified Dark Panel style).
 * Updates:
 * - Titles removed.
 * - Fingerprint positions are fixed.
 * - PERSISTENCE UPDATE: Switched from localStorage to Static Memory.
 * (Resets on Page Refresh, persists on Scene Close/Open).
 */

const knifeSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="300" viewBox="0 0 900 300">
    <defs>
        <linearGradient id="metalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#333" />
            <stop offset="50%" stop-color="#555" />
            <stop offset="51%" stop-color="#222" />
            <stop offset="100%" stop-color="#444" />
        </linearGradient>
        <pattern id="gripPattern" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="#111"/>
            <path d="M0 0L10 10M10 0L0 10" stroke="#000" stroke-width="1.5" opacity="0.6"/>
        </pattern>
    </defs>
    <g transform="translate(50, 50)">
        <path d="M 500,80 L 750,85 Q 760,85 765,100 L 760,140 Q 755,155 740,155 L 500,150 Z" fill="url(#gripPattern)" stroke="#ffb74d" stroke-width="2"/>
        <rect x="480" y="60" width="25" height="110" fill="#222" rx="5" ry="5"/>
        <path d="M 505,80 L 150,90 Q 100,90 50,130 Q 20,150 10,160 Q 100,180 200,170 L 505,150 Z" fill="url(#metalGrad)" stroke="#777" stroke-width="1"/>
        <path d="M 50,130 Q 20,150 10,160 Q 100,180 200,170 L 480,155" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.3"/>
    </g>
</svg>`;

const fingerprintSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160">
    <defs>
        <filter id="printBlur">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" />
        </filter>
    </defs>
    <g fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7" filter="url(#printBlur)" stroke-linecap="round">
        <path d="M 60,30 Q 30,30 30,80 Q 30,130 60,140 Q 90,130 90,80 Q 90,30 60,30" />
        <path d="M 60,40 Q 40,40 40,80 Q 40,120 60,130 Q 80,120 80,80 Q 80,40 60,40" />
        <path d="M 60,50 Q 50,50 50,80 Q 50,110 60,120 Q 70,110 70,80 Q 70,50 60,50" />
        <path d="M 20,60 Q 10,80 20,100" opacity="0.5"/>
        <path d="M 100,60 Q 110,80 100,100" opacity="0.5"/>
    </g>
</svg>`;

const blobToImg = (svgString) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    return URL.createObjectURL(blob);
};

class Puzzle5 extends Phaser.Scene {
    static SESSION_DATA = null;

    constructor() {
        super(GameConfig.SCENES.PUZZLES.P5);

        this.panelWidth = 900;
        this.panelHeight = 600;
        this.headerHeight = 70;
        this.footerHeight = 70;
        this.currentTool = 'uv';
        this.prints = [];
        this.pausedScenes = [];
    }

    preload() {
        this.load.svg('knife', blobToImg(knifeSVG), { width: 900, height: 300 });
        this.load.svg('fingerprint', blobToImg(fingerprintSVG), { width: 120, height: 160 });
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        graphics.fillStyle(0xffffff, 1);
        graphics.fillCircle(150, 150, 150);
        graphics.generateTexture('light', 300, 300);

        const d = this.make.graphics({x:0, y:0, add:false});
        d.fillStyle(0xffffff, 1);
        d.fillCircle(2,2,2);
        d.generateTexture('dust', 4,4);
    }

    create() {
        this.pausedScenes = [];

        this.scene.manager.getScenes(false).forEach(s => {
            if (s.scene.key !== this.scene.key && s.scene.isActive()) {
                s.scene.pause();
                this.pausedScenes.push(s.scene.key);
            }
        });

        const passengers = window.SessionManager?.getPuzzleData()?.P5?.selected || [];
        this.totalPrints = passengers.length;
        this.passengerPrints = passengers;

        this.updatePanelBounds();
        this.createBackground();
        this.createUI();

        this.knifeContainer = this.add.container(0, 0);
        this.knife = this.add.image(0, 0, 'knife').setScale(1.1).setAngle(5);
        this.knifeContainer.add(this.knife);

        this.uvLightSprite = this.add.image(0, 0, 'light')
            .setTint(0x7c4dff)
            .setAlpha(0)
            .setBlendMode(Phaser.BlendModes.SCREEN)
            .setScale(1.2)
            .setDepth(20);

        this.particles = this.add.particles(0, 0, 'dust', {
            speed: { min: -20, max: 20 },
            scale: { start: 1, end: 0 },
            alpha: { start: 0.6, end: 0 },
            lifespan: 800,
            blendMode: 'ADD',
            emitting: false
        });
        this.particles.setDepth(25);

        this.setupPrints();

        this.input.on('pointermove', (pointer) => {
            this.uvLightSprite.x = pointer.x;
            this.uvLightSprite.y = pointer.y;
        });

        this.keyLeave = this.input.keyboard.addKey(GameState.controls.leave);

        this.repositionGameObjects();
        this.setTool('uv');

        PuzzleUtils.addSafeResizeListener(this, (gameSize) => {
            if (!this.cameras || !this.cameras.main) return;

            this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);

            this.updatePanelBounds();

            PuzzleUtils.rebuildBackground(
                this,
                this.bgGraphics,
                this.grid,
                this.noise,
                this.panelX,
                this.panelY,
                this.panelWidth,
                this.panelHeight,
                gameSize.width,
                gameSize.height
            );

            this.repositionUI();
            this.repositionGameObjects();
        });
    }

    handleClose() {
        this.pausedScenes.forEach(key => this.scene.resume(key));
        this.input.setDefaultCursor('default');
        this.scene.stop();
    }

    updatePanelBounds() {
        this.panelX = (this.scale.width - this.panelWidth) / 2;
        this.panelY = (this.scale.height - this.panelHeight) / 2;
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.keyLeave)) {
            PuzzleUtils.handleClose(this, this.pausedScenes);
        }
        const pointer = this.input.activePointer;
        if (this.currentTool === 'uv') {
            this.uvLightSprite.setAlpha(0.6);
            this.input.setDefaultCursor('none');
        } else {
            this.uvLightSprite.setAlpha(0);
            this.input.setDefaultCursor((this.currentTool === 'powder' || this.currentTool === 'tape') ? 'crosshair' : 'default');
        }
        this.prints.forEach(p => p.update(pointer, this.currentTool, this.uvLightSprite.x, this.uvLightSprite.y));
    }

    setupPrints() {
        this.prints = [];
        this.createDynamicPrints();
    }

    createDynamicPrints() {
        const knifeBounds = { width: 600, height: 200 };
        const padding = 50;

        for (let i = 0; i < this.totalPrints; i++) {
            const x = Phaser.Math.Between(-knifeBounds.width/2 + padding, knifeBounds.width/2 - padding);
            const y = Phaser.Math.Between(-knifeBounds.height/2 + padding, knifeBounds.height/2 - padding);
            const rotation = Phaser.Math.Between(-30, 30);
            const scale = Phaser.Math.FloatBetween(0.5, 0.8);
            const flip = Phaser.Math.Between(0, 1) === 1;

            const print = new Fingerprint(this, x, y, rotation, scale, flip, i);
            print.passenger = this.passengerPrints[i];
            print.fingerprintId = `FP-${print.passenger?.id || i}`;
            this.prints.push(print);

            this.knifeContainer.add(print.uvSprite);
            this.knifeContainer.add(print.dustSprite);
        }

        this.loadProgress();
    }

    saveProgress() {
        const state = this.prints.map(p => p.isCollected);
        Puzzle5.SESSION_DATA = state;
    }

    loadProgress() {
        const state = Puzzle5.SESSION_DATA;
        if (state) {
            this.prints.forEach((print, i) => {
                if (state[i]) {
                    print.setCollectedImmediate();
                }
            });
            this.updateInstructionProgress();
        }
    }

    repositionGameObjects() {
        const cx = this.panelX + (this.panelWidth / 2);
        const cy = this.panelY + (this.panelHeight / 2);
        this.knifeContainer.setPosition(cx, cy);
    }

    createBackground() {
        this.bgGraphics = this.add.graphics();
        this.rebuildBackground(this.scale.width, this.scale.height);

        this.grid = this.add.grid(
            this.scale.width/2, this.scale.height/2,
            this.panelWidth, this.panelHeight,
            40, 40, GameConfig.PALETTE.BACKGROUND.DEFAULT, 0, GameConfig.PALETTE.INTERNAL_HIGHLIGHT, 0.08
        ).setDepth(-10);

        this.noise = this.add.rectangle(
            this.scale.width / 2, this.scale.height / 2,
            this.panelWidth, this.panelHeight,
            0xffffff, 0.03
        );
        this.noise.setBlendMode(Phaser.BlendModes.ADD);
    }

    rebuildBackground(w, h) {
        if (this.bgGraphics) {
            this.bgGraphics.clear();

            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.OVERLAY, 0.5);
            this.bgGraphics.fillRect(0, 0, w, h);
            this.bgGraphics.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);

            const r = 16;
            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.DEFAULT, 1);
            this.bgGraphics.fillRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.lineStyle(2, GameConfig.PALETTE.ACCENTS.PRIMARY, 1);
            this.bgGraphics.strokeRoundedRect(this.panelX, this.panelY, this.panelWidth, this.panelHeight, r);

            this.bgGraphics.fillStyle(GameConfig.PALETTE.BACKGROUND.CONTAINER, 0.3);
            this.bgGraphics.fillCircle(w/2, h/2, this.panelHeight * 0.6);
        }

        if(this.grid && this.grid.scene) {
            this.grid.setPosition(w/2, h/2);
        }
        if(this.noise && this.noise.scene) {
            this.noise.setPosition(w/2, h/2);
        }
    }

    createUI() {
        this.instrText = this.add.text(this.panelX + 30, this.panelY + 40, "STATUS: Select UV Light to scan.", {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '16px', color: GameConfig.PALETTE.TEXT.PRIMARY
        });

        this.footerContainer = this.add.container(0, 0);
        this.footerDivider = this.add.rectangle(0, 0, this.panelWidth, 1, GameConfig.PALETTE.INTERNAL_HIGHLIGHT).setOrigin(0.5);

        const btnY = this.footerHeight / 2;
        this.buttons = {};

        this.buttons.uv = this.createToolButton("UV LIGHT", "🔦", 0, btnY, 'uv');
        this.buttons.powder = this.createToolButton("POWDER", "🖌️", 0, btnY, 'powder');
        this.buttons.tape = this.createToolButton("TAPE LIFT", "🩹", 0, btnY, 'tape');
        this.btnClose = this.createToolButton("CLOSE", "", 0, btnY, 'close', () => this.handleClose());
        this.footerContainer.add([this.footerDivider, this.buttons.uv, this.buttons.powder, this.buttons.tape, this.btnClose]);
        this.repositionUI();
    }

    repositionUI() {
        if(this.instrText) this.instrText.setPosition(this.panelX + 30, this.panelY + 40);

        const cx = this.scale.width / 2;
        const footerY = this.panelY + this.panelHeight - this.footerHeight;
        this.footerContainer.setPosition(cx, footerY);

        const spacing = 150;
        this.buttons.uv.x = -spacing * 1.5;
        this.buttons.powder.x = -spacing * 0.5;
        this.buttons.tape.x = spacing * 0.5;
        this.buttons.tape.close = spacing * 1.5;

        this.btnClose.x = spacing * 2;

        if(this.footerDivider) this.footerDivider.setPosition(0, 0);
    }

    createToolButton(label, icon, x, y, toolId, callback) {
        const btn = this.add.container(x, y);
        const w = 140;
        const h = 45;
        const r = GameConfig.PALETTE.BUTTON.RADIUS;

        const bg = this.add.graphics();
        const drawBtn = (isActive) => {
            bg.clear();
            let fillColor, lineColor, lineWidth, alpha;

            if (isActive) {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.HOVER;
                lineColor = GameConfig.PALETTE.ACCENTS.PRIMARY;
                lineWidth = 2;
                alpha = 1;
            } else {
                fillColor = GameConfig.PALETTE.BUTTON.FILL.DEFAULT;
                lineColor = GameConfig.PALETTE.BUTTON.BORDER.COLOR_DEFAULT;
                lineWidth = 1;
                alpha = 1;
            }

            bg.fillStyle(fillColor, alpha);
            bg.lineStyle(lineWidth, lineColor);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
            bg.fillRoundedRect(-w/2, -h/2, w, h, r);
        };

        drawBtn(false);

        const text = this.add.text(0, 0, (icon ? icon + " " : "") + label, {
            fontFamily: GameConfig.PALETTE.FONT, fontSize: '14px', fontStyle: 'bold', color: GameConfig.PALETTE.BUTTON.TEXT.DEFAULT
        }).setOrigin(0.5);

        btn.add([bg, text]);
        btn.setSize(w, h);
        btn.setInteractive({ useHandCursor: true });

        btn.bg = bg;
        btn.text = text;
        btn.toolId = toolId;
        btn.drawBtn = drawBtn;

        btn.on('pointerover', () => {
            if (this.currentTool !== toolId) {
                bg.clear();
                bg.fillStyle(GameConfig.PALETTE.BUTTON.FILL.HOVER, 1);
                bg.lineStyle(2, GameConfig.PALETTE.BUTTON.BORDER.COLOR_HOVER);
                bg.strokeRoundedRect(-w/2, -h/2, w, h, r);
                bg.fillRoundedRect(-w/2, -h/2, w, h, r);
            }
        });

        btn.on('pointerout', () => {
            const isActive = this.currentTool === toolId;
            drawBtn(isActive);
        });

        btn.on('pointerdown', () => {
            if (callback) {
                callback();
            } else {
                this.setTool(toolId);
            }
        });

        return btn;
    }

    setTool(tool) {
        this.currentTool = tool;
        Object.values(this.buttons).forEach(btn => {
            if (btn.drawBtn && btn.toolId !== 'close') {
                const isActive = btn.toolId === tool;
                btn.drawBtn(isActive);
                btn.text.setColor(isActive ? GameConfig.PALETTE.TEXT.TITLE : GameConfig.PALETTE.BUTTON.TEXT.DEFAULT);
            }
        });

        const collected = this.prints.filter(p => p.isCollected).length;
        if (collected < this.totalPrints) {
            let msg = "";
            if (tool === 'uv') msg = "Use UV Light to scan the blade for latent residue.";
            else if (tool === 'powder') msg = "Hold LEFT CLICK to apply Powder over the prints.";
            else if (tool === 'tape') msg = "Hold LEFT CLICK to use Tape Lift and secure the prints.";
            this.instrText.setText(msg);
        }
    }

    updateInstructionProgress() {
        const collected = this.prints.filter(p => p.isCollected).length;
        if (collected === this.totalPrints) {
            this.instrText.setText("[PROTOCOL COMPLETE] All evidence secured.");
            this.instrText.setColor(GameConfig.PALETTE.LOGIC.SUCCESS_STR);

            Puzzle5.PUZZLE_COMPLETED = {
                completed: true,
                passengers: this.passengerPrints
            };

            this.tweens.killTweensOf(this.knife);
            this.tweens.add({
                targets: this.knife,
                scale: 1.2,
                angle: 0,
                duration: 1000,
                ease: 'Sine.inOut',
                yoyo: true,
                repeat: -1
            });
        } else {
            this.instrText.setColor(GameConfig.PALETTE.TEXT.PRIMARY);
            this.instrText.setText(`(${collected}/${this.totalPrints}) Prints Secured. Select next tool.`);
        }
    }

    emitDust(x, y) {
        this.particles.emitParticleAt(x, y, 3);
    }
}

class Fingerprint {
    constructor(scene, x, y, rotation, scale, flipX = false, index) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.index = index;
        this.dustAmount = 0;
        this.isCollected = false;

        this.uvSprite = scene.add.sprite(x, y, 'fingerprint');
        this.uvSprite.setRotation(Phaser.Math.DegToRad(rotation));
        this.uvSprite.setScale(scale);
        this.uvSprite.setFlipX(flipX);
        this.uvSprite.setTint(0xffb74d);
        this.uvSprite.setAlpha(0);
        this.uvSprite.setBlendMode(Phaser.BlendModes.ADD);
        this.uvSprite.setDepth(10);

        this.dustSprite = scene.add.sprite(x, y, 'fingerprint');
        this.dustSprite.setRotation(Phaser.Math.DegToRad(rotation));
        this.dustSprite.setScale(scale);
        this.dustSprite.setFlipX(flipX);
        this.dustSprite.setTint(0xffffff);
        this.dustSprite.setAlpha(0);
        this.dustSprite.setDepth(11);
    }

    update(pointer, tool, lightX, lightY) {
        if (this.isCollected) return;

        const matrix = this.scene.knifeContainer.getWorldTransformMatrix();
        const worldX = matrix.tx + (this.x * matrix.a) + (this.y * matrix.c);
        const worldY = matrix.ty + (this.x * matrix.b) + (this.y * matrix.d);

        const distToPointer = Phaser.Math.Distance.Between(pointer.x, pointer.y, worldX, worldY);
        const distToLight = Phaser.Math.Distance.Between(lightX, lightY, worldX, worldY);
        const interactionRadius = 80;

        if (tool === 'uv') {
            let intensity = Phaser.Math.Clamp(1 - (distToLight / 250), 0, 1);
            this.uvSprite.setAlpha(intensity);
        } else {
            this.uvSprite.setAlpha(0);
        }

        if (tool === 'powder' && pointer.isDown) {
            if (distToPointer < interactionRadius) {
                if (this.dustAmount < 1) {
                    this.dustAmount = Phaser.Math.Clamp(this.dustAmount + 0.02, 0, 1);
                    this.dustSprite.setAlpha(this.dustAmount);
                    this.scene.emitDust(pointer.x, pointer.y);
                }
            }
        }

        if (tool === 'tape' && pointer.isDown) {
            if (distToPointer < interactionRadius && this.dustAmount > 0.8) {
                this.collect();
            }
        }
    }

    collect() {
        if (this.isCollected) return;
        this.isCollected = true;

        this.scene.tweens.add({
            targets: this.dustSprite,
            y: this.y - 100,
            alpha: 0,
            scale: 0.5,
            duration: 600,
            ease: 'Back.easeIn',
            onComplete: () => {
                this.uvSprite.setVisible(false);
                this.dustSprite.setVisible(false);
                this.scene.saveProgress();
                this.scene.updateInstructionProgress();
            }
        });
    }

    setCollectedImmediate() {
        this.isCollected = true;
        this.uvSprite.setVisible(false);
        this.dustSprite.setVisible(false);
        this.dustAmount = 1;
    }
}

/**
 * Expose `Puzzle5` globally for access across all scenes.
 * @global
 * @type {typeof Puzzle5}
 */
window.Puzzle5 = Puzzle5;