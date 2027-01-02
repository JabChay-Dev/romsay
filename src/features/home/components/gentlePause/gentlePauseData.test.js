import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BREATH_CYCLE_MS,
  BREATH_PATTERNS,
  BREATH_PHASES,
  GROUNDING_STEPS,
  REFLECTION_PROMPTS,
  REFLECT_MAX_ENTRIES,
  TIMER_PRESETS,
  buildReflectionsExportText,
  computeOrbScale,
  computeRemainingMs,
  createReflectionEntry,
  formatRemaining,
  getBreathState,
  normalizeReflections,
  readSavedDraft,
  writeSavedDraft,
  writeSavedReflections,
  pickNextPromptIndex,
} from './gentlePauseData.js';

test('4-4-4-4 box breathing phases total 16 seconds and wrap cleanly', () => {
  assert.equal(BREATH_PHASES.length, 4);
  assert.equal(BREATH_CYCLE_MS, 16000);

  const start = getBreathState(0, 'box');
  assert.equal(start.phase.label, 'Inhale');
  assert.equal(start.secondsLeft, 4);
  assert.equal(start.completedCycles, 0);

  const holdIn = getBreathState(4500, 'box');
  assert.equal(holdIn.phase.key, 'hold-in');
  assert.equal(holdIn.secondsLeft, 4);

  const exhale = getBreathState(8000, 'box');
  assert.equal(exhale.phase.label, 'Exhale');
  assert.equal(exhale.progress, 0);

  const holdOut = getBreathState(15000, 'box');
  assert.equal(holdOut.phase.key, 'hold-out');
  assert.equal(holdOut.secondsLeft, 1);

  const secondCycle = getBreathState(16000, 'box');
  assert.equal(secondCycle.phase.label, 'Inhale');
  assert.equal(secondCycle.completedCycles, 1);
});

test('additional breathing patterns (4-7-8 unwind, 5-5 smooth) compute accurately', () => {
  assert.deepEqual(
    BREATH_PATTERNS.map((p) => p.ratio),
    ['4-4-4-4', '4-7-8', '5-5'],
  );

  const unwindHold = getBreathState(4500, 'unwind');
  assert.equal(unwindHold.phase.key, 'hold-in');
  assert.equal(unwindHold.secondsLeft, 7);

  const unwindWrap = getBreathState(19000, 'unwind');
  assert.equal(unwindWrap.phase.label, 'Inhale');
  assert.equal(unwindWrap.completedCycles, 1);

  const smoothExhale = getBreathState(5000, 'coherent');
  assert.equal(smoothExhale.phase.label, 'Exhale');
  assert.equal(smoothExhale.secondsLeft, 5);
});

test('continuous orb scale interpolates smoothly so pausing freezes in place', () => {
  const inhale = { direction: 'in' };
  const s0 = computeOrbScale(inhale, 0);
  const sMid = computeOrbScale(inhale, 0.5);
  const s1 = computeOrbScale(inhale, 1);
  assert.ok(s0 < sMid && sMid < s1);

  const exhale = { direction: 'out' };
  assert.equal(computeOrbScale(exhale, 0), s1);
  assert.equal(computeOrbScale(exhale, 1), s0);
});

test('break timer presets and deadline math survive backgrounding without drift', () => {
  assert.deepEqual(
    TIMER_PRESETS.map((p) => p.label),
    ['3m', '5m', '10m'],
  );

  const startedAt = 1_700_000_000_000;
  const endAt = startedAt + 5 * 60 * 1000;

  assert.equal(computeRemainingMs(endAt, startedAt + 92_300), 207_700);
  assert.equal(formatRemaining(207_700), '03:28');
  assert.equal(computeRemainingMs(endAt, endAt + 120_000), 0);
  assert.equal(formatRemaining(0), '00:00');
  assert.equal(formatRemaining(1), '00:01');
  assert.equal(formatRemaining(3 * 60 * 1000), '03:00');
});

test('reflection prompts include 5 items and shuffle avoids repeating current index', () => {
  assert.equal(REFLECTION_PROMPTS.length, 5);
  for (let current = 0; current < REFLECTION_PROMPTS.length; current += 1) {
    for (const r of [0, 0.25, 0.5, 0.75, 0.99]) {
      const next = pickNextPromptIndex(current, REFLECTION_PROMPTS.length, r);
      assert.notEqual(next, current);
      assert.ok(next >= 0 && next < REFLECTION_PROMPTS.length);
    }
  }
});

test('saved reflection entries preserve prompts, sort newest first, cap length, and export cleanly', () => {
  const older = createReflectionEntry({
    id: 'a',
    promptIndex: 2,
    note: '  Drink a glass of water.  ',
    mood: 'clearer',
    nowMs: Date.parse('2027-01-01T10:00:00.000Z'),
  });
  const newer = createReflectionEntry({
    id: 'b',
    promptIndex: 4,
    note: 'Sitting quietly by the window.',
    mood: 'ready',
    nowMs: Date.parse('2027-01-02T10:00:00.000Z'),
  });

  const normalized = normalizeReflections([
    older,
    { note: '   ' },
    null,
    newer,
  ]);
  assert.equal(normalized.length, 2);
  assert.equal(normalized[0].id, 'b');
  assert.equal(normalized[1].promptIndex, 2);
  assert.equal(normalized[1].promptText, REFLECTION_PROMPTS[2]);
  assert.equal(normalized[1].note, 'Drink a glass of water.');

  const many = Array.from({ length: REFLECT_MAX_ENTRIES + 8 }, (_, idx) =>
    createReflectionEntry({
      id: `item-${idx}`,
      promptIndex: idx % REFLECTION_PROMPTS.length,
      note: `Entry ${idx}`,
      nowMs: 1_700_000_000_000 + idx * 1000,
    }),
  );
  assert.equal(normalizeReflections(many).length, REFLECT_MAX_ENTRIES);

  const exported = buildReflectionsExportText(normalized);
  assert.match(exported, /Sitting quietly by the window\./);
  assert.match(exported, /Check-in: Ready/);
  assert.match(exported, /Drink a glass of water\./);
});

test('grounding steps follow the 5-4-3-2-1 sensory sequence', () => {
  assert.deepEqual(
    GROUNDING_STEPS.map((s) => s.count),
    [5, 4, 3, 2, 1],
  );
});

test('drafts remain separate across guest and account changes', (t) => {
  const storage = new Map();
  globalThis.window = { localStorage: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  } };
  t.after(() => { delete globalThis.window; });
  writeSavedDraft(true, 'guest', 1);
  writeSavedDraft(true, 'personal', 2, 'alice');
  assert.equal(readSavedDraft('bob').note, '');
  assert.equal(readSavedDraft('alice').note, 'personal');
  writeSavedDraft(false, '', 0, 'alice');
  assert.equal(readSavedDraft('alice').saveEnabled, false);
  assert.equal(readSavedDraft().note, 'guest');
  window.localStorage.setItem = () => { throw new Error('quota'); };
  assert.throws(() => writeSavedReflections([createReflectionEntry({ note: 'test' })]), /storage unavailable/);
});
