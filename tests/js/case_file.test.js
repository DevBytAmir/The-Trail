const { beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');

globalThis.GameConfig = {
    CASE: {
        TIME_LIMIT_SECONDS: { Easy: 900, Medium: 720, Hard: 540, Expert: 360 },
        BASE_SCORE: { Easy: 1000, Medium: 1500, Hard: 2200, Expert: 3000 },
        EVIDENCE_POINTS: 150,
        POINTS_PER_SECOND_LEFT: 1,
        UNLOCK_ORDER: ['Easy', 'Medium', 'Hard', 'Expert']
    }
};

const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
        getItem: (key) => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, String(value)),
        removeItem: (key) => storage.delete(key),
        clear: () => storage.clear()
    }
});

const CaseFile = require('../../static/js/game/CaseFile.js');
const correctFingerprint = 'imposter-print';
const wrongFingerprint = 'other-print';
let now;

beforeEach(() => {
    globalThis.localStorage.clear();
    CaseFile.reset();
    now = 10_000;
    CaseFile.setClock(() => now);
});

function startCase(difficulty = 'Easy') {
    return CaseFile.start({
        difficulty,
        missionName: 'Terminal investigation',
        airport: 'IST',
        imposterFingerprint: correctFingerprint
    });
}

function advanceSeconds(seconds) {
    now += seconds * 1000;
}

test('Starting a case sets the time limit for its difficulty', () => {
    for (const [difficulty, limit] of Object.entries({
        Easy: 900,
        Medium: 720,
        Hard: 540,
        Expert: 360
    })) {
        advanceSeconds(10);
        assert.equal(startCase(difficulty).timeLimitSeconds, limit, difficulty);
        assert.equal(CaseFile.secondsLeft(), limit, difficulty);
    }
});

test('Seconds left counts down with the clock and stops at zero', () => {
    startCase('Medium');

    advanceSeconds(65);
    assert.equal(CaseFile.secondsLeft(), 655);

    advanceSeconds(654);
    assert.equal(CaseFile.secondsLeft(), 1);

    advanceSeconds(1);
    assert.equal(CaseFile.secondsLeft(), 0);

    advanceSeconds(10);
    assert.equal(CaseFile.secondsLeft(), 0);
});

test('Solving evidence records each key once and rejects unknown keys', () => {
    startCase();

    for (const key of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']) {
        assert.equal(CaseFile.solve(key, `Original note for ${key}`), true);
        assert.equal(CaseFile.solve(key, 'Replacement note'), false);
    }
    assert.equal(CaseFile.solve('P7', 'Unknown evidence'), false);

    const notes = CaseFile.notes();
    assert.equal(notes.length, 6);
    for (const { key, note } of notes) {
        assert.equal(note, `Original note for ${key}`);
    }
});

test('Solving evidence after the case closes leaves the notes unchanged', () => {
    startCase();
    CaseFile.solve('P1', 'Existing note');
    const result = CaseFile.accuse(correctFingerprint);
    const notes = CaseFile.notes();

    assert.equal(CaseFile.solve('P2', 'Late note'), false);
    assert.deepEqual(CaseFile.notes(), notes);
    assert.equal(result.evidenceCount, 1);
});

test('Notes list evidence in P1 through P6 order regardless of when it was solved', () => {
    startCase();
    for (const key of ['P4', 'P6', 'P2', 'P5', 'P1', 'P3']) {
        CaseFile.solve(key, `Note for ${key}`);
    }

    assert.deepEqual(CaseFile.notes(), [
        { key: 'P1', label: 'CCTV timeline', note: 'Note for P1' },
        { key: 'P2', label: 'Boarding pass', note: 'Note for P2' },
        { key: 'P3', label: 'Terminal power', note: 'Note for P3' },
        { key: 'P4', label: 'Passenger manifest', note: 'Note for P4' },
        { key: 'P5', label: 'Prints on the weapon', note: 'Note for P5' },
        { key: 'P6', label: 'Fingerprint matches', note: 'Note for P6' }
    ]);
});

test('A correct accusation awards base, evidence, and time points and formats elapsed time', () => {
    startCase('Hard');
    CaseFile.solve('P1');
    CaseFile.solve('P4');
    advanceSeconds(65);

    const result = CaseFile.accuse(correctFingerprint);

    assert.equal(result.outcome, 'accused-right');
    assert.equal(result.solved, true);
    assert.equal(result.evidenceCount, 2);
    assert.equal(result.secondsLeft, 475);
    assert.deepEqual(result.breakdown, { base: 2200, evidence: 2 * 150, time: 475 * 1 });
    assert.equal(result.score, 2200 + 2 * 150 + 475 * 1);
    assert.equal(result.elapsedSeconds, 65);
    assert.equal(result.time, '1:05');
});

