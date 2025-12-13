    /**
     * @module SessionManager
     * @description
     * Singleton to manage the global game session, fetch API data, and hold state for GameScene.
     */
    class SessionManagerClass {

        constructor() {
            this.reset();

        }

        /**
         * Resets session to initial clean state.
         */
        reset() {
            this.session = {
                active: false,
                missionConfig: null,
                location: null,
                weather: null,
                passengers: [],
                imposters: [],
                timestamp: null,
                puzzleData: null,
                boardingPasses: []
            };
            GameUtils.logger.info("[SessionManager] Session state reset.");
        }

        async prepareAndStart(payload, currentScene) {
            try {
                this.reset();
                GameUtils.logger.info("[SessionManager] Preparing session with payload:", payload);

                if (!payload || typeof payload !== "object") {
                    throw new Error("Invalid session payload provided.");
                }

                this.session.active = true;
                this.session.timestamp = payload.timestamp || Date.now();

                this.session.missionConfig = {
                    name: payload.mission?.name ?? "Unknown Mission",
                    type: payload.mission?.type ?? "Unknown Type",
                    difficulty: payload.mission?.difficulty ?? "Medium"
                };

                this.session.location = {
                    ...payload.airport,
                    map: payload.mapInfo ?? {}
                };

                this.session.weather = {
                    temperature: payload.weather?.temp ?? "N/A",
                    condition: payload.weather?.cond ?? "Unknown",
                    wind: payload.weather?.wind ?? "N/A",
                    dayCycle: payload.weather?.is_day ?? "Unknown"
                };

                GameUtils.logger.info("[SessionManager] Stored mission, location, and weather info:", {
                    mission: this.session.missionConfig,
                    location: this.session.location,
                    weather: this.session.weather
                });

                const numberImposters = 1;
                await this._fetchPassengers(this.session.missionConfig.difficulty, numberImposters);

                this.session.puzzleData = PuzzleGenerator.generateAll(this.session.missionConfig.difficulty);
                GameUtils.logger.info("[SessionManager] Generated puzzle data:", this.session.puzzleData);

                this._transitionToGame(currentScene);

            } catch (err) {
                GameUtils.logger.error("[SessionManager] Failed to prepare session:", err);
                throw err;
            }
        }

        /**
         * Fetches passenger data from API and selects imposters.
         * @private
         */
        async _fetchPassengers(difficulty, numberImposters = 1) {
            const difficultyMap = { Easy: 12, Medium: 15, Hard: 17, Expert: 20 };
            const totalPassengers = difficultyMap[difficulty] ?? 12;

            const passengerURL = GameConfig.API?.route(`/api/passenger/random?total=${totalPassengers}`) ?? `/api/passenger/random?total=${totalPassengers}`;
            const airportURL = GameConfig.API?.route("/api/airport/random?total=2") ?? "/api/airport/random?total=2";

            let originAirport, destAirport;
            try {
                const airports = await GameUtils.fetchJSON(airportURL, {
                    method: "GET",
                    timeout: 5000,
                    retries: 1
                });

                if (!Array.isArray(airports) || airports.length < 2) {
                    throw new Error("API did not return 2 airports for route generation.");
                }

                [originAirport, destAirport] = airports;
                this.session.route = {
                    origin: originAirport.iata_code,
                    destination: destAirport.iata_code
                };

            } catch (err) {
                GameUtils.logger.error("[SessionManager] Failed to fetch airports:", err);
                throw err;
            }

            let passengers;
            try {
                passengers = await GameUtils.fetchJSON(passengerURL, {
                    method: 'GET',
                    timeout: 5000,
                    retries: 1
                });

                if (!Array.isArray(passengers) || passengers.length === 0) {
                    throw new Error("API returned no passengers");
                }
            } catch (err) {
                GameUtils.logger.error("[SessionManager] Failed to fetch passengers:", err);
                throw err;
            }

            const shuffledPassengers = passengers.sort(() => 0.5 - Math.random());
            const imposters = shuffledPassengers.slice(0, Math.max(1, numberImposters));

            this.session.passengers = shuffledPassengers;
            this.session.imposters = imposters;

            this.session.boardingPasses = shuffledPassengers.map((p, i) => ({
                id: `PAX-${1000 + i}`,
                name: `${p.first_name.toUpperCase()} ${p.last_name.toUpperCase()}`,
                fingerprint: p.fingerprint,
                flight: "PH-742",
                gate: "A4",
                time: "14:30",
                origin: this.session.route.origin,
                dest: this.session.route.destination,
                seat: `${Math.floor(i / 6) + 1}${String.fromCharCode(65 + (i % 6))}`,
                isFlagged: false,
                is_missing: false
            }));

            const missingIndex = Math.floor(Math.random() * this.session.boardingPasses.length);
            this.session.boardingPasses[missingIndex].is_missing = true;

            GameUtils.logger.info(`[SessionManager] Generated ${this.session.boardingPasses.length} boarding passes.`);
            GameUtils.logger.info(`[SessionManager] Loaded ${shuffledPassengers.length} passengers and ${imposters.length} imposters.`);

            imposters.forEach((imp, i) => {
                const fullName = `${imp.first_name.toUpperCase()} ${imp.last_name.toUpperCase()}`;
                GameUtils.logger.debug(`[SessionManager] Imposter #${i + 1}: ${fullName}`);
            });
        }

        /**
         * Switches to GameScene using the current scene context
         * @param {Phaser.Scene} currentScene - Scene that triggers the start (e.g., MissionSelectScene)
         * @private
         */
        _transitionToGame(currentScene) {
        const sceneKey = GameConfig.SCENES.GAME;

        if (!sceneKey) {
            GameUtils.logger.error("[SessionManager] SCENES.GAME key is undefined in GameConfig!");
            return;
        }

        if (!currentScene || !currentScene.scene) {
            GameUtils.logger.error("[SessionManager] Invalid Phaser scene context passed to _transitionToGame");
            return;
        }

        GameUtils.logger.info(`[SessionManager] Launching scene: ${sceneKey}`);
        currentScene.scene.start(sceneKey, { missionData: this.session });
    }
        getSessionData() { return this.session; }
        getPassengers() { return this.session.passengers || []; }
        getImposters() { return this.session.imposters || []; }
        getWeather() { return this.session.weather; }
        getLocation() { return this.session.location; }
        getMissionConfig() { return this.session.missionConfig; }
        getPuzzleData() { return this.session.puzzleData; }
    }

    /**
     * @class PuzzleGeneratorClass
     * @description
     * Generates all puzzle data based on mission difficulty.
     */
    class PuzzleGeneratorClass {
        constructor(){
            this.NAMES = [
                { first_name: "Aiden", last_name: "Cross" },
                { first_name: "Bella", last_name: "Rayne" },
                { first_name: "Caleb", last_name: "Harbor" },
                { first_name: "Diana", last_name: "Morse" },
                { first_name: "Evan", last_name: "Quill" },
                { first_name: "Fiona", last_name: "Marsh" },
                { first_name: "Gideon", last_name: "Kerr" },
                { first_name: "Hana", last_name: "Voss" },
                { first_name: "Ian", last_name: "Pryce" },
                { first_name: "Juno", last_name: "Wells" },
                { first_name: "Kian", last_name: "Rusk" },
                { first_name: "Lina", last_name: "Vale" },
                { first_name: "Marek", last_name: "Orin" },
                { first_name: "Nia", last_name: "Hollis" },
                { first_name: "Oren", last_name: "Stark" },
                { first_name: "Piper", last_name: "Lynt" },
                { first_name: "Quinn", last_name: "Darro" },
                { first_name: "Rhea", last_name: "Selk" },
                { first_name: "Soren", last_name: "Vale" },
                { first_name: "Tara", last_name: "Mend" },
                { first_name: "Ulric", last_name: "Bren" },
                { first_name: "Vera", last_name: "Lorn" },
                { first_name: "Wes", last_name: "Haven" },
                { first_name: "Xara", last_name: "Dellen" },
                { first_name: "Yuri", last_name: "Kest" },
                { first_name: "Zara", last_name: "Fen" },
                { first_name: "Asha", last_name: "Coral" },
                { first_name: "Bren", last_name: "Ossin" },
                { first_name: "Cora", last_name: "Lenton" },
                { first_name: "Darin", last_name: "Korsett" }
            ];
        }

        /**
         * Generates all puzzles for a mission
         * @param {string} difficulty - 'Easy', 'Medium', 'Hard', 'Expert'
         * @returns {Object} Puzzle data
         */
        generateAll(difficulty) {
            GameUtils.logger.info(`[PuzzleGenerator] Generating puzzles for difficulty: ${difficulty}`);
            const settings = this._getDifficultySettings(difficulty);

            return {
                timeLimit: settings.globalTimeLimit,
                P1: this._generatePuzzle1Data(settings.P1),
                P2: { initialized: false },
                P3: { initialized: false },
                P4: this._generatePuzzle4Data(),
                P5: this._generatePuzzle5Data(),
                P6: { initialized: false },
                P7: this._generatePuzzle7Data(),
            };
        }

        _getRandomName() {
            const pick = this.NAMES[Math.floor(Math.random() * this.NAMES.length)];
            return {
                name: `${pick.first_name.toUpperCase()} ${pick.last_name.toUpperCase()}`
            };
        }

        /**
         * Difficulty-based configuration
         * @private
         */
        _getDifficultySettings(difficulty) {
            const base = {
                Easy:   { globalTimeLimit: 120, P1: { clips: 4, minGap: 20, maxGap: 100, startH: 10 } },
                Medium: { globalTimeLimit: 90,  P1: { clips: 5, minGap: 15, maxGap: 90, startH: 14 } },
                Hard:   { globalTimeLimit: 60,  P1: { clips: 6, minGap: 10, maxGap: 80, startH: 18 } },
                Expert: { globalTimeLimit: 45,  P1: { clips: 7, minGap: 5, maxGap: 70, startH: 22 } },
            };
            return base[difficulty] || base.Medium;
        }

        /**
         * Puzzle 1: CCTV timeline reconstruction
         * @private
         */
        _generatePuzzle1Data(config) {
            const { clips: totalClips, minGap, maxGap, startH } = config;
            const generatedClips = [];

            let currentH = startH;
            let currentM = Phaser.Math.Between(0, 59);
            let currentS = Phaser.Math.Between(0, 59);

            for (let i = 0; i < totalClips; i++) {
                const gap = Phaser.Math.Between(minGap, maxGap);
                currentS += gap;

                while (currentS >= 60) { currentS -= 60; currentM++; }
                while (currentM >= 60) { currentM -= 60; currentH++; }
                if (currentH >= 24) currentH = 0;

                generatedClips.push({
                    id: (i + 1).toString(),
                    timestamp: this._formatTime(currentH, currentM, currentS),
                    sequenceIndex: i
                });
            }

            return { totalClips, correctOrder: generatedClips };
        }

        _generatePuzzle4Data() {
            const difficulty = window.SessionManager.getMissionConfig()?.difficulty || "Medium";
            const passengers = window.SessionManager.getSessionData().boardingPasses;

            const difficultySettings = {
                Easy:   { mismatches: 3 },
                Medium: { mismatches: 5 },
                Hard:   { mismatches: 7 },
                Expert: { mismatches: 10 }
            };
            const config = difficultySettings[difficulty] || difficultySettings.Medium;

            const database = passengers.map(p => ({ ...p }));
            const imposters = window.SessionManager.getImposters();
            const imposter = imposters[Math.floor(Math.random() * imposters.length)];
            const imposterIndex = passengers.findIndex(p => p.fingerprint === imposter.fingerprint);

            const mismatchIndices = new Set([imposterIndex]);
            while (mismatchIndices.size < Math.min(config.mismatches, passengers.length)) {
                mismatchIndices.add(Math.floor(Math.random() * passengers.length));
            }

            mismatchIndices.forEach(i => {
                const entry = database[i];
                entry.name = this._getRandomName().name;
                entry.seat = `${Math.floor(Math.random()*30)+1}${String.fromCharCode(65+Math.floor(Math.random()*6))}`;
                entry.isTampered = true;
            });

            return {
                leftList: passengers,
                rightList: database,
                mismatchIndices: [...mismatchIndices],
                imposterFingerprint: imposter.fingerprint
            };
        }

        _generatePuzzle5Data() {
            const passengers = window.SessionManager.getPassengers();
            const imposters = window.SessionManager.getImposters();

            if (!passengers.length || !imposters.length) return { selected: [] };

            const difficulty = window.SessionManager.getMissionConfig()?.difficulty || "Medium";

            const difficultyMap = { Easy: 3, Medium: 4, Hard: 5, Expert: 6 };
            const numToSelect = Math.min(difficultyMap[difficulty], passengers.length);

            const imposter = imposters[Math.floor(Math.random() * imposters.length)];

            const shuffled = passengers.sort(() => 0.5 - Math.random());

            const selected = shuffled.slice(0, numToSelect - 1);
            if (!selected.find(p => p.fingerprint === imposter.fingerprint)) {
                selected.push(imposter);
            }

            const finalSelection = selected.sort(() => 0.5 - Math.random());

            return { selected: finalSelection };
        }

        _generatePuzzle7Data() {
            const passengers = window.SessionManager.getPassengers();
            const imposters = window.SessionManager.getImposters();

            if (!passengers.length || !imposters.length) return { allPassengers: [], selectablePassengers: [], score: 0 };

            const allPassengers = [ ...passengers];

            const difficulty = window.SessionManager.getMissionConfig()?.difficulty || "Medium";
            const difficultyMap = { Easy: 3, Medium: 4, Hard: 5, Expert: 6 };
            const numSelectable = Math.min(difficultyMap[difficulty], passengers.length);

            const imposter = imposters[Math.floor(Math.random() * imposters.length)];

            const shuffled = [...passengers].sort(() => 0.5 - Math.random());

            let selectablePassengers = shuffled.slice(0, numSelectable);

            if (!selectablePassengers.find(p => p.fingerprint === imposter.fingerprint)) {
                selectablePassengers[numSelectable - 1] = imposter;
            }

            selectablePassengers = selectablePassengers.sort(() => 0.5 - Math.random());

            return {
                allPassengers,
                selectablePassengers,
                imposterFingerprint: imposter.fingerprint,
                score: 0
            };
        }

        /**
         * Format time as HH:MM:SS
         * @private
         */
        _formatTime(h, m, s) {
            const pad = n => n.toString().padStart(2, '0');
            return `${pad(h)}:${pad(m)}:${pad(s)}`;
        }
    }

    // Expose globally
    window.SessionManager = new SessionManagerClass();
    window.PuzzleGenerator = new PuzzleGeneratorClass();
