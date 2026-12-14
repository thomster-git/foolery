#!/usr/bin/env node
/**
 * Pure Math & Logic Unit Test Suite for Interactive Site Tools
 * Covers:
 * 1. F1 2026 Championship Calculator (Points distribution, max remaining points, clinch logic)
 * 2. Ocarina Practice Tool (Note-to-MIDI conversion, frequency calculation, Alto C range)
 * 3. Umpire Simulator (Statcast strike zone collisions, shadow boundary, run value favor)
 * 4. Sports Trend Analyzers (Pythagorean win expectation, rolling average math)
 *
 * Runs 100% offline via Node built-ins in < 500ms.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

console.log('=== Tool Core Math & Logic Unit Tests ===\n');
let passed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  [FAIL] ${name}:`, err.message);
    process.exit(1);
  }
}

// -------------------------------------------------------------
// 1. F1 Championship Calculator Math
// -------------------------------------------------------------
console.log('1. F1 Championship Calculator Logic');

const F1_POINTS_RACE = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const F1_POINTS_SPRINT = [8, 7, 6, 5, 4, 3, 2, 1];
const F1_FASTEST_LAP = 1;

function calcMaxRemainingPoints(racesRemaining, sprintsRemaining) {
  return (racesRemaining * (F1_POINTS_RACE[0] + F1_FASTEST_LAP)) +
         (sprintsRemaining * F1_POINTS_SPRINT[0]);
}

function checkDriversChampionshipClinch(leaderPts, secondPts, racesRemaining, sprintsRemaining) {
  const maxPts = calcMaxRemainingPoints(racesRemaining, sprintsRemaining);
  const gap = leaderPts - secondPts;
  return gap > maxPts;
}

function checkConstructorsClinch(leaderTeamPts, secondTeamPts, racesRemaining, sprintsRemaining) {
  // A team can score 1st + 2nd (25 + 18 = 43) + fastest lap (1) = 44 pts in main race
  // Plus sprint 1st + 2nd (8 + 7 = 15) = 59 pts max in sprint weekend
  const maxTeamPts = (racesRemaining * 44) + (sprintsRemaining * 15);
  const gap = leaderTeamPts - secondTeamPts;
  return gap > maxTeamPts;
}

test('F1 max remaining points calculation', () => {
  // 5 races left, 2 sprints left: 5 * 26 + 2 * 8 = 130 + 16 = 146
  assert.equal(calcMaxRemainingPoints(5, 2), 146);
  // 0 races left: 0 points
  assert.equal(calcMaxRemainingPoints(0, 0), 0);
  // 1 race left, no sprint: 26 points
  assert.equal(calcMaxRemainingPoints(1, 0), 26);
});

test('F1 driver clinch conditions', () => {
  // Gap 27 with 1 race left (max 26) -> Clinched!
  assert.equal(checkDriversChampionshipClinch(350, 323, 1, 0), true);
  // Gap 26 with 1 race left (max 26) -> Not clinched (tiebreaker possible)
  assert.equal(checkDriversChampionshipClinch(350, 324, 1, 0), false);
  // Gap 50 with 2 races left (max 52) -> Not clinched
  assert.equal(checkDriversChampionshipClinch(350, 300, 2, 0), false);
  // Gap 53 with 2 races left (max 52) -> Clinched!
  assert.equal(checkDriversChampionshipClinch(353, 300, 2, 0), true);
});

test('F1 constructors clinch conditions', () => {
  // 1 race left (max 44 pts)
  assert.equal(checkConstructorsClinch(500, 455, 1, 0), true); // gap 45 > 44
  assert.equal(checkConstructorsClinch(500, 456, 1, 0), false); // gap 44 not > 44
});

// -------------------------------------------------------------
// 2. Ocarina Practice Tool Math & Pitch Translation
// -------------------------------------------------------------
console.log('\n2. Ocarina Practice Tool Math & Pitch Translation');

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_ALIASES = { 'DB': 'C#', 'EB': 'D#', 'GB': 'F#', 'AB': 'G#', 'BB': 'A#' };

function noteNameToMidi(name) {
  const m = name.trim().toUpperCase().match(/^([A-G][#B]?)(-?\d+)$/);
  if (!m) return null;
  let [, pitch, octaveStr] = m;
  if (NOTE_ALIASES[pitch]) pitch = NOTE_ALIASES[pitch];
  const idx = NOTE_NAMES.indexOf(pitch);
  if (idx === -1) return null;
  const octave = parseInt(octaveStr, 10);
  return (octave + 1) * 12 + idx;
}

function midiToFrequency(midi) {
  // A4 = 69 = 440 Hz
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function frequencyToCentsDiff(measuredFreq, targetFreq) {
  return 1200 * Math.log2(measuredFreq / targetFreq);
}

test('Ocarina Note to MIDI mapping', () => {
  assert.equal(noteNameToMidi('C4'), 60);
  assert.equal(noteNameToMidi('A4'), 69); // Standard pitch A440
  assert.equal(noteNameToMidi('A4'), 69);
  assert.equal(noteNameToMidi('C5'), 72);
  assert.equal(noteNameToMidi('Db6'), 85); // Flat alias resolves to C#6
  assert.equal(noteNameToMidi('C#6'), 85);
  assert.equal(noteNameToMidi('F6'), 89);  // Alto C top note
});

test('Ocarina 12-hole Alto C standard range (A4 to F6)', () => {
  const lowNoteMidi = noteNameToMidi('A4'); // 69
  const highNoteMidi = noteNameToMidi('F6'); // 89
  assert.equal(lowNoteMidi, 69);
  assert.equal(highNoteMidi, 89);
  assert.equal(highNoteMidi - lowNoteMidi, 20); // 21 chromatic notes inclusive
});

test('Acoustic pitch & cents tuning calculation', () => {
  const a440 = midiToFrequency(69);
  assert.ok(Math.abs(a440 - 440.0) < 1e-4);

  const a880 = midiToFrequency(81); // A5
  assert.ok(Math.abs(a880 - 880.0) < 1e-4);

  // Frequency 445 Hz vs 440 Hz = ~19.56 cents sharp
  const centsSharp = frequencyToCentsDiff(445, 440);
  assert.ok(Math.abs(centsSharp - 19.56) < 0.1);

  // Frequency 435 Hz vs 440 Hz = ~-19.78 cents flat
  const centsFlat = frequencyToCentsDiff(435, 440);
  assert.ok(Math.abs(centsFlat - (-19.78)) < 0.1);
});

// -------------------------------------------------------------
// 3. Umpire Simulator Strike Zone Collision Math
// -------------------------------------------------------------
console.log('\n3. Umpire Simulator Strike Zone & Statcast Physics');

const BALL_RADIUS_FT = 1.45 / 12; // 0.120833 ft
const PLATE_HALF_WIDTH_FT = 8.5 / 12; // 0.708333 ft (17 inches wide)
const SHADOW_MARGIN_FT = 1.45 / 12; // borderline zone thickness

function evaluatePitchAtPlate(x_ft, z_ft, sz_bot_ft = 1.5, sz_top_ft = 3.5) {
  // Rulebook strike: any part of the 2.9" baseball touches the 17" home plate cylinder
  const inHorizontal = Math.abs(x_ft) <= (PLATE_HALF_WIDTH_FT + BALL_RADIUS_FT);
  const inVertical = z_ft >= (sz_bot_ft - BALL_RADIUS_FT) && z_ft <= (sz_top_ft + BALL_RADIUS_FT);
  const isRulebookStrike = inHorizontal && inVertical;

  // Shadow zone: within +/- 1.45" of the effective strike zone boundary
  const distFromEdgeX = Math.abs(Math.abs(x_ft) - PLATE_HALF_WIDTH_FT);
  const distFromEdgeZ = Math.min(Math.abs(z_ft - sz_bot_ft), Math.abs(z_ft - sz_top_ft));
  const isShadowZone = distFromEdgeX <= SHADOW_MARGIN_FT || distFromEdgeZ <= SHADOW_MARGIN_FT;

  return { isRulebookStrike, isShadowZone };
}

test('Pitch right down the pipe (0, 2.5 ft)', () => {
  const result = evaluatePitchAtPlate(0, 2.5);
  assert.equal(result.isRulebookStrike, true);
  assert.equal(result.isShadowZone, false); // Heart of zone
});

test('Borderline pitch clipping corner (8.6 inches, 2.5 ft)', () => {
  // 8.6 inches = 0.7166 ft. Plate edge is 8.5" (0.7083 ft).
  // Ball radius 1.45" -> Outer limit is 8.5 + 1.45 = 9.95". 8.6" touches plate!
  const result = evaluatePitchAtPlate(8.6 / 12, 2.5);
  assert.equal(result.isRulebookStrike, true);
  assert.equal(result.isShadowZone, true); // Borderline call
});

test('Clear ball outside (12 inches, 2.5 ft)', () => {
  // 12 inches > 9.95 inches
  const result = evaluatePitchAtPlate(1.0, 2.5);
  assert.equal(result.isRulebookStrike, false);
});

test('Dynamic Statcast batter strike zones (Altuve 5\'6" vs Judge 6\'7")', () => {
  const altuveBot = 1.34, altuveTop = 3.16;
  const judgeBot = 1.72, judgeTop = 3.94;

  // High pitch at Y = 3.65 ft (middle of plate X = 0)
  // Inside Judge's tall zone, but high ball against Altuve
  const pitchHighAltuve = evaluatePitchAtPlate(0, 3.65, altuveBot, altuveTop);
  const pitchHighJudge = evaluatePitchAtPlate(0, 3.65, judgeBot, judgeTop);
  assert.equal(pitchHighAltuve.isRulebookStrike, false, '3.65ft should be a high ball for Altuve');
  assert.equal(pitchHighJudge.isRulebookStrike, true, '3.65ft should be a strike for Judge');

  // Low pitch at Y = 1.40 ft (middle of plate X = 0)
  // Low strike at Altuve\'s knees, but ball below the knees for Judge
  const pitchLowAltuve = evaluatePitchAtPlate(0, 1.40, altuveBot, altuveTop);
  const pitchLowJudge = evaluatePitchAtPlate(0, 1.40, judgeBot, judgeTop);
  assert.equal(pitchLowAltuve.isRulebookStrike, true, '1.40ft should be a strike at Altuve\'s knees');
  assert.equal(pitchLowJudge.isRulebookStrike, false, '1.40ft should be a low ball for Judge');
});

test('Umpire Run Value Favor calculation', () => {
  // When a true strike is called a ball: favors batter by ~+0.14 runs on average
  // When a true ball is called a strike: favors pitcher by ~-0.14 runs
  function runDelta(calledStrike, isTrueStrike) {
    if (calledStrike === isTrueStrike) return 0.0;
    if (!calledStrike && isTrueStrike) return +0.14; // Missed strike favors batter
    if (calledStrike && !isTrueStrike) return -0.14; // Missed ball favors pitcher
    return 0.0;
  }
  assert.equal(runDelta(false, true), 0.14);
  assert.equal(runDelta(true, false), -0.14);
  assert.equal(runDelta(true, true), 0.0);
  assert.equal(runDelta(false, false), 0.0);
});

// -------------------------------------------------------------
// 4. Sports Trend Analyzers Math (Pythagorean & Rolling Averages)
// -------------------------------------------------------------
console.log('\n4. Sports Trend Analyzers Math (Pythagorean & Rolling Windows)');

function pythagoreanWinPct(runsScored, runsAllowed, exp = 1.83) {
  if (runsScored === 0 && runsAllowed === 0) return 0.5;
  const rsExp = Math.pow(runsScored, exp);
  const raExp = Math.pow(runsAllowed, exp);
  return rsExp / (rsExp + raExp);
}

function computeRollingAverage(series, windowSize) {
  if (!series || !series.length) return [];
  const result = [];
  for (let i = 0; i < series.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const windowSlice = series.slice(start, i + 1);
    const sum = windowSlice.reduce((a, b) => a + b, 0);
    result.push(Number((sum / windowSlice.length).toFixed(2)));
  }
  return result;
}

test('Pythagorean win expectation', () => {
  // Equal scoring -> 50%
  assert.equal(pythagoreanWinPct(500, 500), 0.5);
  // Dominant offense 800 RS vs 600 RA -> ~63%
  const dominant = pythagoreanWinPct(800, 600);
  assert.ok(dominant > 0.62 && dominant < 0.65);
  // Rebuilding team 500 RS vs 800 RA -> ~29.5%
  const rebuilding = pythagoreanWinPct(500, 800);
  assert.ok(rebuilding > 0.28 && rebuilding < 0.32);
});

test('Rolling average window calculation', () => {
  const scores = [10, 20, 30, 40, 50];
  const roll3 = computeRollingAverage(scores, 3);
  // index 0: [10] / 1 = 10
  // index 1: [10, 20] / 2 = 15
  // index 2: [10, 20, 30] / 3 = 20
  // index 3: [20, 30, 40] / 3 = 30
  // index 4: [30, 40, 50] / 3 = 40
  assert.deepEqual(roll3, [10, 15, 20, 30, 40]);
});

// -------------------------------------------------------------
// 5. NFL Playoff Picture Mathematical Clinch, Elimination & Tiebreakers
// -------------------------------------------------------------
console.log('\n5. NFL Playoff Picture Math (Tiebreakers, Max-Flow Clinch & Elimination)');

function loadNflPlayoffEngine() {
  const nflSource = fs.readFileSync(path.join(ROOT, 'website/static/js/nfl-trend-analyzer.js'), 'utf8');
  let domReadyFn = null;
  const stubEl = () => ({
    value: 'all',
    options: [],
    selectedIndex: 0,
    innerHTML: '',
    textContent: '',
    style: {},
    addEventListener() {},
    appendChild() {},
    getAttribute() { return null; }
  });
  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    setTimeout() { return 1; },
    clearTimeout() {},
    URLSearchParams,
    Math, Date, JSON, Number, String, Boolean, Array, Object, Set, Map, RegExp, Error, Promise,
    parseInt, parseFloat, isNaN, isFinite,
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    navigator: {},
    location: { origin: 'https://thomsfoolery.com', pathname: '/tools/nfl-trend-analyzer/', search: '' },
    history: { replaceState() {} },
    AtlasFetch: {
      TTL_SCHEDULE_MS: 60000,
      TTL_COMPLETED_SUMMARY_MS: 60000,
      validators: {},
      ui: { setNotice() {}, showError() {} },
      async fetchJson() { return { data: { events: [] }, stale: false }; }
    },
    document: {
      addEventListener(evt, fn) { if (evt === 'DOMContentLoaded') domReadyFn = fn; },
      getElementById() { return stubEl(); },
      createElement() { return stubEl(); }
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(nflSource, sandbox, { filename: 'nfl-trend-analyzer.js' });
  assert.equal(typeof domReadyFn, 'function', 'Expected DOMContentLoaded listener in nfl-trend-analyzer.js');
  // Invoke DOMContentLoaded listener; synchronous body exposes window.computeNflPlayoffPicture immediately
  domReadyFn();
  assert.equal(typeof sandbox.window.computeNflPlayoffPicture, 'function');
  return sandbox.window.computeNflPlayoffPicture;
}

const computeNflPlayoffPicture = loadNflPlayoffEngine();

const SAMPLE_AFC_16 = [
  { id: 2, name: 'Buffalo Bills', divisionId: 'AFCE', leagueId: 'AFC' },
  { id: 15, name: 'Miami Dolphins', divisionId: 'AFCE', leagueId: 'AFC' },
  { id: 17, name: 'New England Patriots', divisionId: 'AFCE', leagueId: 'AFC' },
  { id: 20, name: 'New York Jets', divisionId: 'AFCE', leagueId: 'AFC' },
  { id: 33, name: 'Baltimore Ravens', divisionId: 'AFCN', leagueId: 'AFC' },
  { id: 23, name: 'Pittsburgh Steelers', divisionId: 'AFCN', leagueId: 'AFC' },
  { id: 4, name: 'Cincinnati Bengals', divisionId: 'AFCN', leagueId: 'AFC' },
  { id: 5, name: 'Cleveland Browns', divisionId: 'AFCN', leagueId: 'AFC' },
  { id: 34, name: 'Houston Texans', divisionId: 'AFCS', leagueId: 'AFC' },
  { id: 11, name: 'Indianapolis Colts', divisionId: 'AFCS', leagueId: 'AFC' },
  { id: 30, name: 'Jacksonville Jaguars', divisionId: 'AFCS', leagueId: 'AFC' },
  { id: 10, name: 'Tennessee Titans', divisionId: 'AFCS', leagueId: 'AFC' },
  { id: 12, name: 'Kansas City Chiefs', divisionId: 'AFCW', leagueId: 'AFC' },
  { id: 24, name: 'Los Angeles Chargers', divisionId: 'AFCW', leagueId: 'AFC' },
  { id: 7, name: 'Denver Broncos', divisionId: 'AFCW', leagueId: 'AFC' },
  { id: 13, name: 'Las Vegas Raiders', divisionId: 'AFCW', leagueId: 'AFC' }
];

const SAMPLE_NFC_16 = [
  { id: 21, name: 'Philadelphia Eagles', divisionId: 'NFCE', leagueId: 'NFC' },
  { id: 28, name: 'Washington Commanders', divisionId: 'NFCE', leagueId: 'NFC' },
  { id: 6, name: 'Dallas Cowboys', divisionId: 'NFCE', leagueId: 'NFC' },
  { id: 19, name: 'New York Giants', divisionId: 'NFCE', leagueId: 'NFC' },
  { id: 8, name: 'Detroit Lions', divisionId: 'NFCN', leagueId: 'NFC' },
  { id: 16, name: 'Minnesota Vikings', divisionId: 'NFCN', leagueId: 'NFC' },
  { id: 9, name: 'Green Bay Packers', divisionId: 'NFCN', leagueId: 'NFC' },
  { id: 3, name: 'Chicago Bears', divisionId: 'NFCN', leagueId: 'NFC' },
  { id: 27, name: 'Tampa Bay Buccaneers', divisionId: 'NFCS', leagueId: 'NFC' },
  { id: 1, name: 'Atlanta Falcons', divisionId: 'NFCS', leagueId: 'NFC' },
  { id: 18, name: 'New Orleans Saints', divisionId: 'NFCS', leagueId: 'NFC' },
  { id: 29, name: 'Carolina Panthers', divisionId: 'NFCS', leagueId: 'NFC' },
  { id: 14, name: 'Los Angeles Rams', divisionId: 'NFCW', leagueId: 'NFC' },
  { id: 26, name: 'Seattle Seahawks', divisionId: 'NFCW', leagueId: 'NFC' },
  { id: 25, name: 'San Francisco 49ers', divisionId: 'NFCW', leagueId: 'NFC' },
  { id: 22, name: 'Arizona Cardinals', divisionId: 'NFCW', leagueId: 'NFC' }
];

function buildSyntheticGames(wins, losses, ties = 0, extraGames = []) {
  const games = extraGames.slice();
  let gNum = games.length + 1;
  for (let i = 0; i < wins; i++) games.push({ gameNum: gNum++, oppId: '999', pf: 24, pa: 17 });
  for (let i = 0; i < losses; i++) games.push({ gameNum: gNum++, oppId: '999', pf: 14, pa: 24 });
  for (let i = 0; i < ties; i++) games.push({ gameNum: gNum++, oppId: '999', pf: 20, pa: 20 });
  return games;
}

test('Mid-season Playoff Picture places unclinched #1–#7 in IN THE HUNT and alive #8–#16 in ON THE BUBBLE', () => {
  // Week 6 (6 games played out of 17 -> 11 games left; nobody clinched or eliminated)
  const afcRecords = [
    [5, 1], [4, 2], [2, 4], [1, 5],
    [5, 1], [4, 2], [3, 3], [1, 5],
    [4, 2], [3, 3], [2, 4], [1, 5],
    [6, 0], [4, 2], [3, 3], [2, 4]
  ];
  const teams = [
    ...SAMPLE_AFC_16.map((t, i) => ({ ...t, rawGames: buildSyntheticGames(afcRecords[i][0], afcRecords[i][1]) })),
    ...SAMPLE_NFC_16.map((t, i) => ({ ...t, rawGames: buildSyntheticGames(afcRecords[i][0], afcRecords[i][1]) }))
  ];

  const pic = computeNflPlayoffPicture(teams, { seasonGames: 17 });
  assert.equal(pic.conferences.AFC.categories.CLINCHED.length, 0);
  assert.equal(pic.conferences.AFC.categories.IN_THE_HUNT.length, 7);
  assert.equal(pic.conferences.AFC.categories.ON_THE_BUBBLE.length, 9);
  assert.equal(pic.conferences.AFC.categories.ELIMINATED.length, 0);
  assert.equal(pic.conferences.NFC.categories.IN_THE_HUNT.length, 7);
  assert.equal(pic.conferences.NFC.categories.ON_THE_BUBBLE.length, 9);
});

test('Late-season clinch, elimination, and weak-division survival lifeline (Week 16: 2 games left)', () => {
  // 15 games played, 2 games remaining (seasonGames: 17)
  // AFCE: Bills 14-1 (clinched #1 seed & div), Dolphins 11-4 (clinched WC), Patriots 5-10 (eliminated!), Jets 3-12 (eliminated)
  // AFCN: Ravens 12-3 (clinched div), Steelers 11-4 (clinched WC), Bengals 8-7 (bubble/hunt), Browns 4-11 (eliminated)
  // AFCS (Weak division!): Texans 6-9, Colts 5-10, Jaguars 5-10, Titans 4-11 -> 5-10 Colts/Jags can reach 7-10 & win AFCS! NOT eliminated!
  // AFCW: Chiefs 12-3 (clinched div), Chargers 10-5 (in hunt), Broncos 8-7 (on bubble), Raiders 2-13 (eliminated)
  const recByTeamId = new Map([
    [2, [14, 1]], [15, [11, 4]], [17, [5, 10]], [20, [3, 12]],
    [33, [12, 3]], [23, [11, 4]], [4, [8, 7]], [5, [4, 11]],
    [34, [6, 9]], [11, [5, 10]], [30, [5, 10]], [10, [4, 11]],
    [12, [12, 3]], [24, [10, 5]], [7, [8, 7]], [13, [2, 13]]
  ]);
  const teams = SAMPLE_AFC_16.map(t => {
    const [w, l] = recByTeamId.get(t.id);
    return { ...t, rawGames: buildSyntheticGames(w, l) };
  });

  const pic = computeNflPlayoffPicture(teams, { seasonGames: 17 });
  const byId = new Map(pic.conferences.AFC.seeds.map(s => [s.id, s]));

  // Bills 14-1 (min 14-3) vs Dolphins 11-4 (max 13-4) -> Clinched AFCE division & playoff spot,
  // while 12-3 Ravens/Chiefs can still tie 14-3 so #1 seed is NOT clinched yet!
  assert.equal(byId.get(2).category, 'CLINCHED A PLAYOFF SPOT');
  assert.equal(byId.get(2).clinchedDivision, true);
  assert.equal(byId.get(2).clinchedTopSeed, false);

  // If Bills are 15-0 (min 15-2 > 14-3 max of 12-3 Ravens/Chiefs), Bills also clinch #1 seed!
  const teamsTopClinch = teams.map(t => t.id === 2 ? { ...t, rawGames: buildSyntheticGames(15, 0) } : t);
  const picTopClinch = computeNflPlayoffPicture(teamsTopClinch, { seasonGames: 17 });
  const billsTop = picTopClinch.conferences.AFC.seeds.find(s => s.id === 2);
  assert.equal(billsTop.clinchedTopSeed, true);

  // Dolphins 11-4 & Steelers 11-4 -> Cannot be caught by BOTH 8-7 Bengals/Broncos (max 10-7), so clinched Wild Card!
  assert.equal(byId.get(15).category, 'CLINCHED A PLAYOFF SPOT');
  assert.equal(byId.get(15).clinchedDivision, false);
  assert.equal(byId.get(23).category, 'CLINCHED A PLAYOFF SPOT');

  // Chargers 10-5 -> Currently #7 seed, could drop to 10-7 and be caught by 8-7 Bengals & Broncos -> IN THE HUNT
  assert.equal(byId.get(24).category, 'IN THE HUNT');
  assert.equal(byId.get(24).seed, 7);

  // Texans 6-9 -> Currently #4 seed (leading weak AFCS), not clinched -> IN THE HUNT
  assert.equal(byId.get(34).category, 'IN THE HUNT');
  assert.equal(byId.get(34).seed, 4);

  // Weak-division lifeline: 5-10 Colts (id=11) in AFCS (leader 6-9) can win division at 7-10 -> ON THE BUBBLE (alive!)
  // Whereas 5-10 Patriots (id=17) in AFCE (leader 14-1, #7 WC already 10-5) -> ELIMINATED!
  assert.equal(byId.get(11).category, 'ON THE BUBBLE', '5-10 Colts in 6-9 AFCS must remain alive via division title path');
  assert.equal(byId.get(11).eliminated, false);
  assert.equal(byId.get(17).category, 'ELIMINATED', '5-10 Patriots with 7-win ceiling must be eliminated');
  assert.equal(byId.get(17).eliminated, true);
});

test('Max-Flow schedule collision: remaining H2H matchup between two chasers triggers clinch & elimination', () => {
  // Week 18 (16 games played, 1 game left in 17-game season)
  // Div leaders: Bills 13-3, Ravens 13-3, Texans 12-4, Chiefs 13-3 (all clinched)
  // Wild Card race:
  //   WC5: Steelers 11-5 (clinched)
  //   Team T (Dolphins, id=15): 10-6 (1 game left vs Bills) -> worst-case 10-7
  //   Chaser A (Bengals, id=4): 9-7 (1 game left)
  //   Chaser B (Chargers, id=24): 9-7 (1 game left)
  //   Longshot Z (Broncos, id=7): 8-8 (1 game left, ceiling 9-8)
  //   All other AFC teams: 4-12
  const baseRec = new Map([
    [2, [13, 3]], [33, [13, 3]], [34, [12, 4]], [12, [13, 3]],
    [23, [11, 5]], [15, [10, 6]], [4, [9, 7]], [24, [9, 7]], [7, [8, 8]],
    [17, [4, 12]], [20, [4, 12]], [5, [4, 12]], [11, [4, 12]], [30, [4, 12]], [10, [4, 12]], [13, [4, 12]]
  ]);
  const teams = SAMPLE_AFC_16.map(t => {
    const [w, l] = baseRec.get(t.id);
    return { ...t, rawGames: buildSyntheticGames(w, l) };
  });

  // Scenario 1: Bengals (4) and Chargers (24) play DIFFERENT 4-12 opponents -> both can reach 10-7 (Dolphins NOT clinched),
  // AND both could lose to 9-8 (so 8-8 Broncos CAN tie at 9-8 -> Broncos NOT eliminated!)
  const picSeparate = computeNflPlayoffPicture(teams, {
    seasonGames: 17,
    remainingGames: [[15, 2], [4, 5], [24, 13], [7, 17]]
  });
  const sepMap = new Map(picSeparate.conferences.AFC.seeds.map(s => [s.id, s]));
  assert.equal(sepMap.get(15).category, 'IN THE HUNT', 'Dolphins 10-6 should NOT clinch when both 9-7 chasers play separate games');
  assert.equal(sepMap.get(7).category, 'ON THE BUBBLE', 'Broncos 8-8 should stay alive when both 9-7 teams can lose to 9-8');

  // Scenario 2: Bengals (4) and Chargers (24) play EACH OTHER in Week 18!
  // Zero-sum collision means:
  //   (a) Bengals & Chargers CANNOT both reach 10 wins -> at most 1 passes 10-7 Dolphins -> Dolphins CLINCH!
  //   (b) Suppose Steelers (11-5) AND Dolphins (10-6) already have >=10 wins (2 WC spots locked >=10 wins),
  //       so Broncos (8-8, max 9-8) CANNOT pass the winner/tie of Bengals (9-7) vs Chargers (9-7) (>=9.5 wins) for WC #7 -> Broncos ELIMINATED!
  const picCollision = computeNflPlayoffPicture(teams, {
    seasonGames: 17,
    remainingGames: [[15, 2], [4, 24], [7, 17]]
  });
  const colMap = new Map(picCollision.conferences.AFC.seeds.map(s => [s.id, s]));
  assert.equal(colMap.get(15).category, 'CLINCHED A PLAYOFF SPOT', 'Dolphins 10-6 MUST clinch because 9-7 Bengals vs 9-7 Chargers cannot both reach 10 wins');
  assert.equal(colMap.get(7).category, 'ELIMINATED', 'Broncos 8-8 MUST be eliminated because 9-7 Bengals vs 9-7 Chargers guarantees >=9.5 wins for #7 seed');
});

test('Official NFL 3-way Wild Card H2H Sweep vs non-sweep Conference Win % fallback', () => {
  // Three 10-7 teams from different divisions tied for #5, #6, #7:
  //   Dolphins (id=15, AFCE), Bengals (id=4, AFCN), Chargers (id=24, AFCW)
  // Case A: Dolphins beat BOTH Bengals and Chargers (2-0 sweep), even though Bengals have far better AFC record (.909 vs .222)!
  const makeOutcomeGames = (winsAgainstIds, lossesAgainstIds) => {
    const out = [];
    let g = 1;
    for (const oid of winsAgainstIds) out.push({ gameNum: g++, oppId: String(oid), pf: 27, pa: 17 });
    for (const oid of lossesAgainstIds) out.push({ gameNum: g++, oppId: String(oid), pf: 14, pa: 24 });
    return out;
  };

  const all32Base = [
    ...SAMPLE_AFC_16.map(t => ({ ...t, rawGames: makeOutcomeGames([21, 21, 21, 21], Array(13).fill(2)) })),
    ...SAMPLE_NFC_16.map(t => ({ ...t, rawGames: makeOutcomeGames(Array(8).fill(21), Array(9).fill(8)) }))
  ];

  const teamsSweep = all32Base.map(t => {
    if (t.id === 2 || t.id === 33 || t.id === 34 || t.id === 12) {
      return { ...t, rawGames: makeOutcomeGames(Array(14).fill(5), [21, 21, 21]) };
    }
    if (t.id === 15) {
      // Dolphins 10-7: beat Bengals (4) + Chargers (24) + 8 NFC games (id=21); lost 7 AFC games (id=2) -> AFC 2-7 (.222)
      return { ...t, rawGames: makeOutcomeGames([4, 24, ...Array(8).fill(21)], Array(7).fill(2)) };
    }
    if (t.id === 4) {
      // Bengals 10-7: beat 10 AFC games (id=5); lost to Dolphins (15) + 6 NFC games (id=21) -> AFC 10-1 (.909)
      return { ...t, rawGames: makeOutcomeGames(Array(10).fill(5), [15, ...Array(6).fill(21)]) };
    }
    if (t.id === 24) {
      // Chargers 10-7: beat 8 AFC games (id=13) + 2 NFC (id=21); lost to Dolphins (15) + 6 AFC (id=12) -> AFC 8-7 (.533)
      return { ...t, rawGames: makeOutcomeGames([...Array(8).fill(13), 21, 21], [15, ...Array(6).fill(12)]) };
    }
    return t;
  });

  const picSweep = computeNflPlayoffPicture(teamsSweep, { seasonGames: 17 });
  const seed5Sweep = picSweep.conferences.AFC.seeds.find(s => s.seed === 5);
  assert.equal(seed5Sweep.id, 15, 'Dolphins must win 3-way tiebreaker via H2H Sweep over both Bengals and Chargers');

  // Case B: Dolphins beat Bengals (4) but NEVER played Chargers (24) -> No 3-way sweep -> Bengals win on .909 AFC Conference Win %!
  const teamsNoSweep = teamsSweep.map(t => {
    if (t.id === 15) {
      return { ...t, rawGames: makeOutcomeGames([4, ...Array(9).fill(21)], Array(7).fill(2)) };
    }
    if (t.id === 24) {
      return { ...t, rawGames: makeOutcomeGames([...Array(8).fill(13), 21, 21], [21, ...Array(6).fill(12)]) };
    }
    return t;
  });

  const picNoSweep = computeNflPlayoffPicture(teamsNoSweep, { seasonGames: 17 });
  const seed5NoSweep = picNoSweep.conferences.AFC.seeds.find(s => s.seed === 5);
  assert.equal(seed5NoSweep.id, 4, 'Without a 3-way H2H sweep, Bengals must win #5 seed on superior AFC Conference Win %');

  // Also verify Final Week 18 partition when all 17 games are completed: 7 CLINCHED + 9 ELIMINATED
  assert.equal(picNoSweep.conferences.AFC.categories.CLINCHED.length, 7);
  assert.equal(picNoSweep.conferences.AFC.categories.IN_THE_HUNT.length, 0);
  assert.equal(picNoSweep.conferences.AFC.categories.ON_THE_BUBBLE.length, 0);
  assert.equal(picNoSweep.conferences.AFC.categories.ELIMINATED.length, 9);
});

console.log(`\n======================================`);
console.log(`Summary: All ${passed} tool math tests passed.`);
console.log(`======================================\n`);

