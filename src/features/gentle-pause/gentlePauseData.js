/**
 * Pure helpers and static content for the Gentle Pause experience.
 * Zero side effects on import so it can be unit-tested with `node --test`.
 */

const ORB_MIN_SCALE = 0.84;
const ORB_MAX_SCALE = 1.18;
const ORB_IDLE_SCALE = 0.94;

export const BREATH_PATTERNS = [
  {
    id: 'box',
    label: 'Box',
    ratio: '4-4-4-4',
    summary: 'Steady focus and balance',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Breathe in gently through your nose', durationMs: 4000, direction: 'in' },
      { key: 'hold-in', label: 'Hold', cue: 'Rest softly with the breath inside', durationMs: 4000, direction: 'hold-high' },
      { key: 'exhale', label: 'Exhale', cue: 'Let it out slowly, shoulders down', durationMs: 4000, direction: 'out' },
      { key: 'hold-out', label: 'Hold', cue: 'Pause before the next breath', durationMs: 4000, direction: 'hold-low' },
    ],
  },
  {
    id: 'unwind',
    label: 'Unwind',
    ratio: '4-7-8',
    summary: 'Longer exhale to settle down',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Breathe in quietly through your nose', durationMs: 4000, direction: 'in' },
      { key: 'hold-in', label: 'Hold', cue: 'Keep your jaw and shoulders soft', durationMs: 7000, direction: 'hold-high' },
      { key: 'exhale', label: 'Exhale', cue: 'Exhale slowly and completely', durationMs: 8000, direction: 'out' },
    ],
  },
  {
    id: 'coherent',
    label: 'Smooth',
    ratio: '5-5',
    summary: 'Easy continuous rhythm',
    phases: [
      { key: 'inhale', label: 'Inhale', cue: 'Slow, even breath in', durationMs: 5000, direction: 'in' },
      { key: 'exhale', label: 'Exhale', cue: 'Soft, even breath out', durationMs: 5000, direction: 'out' },
    ],
  },
];

// Keep backward-compatible named exports for the default Box pattern.
export const BREATH_PHASES = BREATH_PATTERNS[0].phases;
export const BREATH_CYCLE_MS = BREATH_PHASES.reduce((sum, phase) => sum + phase.durationMs, 0);

/**
 * Look up a breathing pattern by id, defaulting to Box (4-4-4-4).
 * @param {string} patternId
 */
export function getBreathPattern(patternId) {
  return BREATH_PATTERNS.find((item) => item.id === patternId) || BREATH_PATTERNS[0];
}

/**
 * Smooth cosine ease-in-out scale so pausing mid-phase freezes the orb in place
 * rather than snapping toward the end of the phase.
 * @param {{ direction?: string }} phase
 * @param {number} progress 0..1
 * @param {boolean} hasStarted
 */
export function computeOrbScale(phase, progress, hasStarted = true) {
  if (!hasStarted || !phase) return ORB_IDLE_SCALE;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const eased = 0.5 - Math.cos(Math.PI * clamped) / 2;

  if (phase.direction === 'in') {
    return ORB_MIN_SCALE + (ORB_MAX_SCALE - ORB_MIN_SCALE) * eased;
  }
  if (phase.direction === 'out') {
    return ORB_MAX_SCALE - (ORB_MAX_SCALE - ORB_MIN_SCALE) * eased;
  }
  if (phase.direction === 'hold-high') {
    return ORB_MAX_SCALE;
  }
  return ORB_MIN_SCALE;
}

/**
 * Given elapsed breathing milliseconds and pattern id, return the active phase,
 * progress within that phase (0..1), remaining seconds, completed cycles, and
 * continuous orb scale.
 * @param {number} elapsedMs
 * @param {string} [patternId]
 */
export function getBreathState(elapsedMs, patternId = 'box') {
  const pattern = getBreathPattern(patternId);
  const phases = pattern.phases;
  const cycleMs = phases.reduce((sum, item) => sum + item.durationMs, 0);
  const safeElapsed = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const completedCycles = Math.floor(safeElapsed / cycleMs);
  let offset = safeElapsed % cycleMs;

  for (let i = 0; i < phases.length; i += 1) {
    const phase = phases[i];
    if (offset < phase.durationMs) {
      const progress = offset / phase.durationMs;
      const secondsLeft = Math.max(1, Math.ceil((phase.durationMs - offset) / 1000));
      return {
        pattern,
        phaseIndex: i,
        phase,
        progress,
        secondsLeft,
        completedCycles,
        cycleProgress: (offset + phases.slice(0, i).reduce((sum, p) => sum + p.durationMs, 0)) / cycleMs,
        orbScale: computeOrbScale(phase, progress, true),
      };
    }
    offset -= phase.durationMs;
  }

  return {
    pattern,
    phaseIndex: 0,
    phase: phases[0],
    progress: 0,
    secondsLeft: Math.round(phases[0].durationMs / 1000),
    completedCycles,
    cycleProgress: 0,
    orbScale: computeOrbScale(phases[0], 0, true),
  };
}

