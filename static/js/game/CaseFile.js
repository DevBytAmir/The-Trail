// The case being played: evidence found, the clock, the accusation and the score.
// It also remembers which difficulties the player has opened. No Phaser in here, so it runs
// under Node for the tests.
const CaseFile = (() => {
    const PROGRESS_KEY = 'trail.progress';

    const EVIDENCE = {
        P1: 'CCTV timeline',
        P2: 'Boarding pass',
        P3: 'Terminal power',
        P4: 'Passenger manifest',
        P5: 'Prints on the weapon',
        P6: 'Fingerprint matches'
    };

    // GameConfig is a top-level const in the browser; the tests put one on globalThis.
    const rules = () => (typeof GameConfig !== 'undefined' ? GameConfig : globalThis.GameConfig).CASE;
    let clock = () => Date.now();
    let current = null;

    function storage() {
        try {
            return typeof localStorage !== 'undefined' ? localStorage : null;
        } catch {
            return null;
        }
    }

    function loadProgress() {
        try {
            return JSON.parse(storage()?.getItem(PROGRESS_KEY) || '{}') || {};
        } catch {
            return {};
        }
    }

    function saveProgress(progress) {
        try {
            storage()?.setItem(PROGRESS_KEY, JSON.stringify(progress));
        } catch {
            // Storage can be unavailable; progress then lasts for this visit only.
        }
    }

    function start({ difficulty, missionName, airport, imposterFingerprint }) {
        const limit = rules().TIME_LIMIT_SECONDS[difficulty] ?? rules().TIME_LIMIT_SECONDS.Medium;
        current = {
            difficulty,
            missionName,
            airport,
            imposterFingerprint,
            startedAt: clock(),
            timeLimitSeconds: limit,
            evidence: {},
            result: null
        };
        return current;
    }

    function active() {
        return current !== null && current.result === null;
    }

    function solve(key, note = '') {
        // A clue found after the clock ran out does not count, even if the case has not been closed yet.
        if (!active() || secondsLeft() <= 0 || !(key in EVIDENCE) || current.evidence[key]) return false;
        current.evidence[key] = { label: EVIDENCE[key], note };
        return true;
    }

    function isSolved(key) {
        return Boolean(current?.evidence[key]);
    }

    function notes() {
        if (!current) return [];
        return Object.keys(EVIDENCE)
            .filter((key) => current.evidence[key])
            .map((key) => ({ key, ...current.evidence[key] }));
    }

    function elapsedSeconds() {
        if (!current) return 0;
        const end = current.result ? current.result.endedAt : clock();
        return Math.max(0, Math.floor((end - current.startedAt) / 1000));
    }

    function secondsLeft() {
        if (!current) return 0;
        return Math.max(0, current.timeLimitSeconds - elapsedSeconds());
    }

    function formatSeconds(total) {
        const minutes = Math.floor(total / 60);
        const seconds = String(total % 60).padStart(2, '0');
        return `${minutes}:${seconds}`;
    }

    function close(outcome) {
        const r = rules();
        const endedAt = clock();
        current.result = { endedAt };
        const solved = outcome === 'accused-right';
        const evidenceCount = Object.keys(current.evidence).length;
        const left = secondsLeft();
        const breakdown = solved
            ? {
                  base: r.BASE_SCORE[current.difficulty] ?? 0,
                  evidence: evidenceCount * r.EVIDENCE_POINTS,
                  time: left * r.POINTS_PER_SECOND_LEFT
              }
            : { base: 0, evidence: 0, time: 0 };
        const achievements = [];
        let casesSolved = loadProgress().cases || 0;
        if (solved) {
            const progress = loadProgress();
            if (!progress.solved || Object.keys(progress.solved).length === 0) achievements.push('First Case');
            if (evidenceCount === Object.keys(EVIDENCE).length) achievements.push('Thorough');
            if (left >= current.timeLimitSeconds / 2) achievements.push('Quick Solve');
            if (current.difficulty === 'Expert') achievements.push('Expert Detective');
            progress.solved = { ...(progress.solved || {}), [current.difficulty]: true };
            casesSolved = (progress.cases || 0) + 1;
            progress.cases = casesSolved;
            saveProgress(progress);
        }
        Object.assign(current.result, {
            outcome,
            solved,
            difficulty: current.difficulty,
            missionName: current.missionName,
            airport: current.airport,
            elapsedSeconds: elapsedSeconds(),
            time: formatSeconds(elapsedSeconds()),
            secondsLeft: left,
            evidenceCount,
            breakdown,
            score: breakdown.base + breakdown.evidence + breakdown.time,
            casesSolved,
            achievements
        });
        return current.result;
    }

    function accuse(fingerprint) {
        if (!active()) return current?.result ?? null;
        return close(fingerprint && fingerprint === current.imposterFingerprint ? 'accused-right' : 'accused-wrong');
    }

    function timeUp() {
        if (!active()) return current?.result ?? null;
        return close('time');
    }

    // The two clues that together point at the culprit. The accusation waits for both.
    const ACCUSATION_NEEDS = ['P4', 'P6'];

    function canAccuse() {
        return ACCUSATION_NEEDS.every((key) => isSolved(key));
    }

    function isUnlocked(difficulty) {
        const order = rules().UNLOCK_ORDER;
        const index = order.indexOf(difficulty);
        if (index <= 0) return true;
        return Boolean(loadProgress().solved?.[order[index - 1]]);
    }

    function previousDifficulty(difficulty) {
        const order = rules().UNLOCK_ORDER;
        return order[Math.max(0, order.indexOf(difficulty) - 1)];
    }

    return {
        EVIDENCE,
        start,
        active,
        solve,
        isSolved,
        canAccuse,
        notes,
        elapsedSeconds,
        secondsLeft,
        formatSeconds,
        accuse,
        timeUp,
        isUnlocked,
        previousDifficulty,
        current: () => current,
        resetProgress: () => storage()?.removeItem(PROGRESS_KEY),
        reset: () => {
            current = null;
        },
        setClock: (fn) => {
            clock = fn;
        }
    };
})();

if (typeof window !== 'undefined') window.CaseFile = CaseFile;
if (typeof module !== 'undefined') module.exports = CaseFile;
