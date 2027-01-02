const MOOD_KEY = 'romsay.moods';
const JOURNAL_KEY = 'romsay.journal';

function read(key) {
  try {
    const items = JSON.parse(localStorage.getItem(key));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

// Returns false if the browser refuses to save
function write(key, items) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

// Newest entry goes first
function add(key, fields) {
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    ...fields,
    createdAt: new Date().toISOString(),
  };
  return write(key, [entry, ...read(key)]) ? entry : null;
}

export const getMoods = () => read(MOOD_KEY);
export const getEntries = () => read(JOURNAL_KEY);

export function saveMood(mood) {
  if (!Number.isInteger(mood) || mood < 1 || mood > 5) return null;
  return add(MOOD_KEY, { mood });
}

export function saveEntry(content) {
  const text = content.trim();
  return text ? add(JOURNAL_KEY, { content: text }) : null;
}

export function deleteEntry(id) {
  return write(JOURNAL_KEY, getEntries().filter((e) => e.id !== id));
}

export function deleteAll() {
  localStorage.removeItem(MOOD_KEY);
  localStorage.removeItem(JOURNAL_KEY);
}

// Oldest day first; uses the latest mood of each day
export function lastSevenDays() {
  const moods = getMoods();
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const found = moods.find(
      (m) => new Date(m.createdAt).toDateString() === date.toDateString(),
    );
    return { date, mood: found ? found.mood : null };
  });
}