export const TIMER_PRESETS = [
  { id: '3m', label: '3m', name: 'Short reset', durationMs: 3 * 60 * 1000 },
  { id: '5m', label: '5m', name: 'Gentle break', durationMs: 5 * 60 * 1000 },
  { id: '10m', label: '10m', name: 'Study pause', durationMs: 10 * 60 * 1000 },
];

/**
 * Compute remaining milliseconds from an absolute deadline timestamp.
 * Clamped at 0 so backgrounded tabs never drift negative.
 * @param {number | null} endTimeMs
 * @param {number} nowMs
 */
export function computeRemainingMs(endTimeMs, nowMs) {
  if (typeof endTimeMs !== 'number' || !Number.isFinite(endTimeMs)) return 0;
  return Math.max(0, endTimeMs - nowMs);
}

/**
 * Format milliseconds as `MM:SS` rounded up to the nearest second so `00:01`
 * stays visible until the timer actually reaches `0`.
 * @param {number} ms
 */
export function formatRemaining(ms) {
  const safeMs = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const totalSeconds = Math.ceil(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const REFLECTION_PROMPTS = [
  'What is one small thing taking up space in your mind right now?',
  'If a close friend felt this way, what gentle thing would you tell them?',
  'What does your body need in the next ten minutes — water, rest, or movement?',
  'What is one thing that can wait until later today?',
  'Name one quiet comfort or small moment that helped you breathe easier today.',
];

/**
 * Return the next prompt index, guaranteed different from `currentIndex`
 * when more than one prompt exists.
 * @param {number} currentIndex
 * @param {number} [total]
 * @param {number} [randomValue]
 */
export function pickNextPromptIndex(
  currentIndex,
  total = REFLECTION_PROMPTS.length,
  randomValue = Math.random(),
) {
  if (total <= 1) return 0;
  const clamped = Math.min(0.999999, Math.max(0, randomValue));
  const candidate = Math.floor(clamped * (total - 1));
  return candidate >= currentIndex ? candidate + 1 : candidate;
}

export const REFLECT_STORAGE_KEY = 'romsay:gentle-pause:note';
export const REFLECT_DRAFT_PROMPT_KEY = 'romsay:gentle-pause:draft-prompt';
export const REFLECT_SAVE_PREF_KEY = 'romsay:gentle-pause:save-enabled';
export const REFLECT_HISTORY_KEY = 'romsay:gentle-pause:reflections';
export const PAUSE_COUNT_KEY = 'romsay:gentle-pause:daily-count';
export const REFLECT_MAX_LENGTH = 500;
export const REFLECT_MAX_ENTRIES = 50;

/**
 * Build a clean reflection entry object for local history.
 * @param {{ note: string, promptIndex: number, mood?: string | null, nowMs?: number, id?: string }} params
 */
export function createReflectionEntry({ note, promptIndex, mood = null, nowMs = Date.now(), id }) {
  const safeIndex =
    Number.isInteger(promptIndex) && promptIndex >= 0 && promptIndex < REFLECTION_PROMPTS.length
      ? promptIndex
      : 0;
  const trimmed = String(note ?? '').trim().slice(0, REFLECT_MAX_LENGTH);
  return {
    id: id || `gp-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    promptIndex: safeIndex,
    promptText: REFLECTION_PROMPTS[safeIndex],
    note: trimmed,
    mood: typeof mood === 'string' && mood ? mood : null,
    savedAt: new Date(nowMs).toISOString(),
  };
}

/**
 * Validate and normalize parsed reflections from `localStorage`, newest first.
 * @param {unknown} raw
 */
export function normalizeReflections(raw) {
  if (!Array.isArray(raw)) return [];
  const valid = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const note = typeof item.note === 'string' ? item.note.trim().slice(0, REFLECT_MAX_LENGTH) : '';
    if (!note) continue;
    const promptIndex =
      Number.isInteger(item.promptIndex) &&
      item.promptIndex >= 0 &&
      item.promptIndex < REFLECTION_PROMPTS.length
        ? item.promptIndex
        : 0;
    const promptText =
      typeof item.promptText === 'string' && item.promptText.trim()
        ? item.promptText.trim()
        : REFLECTION_PROMPTS[promptIndex];
    const savedAt =
      typeof item.savedAt === 'string' && Number.isFinite(Date.parse(item.savedAt))
        ? item.savedAt
        : new Date().toISOString();
    const id = typeof item.id === 'string' && item.id ? item.id : `gp-${Date.parse(savedAt)}-${valid.length}`;
    const mood = typeof item.mood === 'string' && item.mood ? item.mood : null;
    valid.push({ id, promptIndex, promptText, note, mood, savedAt });
  }
  return valid
    .sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt))
    .slice(0, REFLECT_MAX_ENTRIES);
}

/**
 * Format an ISO timestamp into a friendly label like `Today, 5:42 PM`.
 * @param {string} isoString
 * @param {number} [nowMs]
 */
export function formatSavedTimestamp(isoString, nowMs = Date.now()) {
  const parsed = Date.parse(isoString);
  if (!Number.isFinite(parsed)) return '';
  const date = new Date(parsed);
  const now = new Date(nowMs);
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (isSameDay) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;
  const day = date.toLocaleDateString([], { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  return `${day} · ${time}`;
}

/**
 * Build a plain-text export of saved reflections for personal backup.
 * @param {Array<{ promptText: string, note: string, mood?: string | null, savedAt: string }>} entries
 */
export function buildReflectionsExportText(entries) {
  const header = 'Romsay — Saved Gentle Pause Reflections\n';
  if (!entries.length) return `${header}\nNo saved reflections yet.\n`;

  const blocks = entries.map((entry) => {
    const moodLabel = CHECK_IN_OPTIONS.find((item) => item.id === entry.mood)?.label;
    const meta = [formatSavedTimestamp(entry.savedAt), moodLabel ? `Check-in: ${moodLabel}` : '']
      .filter(Boolean)
      .join(' | ');
    return `${meta}\nPrompt: ${entry.promptText}\n${entry.note}`;
  });
  return `${header}\n${blocks.join('\n\n---\n\n')}\n`;
}

export function readSavedDraft(owner = '') {
  try {
    const enabled = window.localStorage.getItem(REFLECT_SAVE_PREF_KEY + owner) === 'true';
    if (!enabled) return { saveEnabled: false, note: '', promptIndex: 0 };
    const note = (window.localStorage.getItem(REFLECT_STORAGE_KEY + owner) || '').slice(0, REFLECT_MAX_LENGTH);
    const rawIndex = Number(window.localStorage.getItem(REFLECT_DRAFT_PROMPT_KEY + owner));
    const promptIndex =
      Number.isInteger(rawIndex) && rawIndex >= 0 && rawIndex < REFLECTION_PROMPTS.length
        ? rawIndex
        : 0;
    return { saveEnabled: true, note, promptIndex };
  } catch {
    return { saveEnabled: false, note: '', promptIndex: 0 };
  }
}

export function writeSavedDraft(saveEnabled, note, promptIndex = 0, owner = '') {
  try {
    if (saveEnabled) {
      window.localStorage.setItem(REFLECT_SAVE_PREF_KEY + owner, 'true');
      window.localStorage.setItem(REFLECT_STORAGE_KEY + owner, note.slice(0, REFLECT_MAX_LENGTH));
      window.localStorage.setItem(REFLECT_DRAFT_PROMPT_KEY + owner, String(promptIndex));
    } else {
      window.localStorage.removeItem(REFLECT_SAVE_PREF_KEY + owner);
      window.localStorage.removeItem(REFLECT_STORAGE_KEY + owner);
      window.localStorage.removeItem(REFLECT_DRAFT_PROMPT_KEY + owner);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors cleanly.
  }
}

export function readSavedReflections() {
  try {
    const raw = window.localStorage.getItem(REFLECT_HISTORY_KEY);
    if (!raw) return [];
    return normalizeReflections(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeSavedReflections(entries) {
  try {
    const normalized = normalizeReflections(entries);
    if (normalized.length === 0) {
      window.localStorage.removeItem(REFLECT_HISTORY_KEY);
    } else {
      window.localStorage.setItem(REFLECT_HISTORY_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch {
    throw new Error("Browser storage unavailable");
  }
}

/**
 * Increment a gentle, non-judgmental daily pause count stored locally.
 * No streak tracking or guilt if a day is skipped.
 */
export function recordDailyPause(nowMs = Date.now()) {
  try {
    const today = new Date(nowMs).toISOString().slice(0, 10);
    const parsed = JSON.parse(window.localStorage.getItem(PAUSE_COUNT_KEY) || 'null');
    const nextCount = parsed && parsed.date === today ? Number(parsed.count || 0) + 1 : 1;
    window.localStorage.setItem(PAUSE_COUNT_KEY, JSON.stringify({ date: today, count: nextCount }));
    return nextCount;
  } catch {
    return null;
  }
}

export const GROUNDING_STEPS = [
  { id: 'see', count: 5, label: 'See', prompt: 'Spot colors, shapes, or objects around you.' },
  { id: 'feel', count: 4, label: 'Feel', prompt: 'Notice things touching your skin — chair, clothes, floor, air.' },
  { id: 'hear', count: 3, label: 'Hear', prompt: 'Listen for gentle sounds near or far.' },
  { id: 'smell', count: 2, label: 'Smell', prompt: 'Notice subtle scents in the room or outside.' },
  { id: 'taste', count: 1, label: 'Taste', prompt: 'Take a slow sip of water or notice a lingering taste.' },
];

export const CHECK_IN_OPTIONS = [
  {
    id: 'heavy',
    label: 'Still heavy',
    message: 'That is okay — you paused and showed up for yourself. You do not have to carry it alone.',
    showSupportLinks: true,
  },
  {
    id: 'clearer',
    label: 'A little clearer',
    message: 'Even a small shift counts. Carry that extra room softly into the rest of your day.',
    showSupportLinks: false,
  },
  {
    id: 'ready',
    label: 'Ready',
    message: 'Glad you feel steadier. Take one slow step at a time from here.',
    showSupportLinks: false,
  },
];
