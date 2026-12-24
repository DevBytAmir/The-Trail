class SelectMissionScene extends Phaser.Scene {
    constructor() {
        super(GameConfig.SCENES.MISSION_SELECT);

        this.airportModal = null;
        this.activeMarker = null;
        this.tooltip = null;
        this.missions = [];

        this.mapDimensions = { w: 0, h: 0 };

    }

    preload() {
        const worldMap = GameConfig.ASSETS.IMAGES.WORLD_MAP;
        if (worldMap && worldMap.key && worldMap.file) {
            this.load.image(worldMap.key, worldMap.file);
        } else {
            GameUtils.logger.warn('[SelectMissionScene] World map asset missing in GameConfig.ASSETS.IMAGES.WORLD_MAP');
        }
    }

    create() {
        const { width, height } = this.scale;
        this.placedPins = [];
        this.airportModal = null;
        this.activeMarker = null;
        this.tooltip = null;
        this.isStarting = false;
        const P = GameConfig.PALETTE;
        const A = GameConfig.ASSETS;

        this.createPinTexture();

        this.map = this.add.image(0, 0, A.IMAGES.WORLD_MAP.key).setOrigin(0, 0);

        // Fit the whole map on screen without stretching it.
        const scale = Math.min(width / this.map.width, height / this.map.height);
        this.map.setScale(scale);
        this.mapW = this.map.width * scale;
        this.mapH = this.map.height * scale;
        this.mapX = (width - this.mapW) / 2;
        this.mapY = (height - this.mapH) / 2;
        this.map.setPosition(this.mapX, this.mapY);
        // The background colour matches the map's sea, so the letterbox does not show.
        this.cameras.main.setBackgroundColor('#040812');

        this.map.setInteractive();
        this.map.on('pointerdown', () => this.closeModal());

        this.plotAirports();

        const titleFontSize = Math.floor(height * GameConfig.SIZES.TITLE_RATIO - 40);
        this.add.text(width / 2, 40, 'Choose your mission', {
            fontFamily: A.FONT.PRIMARY,
            fontSize: `${titleFontSize}px`,
            color: P.TEXT.TITLE,
            fontWeight: '900',
            stroke: P.STROKE,
            strokeThickness: 6,
            shadow: { color: P.ACCENTS.PRIMARY, blur: 20, fill: true }
        }).setOrigin(0.5).setScrollFactor(0);
    }

    async fetchRandomAirports() {
        try {
            const perContinent = GameConfig.MISSIONS.airportsPerContinent();
            const url = GameConfig.API.route(`/api/airport/random?per_continent=${perContinent}`);

            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            return await response.json();
        } catch (err) {
            console.error('Failed to fetch airports:', err);
            return [];
        }
    }

    selectMissions(airportData) {
        if (!airportData?.length) return [];

        const shuffled = [...airportData].sort(() => 0.5 - Math.random());

        const activeMissions = GameConfig.MISSIONS.getActiveMissions();
        const totalAirportsNeeded = GameConfig.MISSIONS.totalAirportsNeeded();

        const selectedAirports = shuffled.slice(0, totalAirportsNeeded);
        const difficulties = GameConfig.MISSIONS.DIFFICULTIES;

        const missions = [];

        activeMissions.forEach((mission, missionIndex) => {
            const startIndex = missionIndex * difficulties.length;

            for (let i = 0; i < difficulties.length; i++) {
                const airport = selectedAirports[startIndex + i];
                if (!airport) continue;

                missions.push({
                    ...airport,
                    missionType: mission.type,
                    missionName: `${mission.name} at ${airport.name}`,
                    difficulty: difficulties[i],
                    locked: !CaseFile.isUnlocked(difficulties[i])
                });
            }
        });

        return missions;
    }

    createPinTexture() {
        const missionTypes = GameConfig.MISSIONS.LIST.map(m => m.type);
        const colors = GameConfig.MISSIONS.PIN_COLORS;

        missionTypes.forEach(type => {
            const key = `pin_${type}`;
            const color = colors[type] ?? 0xffffff;

            GameUtils.createMapPinTexture(this, key, {
                size: 64,
                fillColor: color,
                outlineColor: 0xffffff,
                outlineWidth: 3,
                innerDot: true,
                innerDotColor: 0xffffff
            });

        });
    }

    createTooltip(name, difficulty, x, y) {
        const A = GameConfig.ASSETS;
        const P = GameConfig.PALETTE;

        const tempText = this.add.text(0, 0, `${name}\nDifficulty: ${difficulty}`, {
            fontFamily: A.FONT.PRIMARY,
            fontSize: '16px',
            fontWeight: 'bold'
        }).setVisible(false);

        const boxWidth = tempText.width + 30;
        const boxHeight = tempText.height + 20;
        tempText.destroy();

        const cam = this.cameras.main;
        const bounds = cam.worldView;
        const padding = 15;

        const clampedX = Phaser.Math.Clamp(
            x,
            bounds.x + boxWidth / 2 + padding,
            bounds.x + bounds.width - boxWidth / 2 - padding
        );

        let targetY = y - 20;
        if (targetY - boxHeight / 2 < bounds.y + padding) targetY = y + 70;

        const container = this.add.container(clampedX, targetY).setDepth(20);

        const text = this.add.text(0, -10, `${name}\nDifficulty: ${difficulty}`, {
            fontFamily: A.FONT.PRIMARY,
            fontSize: '16px',
            color: P.TEXT.PRIMARY,
            fontWeight: 'bold',
            align: 'center'
        }).setOrigin(0.5);

        const bg = this.add.graphics();
        bg.fillStyle(P.BACKGROUND.CONTAINER, 0.95);
        bg.lineStyle(2, P.ACCENTS.SECONDARY, 1);
        bg.fillRoundedRect(-boxWidth / 2, -boxHeight / 2 - 10, boxWidth, boxHeight, 10);
        bg.strokeRoundedRect(-boxWidth / 2, -boxHeight / 2 - 10, boxWidth, boxHeight, 10);

        container.add([bg, text]);

        container.setAlpha(0);
        this.tweens.add({
            targets: container,
            alpha: 1,
            y: targetY - 5,
            duration: 150,
            ease: 'Sine.easeOut'
        });

        return container;
    }

    closeModal() {
        if (!this.airportModal) return;

        const modal = this.airportModal;
        const marker = this.activeMarker;

        this.airportModal = null;
        this.activeMarker = null;

        this.tweens.add({
            targets: modal,
            scale: 0,
            alpha: 0,
            y: modal.y + (modal.flipY ? -20 : 20),
            duration: 150,
            ease: 'Back.easeIn',
            onComplete: () => {
                modal.destroy();
                if (marker) this.tweens.add({ targets: marker, scale: 1, duration: 150 });
            }
        });
    }

    async plotAirports() {
        this.scene.launch(GameConfig.SCENES.LOADING, { message: "Loading airports..." });
        try {
            const airportData = await this.fetchRandomAirports();
            const missionAirports = this.selectMissions(airportData);

            if (!missionAirports?.length) {
                GameUtils.logger.warn('[SelectMissionScene] No mission airports to plot.');
                return;
            }

            missionAirports.forEach(airport => this.createAirportMarker(airport));
        } catch (err) {
            GameUtils.logger.error('[SelectMissionScene] Failed to plot airports:', err);
        } finally {
            this.scene.stop(GameConfig.SCENES.LOADING);
        }
    }

    createAirportMarker(airport) {
        try {
            const { u, v } = GameUtils.projectToMap(airport.latitude, airport.longitude);
            let worldX = this.mapX + u * this.mapW;
            const worldY = this.mapY + v * this.mapH;
            // Two airports close together would hide one pin under the other; move the newer one aside.
            for (let step = 1; this.placedPins.some((pin) => Math.hypot(pin.x - worldX, pin.y - worldY) < 30); step++) {
                worldX += (step % 2 ? 1 : -1) * step * 30;
            }
            this.placedPins.push({ x: worldX, y: worldY });

            const pinKey = `pin_${airport.missionType}`;
            if (!this.textures.exists(pinKey)) {
                GameUtils.logger.error(`[SelectMissionScene] Missing pin texture: ${pinKey}`);
                return;
            }

            const marker = this.add.image(worldX, worldY, pinKey)
                .setOrigin(0.5, 0.88)
                .setDepth(10)
                .setScale(1)
                .setInteractive({ useHandCursor: true });
            if (airport.locked) marker.setAlpha(0.45).setTint(0x9a9a9a);

            marker.setData('airport', airport);

            marker.on('pointerdown', (pointer, localX, localY, event) => {
                event.stopPropagation();
                this.showAirportInfo(airport, marker);
            });

            marker.on('pointerover', () => {
                if (this.activeMarker === marker || this.airportModal) return;

                const topOfPinY = marker.y - marker.displayHeight * marker.originY;
                this.tooltip = this.createTooltip(airport.missionName, airport.difficulty, marker.x, topOfPinY);

                this.tweens.add({
                    targets: marker,
                    scale: 1.2,
                    duration: 150,
                    ease: 'Quad.easeOut'
                });
            });

            marker.on('pointerout', () => {
                if (this.activeMarker === marker) return;

                if (this.tooltip) {
                    this.tooltip.destroy();
                    this.tooltip = null;
                }

                this.tweens.add({
                    targets: marker,
                    scale: 1,
                    duration: 150,
                    ease: 'Quad.easeIn'
                });
            });
        } catch (err) {
            GameUtils.logger.error('[SelectMissionScene] Failed to create airport marker:', err, airport);
        }
    }

    showAirportInfo(airport, marker) {
        try {
            if (this.activeMarker === marker) return;
            if (this.airportModal) {
                this.airportModal.destroy();
                this.airportModal = null;
            }

            if (this.tooltip) {
                this.tooltip.destroy();
                this.tooltip = null;
            }

            this.activeMarker = marker;
            this.tweens.add({
                targets: marker,
                scale: 1.2,
                duration: 150,
                ease: 'Quad.easeOut'
            });

            const weather = airport.weather || {};

            const formattedWeather = {
                temp: weather.temperature != null ? `${weather.temperature}${weather.temperature_unit || '°C'}` : "N/A",
                cond: weather.weather_code != null ? this.getWeatherDescription(weather.weather_code) : "Unknown",
                wind: weather.wind_speed != null ? `${weather.wind_speed} ${weather.wind_unit || 'km/h'}` : "N/A",
                is_day: (weather.is_day ?? this.isDay(weather.sunrise, weather.sunset)) ? "Day" : "Night",
                sunrise: weather.sunrise || null,
                sunset: weather.sunset || null,
                humidity: weather.humidity || null,
                pressure: weather.pressure || null
            };

            const fullPayload = {
                airport: { ...airport },
                mission: {
                    type: airport.missionType || 'Unknown',
                    name: airport.missionName || 'Unknown',
                    difficulty: airport.difficulty || 'Normal',
                },
                weather: formattedWeather,
                timestamp: Date.now(),
                mapInfo: {
                    mapWidth: this.mapW,
                    mapHeight: this.mapH,
                    scaleX: this.map.scaleX,
                    scaleY: this.map.scaleY
                }
            };

            this.airportModal = this.createAirportModal(marker.x, marker.y, fullPayload, marker);

        } catch (err) {
            GameUtils.logger.error('[SelectMissionScene] Failed to show airport info:', err, airport);
        }
    }

    // WMO weather codes, as Open-Meteo reports them.
    getWeatherDescription(code) {
        if (code === 0) return "Clear";
        if (code <= 2) return "Partly cloudy";
        if (code === 3) return "Overcast";
        if (code <= 48) return "Fog";
        if (code <= 57) return "Drizzle";
        if (code <= 67) return "Rain";
        if (code <= 77) return "Snow";
        if (code <= 82) return "Rain showers";
        if (code <= 86) return "Snow showers";
        return "Thunderstorm";
    }

    isDay(sunrise, sunset) {
        if (!sunrise || !sunset) return true;
        const now = new Date();
        const rise = new Date(sunrise);
        const set = new Date(sunset);
        return now >= rise && now <= set;
    }

    createAirportModal(pinX, pinY, data, marker) {
        try {
            const P = GameConfig.PALETTE;
            const A = GameConfig.ASSETS;

            const MODAL_WIDTH = 280;
            const MODAL_HEIGHT = 300;
            const CORNER_RADIUS = 16;
            const PADDING = 10;

            const cam = this.cameras.main;
            const bounds = cam.worldView;

            let targetY = pinY - MODAL_HEIGHT / 2 - 40;
            let isFlipped = false;

            if (targetY - MODAL_HEIGHT / 2 < bounds.y + PADDING) {
                targetY = pinY + MODAL_HEIGHT / 2 + 40;
                isFlipped = true;
            }

            const targetX = Phaser.Math.Clamp(
                pinX,
                bounds.x + MODAL_WIDTH / 2 + PADDING,
                bounds.x + bounds.width - MODAL_WIDTH / 2 - PADDING
            );

            const pointerOffset = pinX - targetX;

            const container = this.add.container(targetX, targetY).setDepth(100);

            container.sessionPayload = {
                airport: { ...data.airport },
                mission: { ...data.mission },
                weather: { ...data.weather },
                timestamp: Date.now(),
                mapInfo: {
                    width: this.mapW,
                    height: this.mapH,
                    scaleX: this.map.scaleX,
                    scaleY: this.map.scaleY
                }
            };
            container.flipY = isFlipped;

            const shadow = this.add.graphics();
            shadow.fillStyle(0x000000, 0.4);
            shadow.fillRoundedRect(-MODAL_WIDTH / 2 + 6, -MODAL_HEIGHT / 2 + 6, MODAL_WIDTH, MODAL_HEIGHT, CORNER_RADIUS);
            container.add(shadow);

            const bg = this.add.graphics();
            bg.fillStyle(P.BACKGROUND.CONTAINER, 0.95);
            bg.lineStyle(3, P.ACCENTS.PRIMARY, 1);
            bg.fillRoundedRect(-MODAL_WIDTH / 2, -MODAL_HEIGHT / 2, MODAL_WIDTH, MODAL_HEIGHT, CORNER_RADIUS);
            bg.strokeRoundedRect(-MODAL_WIDTH / 2, -MODAL_HEIGHT / 2, MODAL_WIDTH, MODAL_HEIGHT, CORNER_RADIUS);

            const pointerY = isFlipped ? -MODAL_HEIGHT / 2 : MODAL_HEIGHT / 2;
            const pointerDir = isFlipped ? -10 : 10;
            bg.beginPath();
            bg.moveTo(pointerOffset - 10, pointerY);
            bg.lineTo(pointerOffset, pointerY + pointerDir);
            bg.lineTo(pointerOffset + 10, pointerY);
            bg.closePath();
            bg.fillPath();
            bg.strokePath();

            bg.setInteractive(
                new Phaser.Geom.Rectangle(-MODAL_WIDTH / 2, -MODAL_HEIGHT / 2, MODAL_WIDTH, MODAL_HEIGHT),
                Phaser.Geom.Rectangle.Contains
            ).on('pointerdown', pointer => {
                if (pointer.event?.stopPropagation) pointer.event.stopPropagation();
            });

            container.add(bg);

            const headerText = this.add.text(
                0,
                -MODAL_HEIGHT / 2 + 20,
                "MISSION BRIEFING",
                { fontFamily: A.FONT.PRIMARY, fontSize: '18px', fontWeight: '900', color: P.TEXT.TITLE, stroke: P.STROKE, strokeThickness: 3 }
            ).setOrigin(0.5);

            const airportName = this.add.text(
                0,
                -MODAL_HEIGHT / 2 + 55,
                data.airport.name,
                { fontFamily: A.FONT.PRIMARY, fontSize: '20px', fontWeight: '700', color: '#FFFFFF', align: 'center', wordWrap: { width: MODAL_WIDTH - 20 } }
            ).setOrigin(0.5);

            const countryText = this.add.text(
                0,
                -MODAL_HEIGHT / 2 + 85,
                data.airport.country,
                { fontFamily: A.FONT.PRIMARY, fontSize: '14px', color: '#AAAAAA', align: 'center' }
            ).setOrigin(0.5);

            const missionInfo = this.add.text(
                0,
                -MODAL_HEIGHT / 2 + 115,
                `TYPE: ${data.mission.type} | DIFFICULTY: ${data.mission.difficulty}`,
                { fontFamily: A.FONT.PRIMARY, fontSize: '12px', color: '#CCCCCC', align: 'center' }
            ).setOrigin(0.5);

            const separator = this.add.graphics();
            separator.lineStyle(1, 0xFFFFFF, 0.2);
            separator.lineBetween(-MODAL_WIDTH / 2 + 20, -MODAL_HEIGHT / 2 + 140, MODAL_WIDTH / 2 - 20, -MODAL_HEIGHT / 2 + 140);

            container.add([headerText, airportName, countryText, missionInfo, separator]);

            const weatherText = this.add.text(
                0,
                -MODAL_HEIGHT / 2 + 155,
                `Weather: ${data.weather.cond}\nTemp: ${data.weather.temp}\nWind: ${data.weather.wind}\n${data.weather.is_day}`,
                { fontFamily: A.FONT.PRIMARY, fontSize: '12px', color: '#AAAAAA', align: 'center' }
            ).setOrigin(0.5, 0);

            container.add(weatherText);

            if (data.airport.locked) {
                const previous = CaseFile.previousDifficulty(data.mission.difficulty);
                container.add(this.add.text(0, MODAL_HEIGHT / 2 - 35, `LOCKED: solve a ${previous} case first`, {
                    fontFamily: A.FONT.PRIMARY, fontSize: '14px', color: P.TEXT.TITLE
                }).setOrigin(0.5));
            } else {
                this.addStartButton(container, MODAL_HEIGHT, data.airport.name);
            }
            this.addCloseButton(container, MODAL_WIDTH, MODAL_HEIGHT);

            container.setScale(0).setAlpha(0);
            this.tweens.add({ targets: container, scale: 1, alpha: 1, duration: 300, ease: 'Back.easeOut' });

            return container;

        } catch (err) {
            GameUtils.logger.error('[SelectMissionScene] Failed to create airport modal:', err, data);
            return null;
        }
    }

    addStartButton(container, modalHeight, missionName) {
        try {
            const btnWidth = 160;
            const btnHeight = 36;

            const startButton = GameUtils.createButton(
                this,
                0,
                modalHeight / 2 - 35,
                btnWidth,
                btnHeight,
                'START MISSION',
                async () => {
                    if (this.isStarting) return;
                    this.isStarting = true;
                    try {
                        await SessionManager.prepareAndStart(container.sessionPayload, this);
                    } catch {
                        this.isStarting = false;
                        this.showStartError(container, modalHeight);
                    }
                },
                {
                    fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
                    fontSize: '16px',
                    textColor: '#000000',
                    fillColor: GameConfig.PALETTE.ACCENTS.PRIMARY,
                    borderColor: 0x000000,
                    borderWidth: 2,
                    radius: 8,
                    hoverScale: 1.1,
                    downScale: 0.95
                }
            );

            if (startButton) container.add(startButton);

        } catch (err) {
            GameUtils.logger.error('[SelectMissionScene] Failed to add Start button:', err, missionName);
        }
    }

    showStartError(container, modalHeight) {
        if (container.errorText) container.errorText.destroy();
        container.errorText = this.add.text(0, modalHeight / 2 - 62, 'Could not reach the case server. Try again.', {
            fontFamily: GameConfig.ASSETS.FONT.PRIMARY, fontSize: '12px', color: GameConfig.PALETTE.LOGIC.DANGER_STR
        }).setOrigin(0.5);
        container.add(container.errorText);
    }

    addCloseButton(container, modalWidth, modalHeight) {
        try {
            const btnSize = 30;

            const closeButton = GameUtils.createButton(
                this,
                modalWidth / 2 - 20,
                -modalHeight / 2 + 20,
                btnSize,
                btnSize,
                'X',
                () => this.closeModal(),
                {
                    fontFamily: GameConfig.ASSETS.FONT.PRIMARY,
                    fontSize: '14px',
                    textColor: GameConfig.PALETTE.TEXT.TITLE,
                    fillColor: GameConfig.PALETTE.INTERNAL_HIGHLIGHT,
                    borderColor: GameConfig.PALETTE.ACCENTS.PRIMARY,
                    borderWidth: 2,
                    radius: btnSize / 2,
                    hoverScale: 1.1,
                    downScale: 0.95
                }
            );

            if (closeButton) container.add(closeButton);

        } catch (err) {
            GameUtils.logger.error('[SelectMissionScene] Failed to add Close button:', err);
        }
    }

}

window.SelectMissionScene = SelectMissionScene;