function assertLossStaysClosed(result, outcome) {
    assert.equal(result.outcome, outcome);
    assert.equal(result.solved, false);
    assert.equal(result.score, 0);
    const original = structuredClone(result);

    advanceSeconds(10);
    assert.deepEqual(CaseFile.accuse(correctFingerprint), original);
    assert.deepEqual(CaseFile.timeUp(), original);
    assert.deepEqual(result, original);
}

test('A wrong accusation scores zero and later calls preserve the result', () => {
    startCase();
    CaseFile.solve('P1');
    advanceSeconds(65);

    assertLossStaysClosed(CaseFile.accuse(wrongFingerprint), 'accused-wrong');
});

test('Running out of time scores zero and later calls preserve the result', () => {
    startCase('Expert');
    CaseFile.solve('P1');
    advanceSeconds(360);

    assertLossStaysClosed(CaseFile.timeUp(), 'time');
});

test('First Case is awarded only on the first solved case', () => {
    startCase();
    assert.ok(!CaseFile.accuse(wrongFingerprint).achievements.includes('First Case'));

    startCase();
    assert.ok(CaseFile.accuse(correctFingerprint).achievements.includes('First Case'));

    startCase('Medium');
    assert.ok(!CaseFile.accuse(correctFingerprint).achievements.includes('First Case'));
});

test('Thorough requires all six pieces of evidence', () => {
    for (const keys of [['P1', 'P2', 'P3', 'P4', 'P5'], ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']]) {
        startCase();
        for (const key of keys) {
            CaseFile.solve(key);
        }
        const { achievements } = CaseFile.accuse(correctFingerprint);
        assert.equal(achievements.includes('Thorough'), keys.length === 6);
    }
});

test('Quick Solve is awarded with at least half the time left', () => {
    for (const elapsed of [359, 360, 361]) {
        startCase('Medium');
        advanceSeconds(elapsed);

        const { achievements } = CaseFile.accuse(correctFingerprint);
        assert.equal(achievements.includes('Quick Solve'), elapsed <= 360);
    }
});

test('Expert Detective is awarded for solving an Expert case', () => {
    startCase('Hard');
    assert.ok(!CaseFile.accuse(correctFingerprint).achievements.includes('Expert Detective'));

    startCase('Expert');
    assert.ok(CaseFile.accuse(correctFingerprint).achievements.includes('Expert Detective'));
});

test('Easy stays open and winning an Easy case is required to unlock Medium', () => {
    const difficulties = ['Easy', 'Medium', 'Hard', 'Expert'];
    const unlocked = () => difficulties.filter((difficulty) => CaseFile.isUnlocked(difficulty));

    assert.deepEqual(unlocked(), ['Easy']);

    startCase();
    CaseFile.accuse(wrongFingerprint);
    assert.deepEqual(unlocked(), ['Easy']);

    startCase();
    CaseFile.accuse(correctFingerprint);
    assert.deepEqual(unlocked(), ['Easy', 'Medium']);
});

test('Cases solved counts wins across cases and stays the same after a loss', () => {
    startCase();
    assert.equal(CaseFile.accuse(correctFingerprint).casesSolved, 1);

    CaseFile.reset();
    startCase('Medium');
    advanceSeconds(720);
    assert.equal(CaseFile.timeUp().casesSolved, 1);

    startCase('Medium');
    assert.equal(CaseFile.accuse(correctFingerprint).casesSolved, 2);

    startCase('Medium');
    assert.equal(CaseFile.accuse(correctFingerprint).casesSolved, 3);
});

test('Broken saved progress is treated as empty and can be replaced by a win', () => {
    globalThis.localStorage.setItem('trail.progress', '{broken JSON');

    assert.equal(CaseFile.isUnlocked('Easy'), true);
    assert.equal(CaseFile.isUnlocked('Medium'), false);
    startCase();
    assert.equal(CaseFile.accuse(correctFingerprint).casesSolved, 1);
    assert.equal(CaseFile.isUnlocked('Medium'), true);
});

test('Formatting seconds pads seconds and displays minutes', () => {
    assert.equal(CaseFile.formatSeconds(0), '0:00');
    assert.equal(CaseFile.formatSeconds(65), '1:05');
    assert.equal(CaseFile.formatSeconds(900), '15:00');
});

test('The accusation opens only once the changed records and the fingerprint matches are found', () => {
    startCase();
    assert.equal(CaseFile.canAccuse(), false);
    CaseFile.solve('P4');
    assert.equal(CaseFile.canAccuse(), false);
    CaseFile.solve('P6');
    assert.equal(CaseFile.canAccuse(), true);
});

test('A clue found after the clock ran out is not recorded', () => {
    startCase();
    advanceSeconds(900);
    assert.equal(CaseFile.solve('P1'), false);
    assert.equal(CaseFile.notes().length, 0);
});

test('Resetting progress locks the later difficulties again', () => {
    startCase();
    CaseFile.accuse(correctFingerprint);
    assert.equal(CaseFile.isUnlocked('Medium'), true);
    CaseFile.resetProgress();
    assert.equal(CaseFile.isUnlocked('Medium'), false);
});
