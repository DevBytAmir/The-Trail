    class SessionManagerClass {
        constructor() {
            this.reset();

        }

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
        }

        async prepareAndStart(payload, currentScene) {
            try {
                this.reset();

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

                const numberImposters = 1;
                await this._fetchPassengers(this.session.missionConfig.difficulty, numberImposters);

                this.session.puzzleData = PuzzleGenerator.generateAll(this.session.missionConfig.difficulty);

                this._clearPuzzleState();
                CaseFile.start({
                    difficulty: this.session.missionConfig.difficulty,
                    missionName: this.session.missionConfig.name,
                    airport: payload.airport?.name ?? '',
                    imposterFingerprint: this.session.imposters[0].fingerprint
                });

                this._transitionToGame(currentScene);

            } catch (err) {
                GameUtils.logger.error("[SessionManager] Failed to prepare session:", err);
                throw err;
            }
        }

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

        }

        // Puzzles keep their progress in static fields so it survives closing and reopening them.
        // A new case must start from nothing.
        _clearPuzzleState() {
            Object.values(GameConfig.SCENES.PUZZLES).forEach((key) => {
                const puzzle = window[key];
                if (puzzle) puzzle.SESSION_DATA = null;
            });
            if (window.Puzzle5) window.Puzzle5.PUZZLE_COMPLETED = null;
        }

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

        generateAll(difficulty) {
            const settings = this._getDifficultySettings(difficulty);

            const P4 = this._generatePuzzle4Data();
            return {
                P1: this._generatePuzzle1Data(settings.P1),
                P4,
                P5: this._generatePuzzle5Data(P4)
            };
        }

        _getRandomName() {
            const pick = this.NAMES[Math.floor(Math.random() * this.NAMES.length)];
            return {
                name: `${pick.first_name.toUpperCase()} ${pick.last_name.toUpperCase()}`
            };
        }

        _getDifficultySettings(difficulty) {
            const base = {
                Easy:   { P1: { clips: 4, minGap: 20, maxGap: 100, startH: 10 } },
                Medium: { P1: { clips: 5, minGap: 15, maxGap: 90, startH: 14 } },
                Hard:   { P1: { clips: 6, minGap: 10, maxGap: 80, startH: 18 } },
                Expert: { P1: { clips: 7, minGap: 5, maxGap: 70, startH: 22 } },
            };
            return base[difficulty] || base.Medium;
        }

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
            const imposter = window.SessionManager.getImposters()[0];
            const imposterIndex = passengers.findIndex(p => p.fingerprint === imposter.fingerprint);

            const mismatchIndices = new Set([imposterIndex]);
            // Leave enough untouched passengers to fill the list of prints in Puzzle 5.
            while (mismatchIndices.size < Math.min(config.mismatches, passengers.length - 6)) {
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

        // The prints on the weapon belong to the imposter and a few others. None of the others
        // has a changed record in Puzzle 4, so the two clues together point at one person.
        _generatePuzzle5Data(p4) {
            const passengers = window.SessionManager.getPassengers();
            const imposter = window.SessionManager.getImposters()[0];
            if (!passengers.length || !imposter) return { selected: [] };

            const difficulty = window.SessionManager.getMissionConfig()?.difficulty || "Medium";
            const difficultyMap = { Easy: 3, Medium: 4, Hard: 5, Expert: 6 };
            const tampered = new Set(p4.mismatchIndices.map((i) => p4.leftList[i].fingerprint));
            const others = Phaser.Utils.Array.Shuffle(
                passengers.filter((p) => p.fingerprint !== imposter.fingerprint && !tampered.has(p.fingerprint))
            );
            const count = Math.min(difficultyMap[difficulty] ?? 4, others.length + 1);
            const selected = Phaser.Utils.Array.Shuffle([imposter, ...others.slice(0, count - 1)]);

            return { selected };
        }

        _formatTime(h, m, s) {
            const pad = n => n.toString().padStart(2, '0');
            return `${pad(h)}:${pad(m)}:${pad(s)}`;
        }
    }

    // Expose globally
    window.SessionManager = new SessionManagerClass();
    window.PuzzleGenerator = new PuzzleGeneratorClass();
