export const STORAGE_KEY = "daylight-mood-journal";

export const MOODS = [
  { id: "happy", label: "Happy", emoji: "☀️" },
  { id: "calm", label: "Calm", emoji: "🌿" },
  { id: "okay", label: "Okay", emoji: "🌤️" },
  { id: "excited", label: "Excited", emoji: "✨" },
  { id: "anxious", label: "Anxious", emoji: "🌧️" },
  { id: "sad", label: "Sad", emoji: "🌧️" },
  { id: "scared", label: "Scared", emoji: "🌙" },
  { id: "angry", label: "Angry", emoji: "🔥" },
];

const moodIds = new Set(MOODS.map(({ id }) => id));

export function createEntry({ mood, note = "", id = globalThis.crypto.randomUUID(), createdAt = new Date().toISOString() }) {
  if (!moodIds.has(mood)) {
    throw new TypeError("Choose a mood from the journal's mood list.");
  }
  if (typeof note !== "string") {
    throw new TypeError("The note must be text.");
  }
  if (typeof id !== "string" || id.length === 0) {
    throw new TypeError("The entry needs a valid identifier.");
  }
  if (typeof createdAt !== "string" || Number.isNaN(Date.parse(createdAt))) {
    throw new TypeError("The entry needs a valid date.");
  }

  return {
    id,
    mood,
    note: note.trim(),
    createdAt: new Date(createdAt).toISOString(),
  };
}

export function loadEntries(storage = globalThis.localStorage) {
  const serialized = storage.getItem(STORAGE_KEY);
  if (serialized === null) return [];

  const entries = JSON.parse(serialized);
  if (!Array.isArray(entries)) {
    throw new TypeError("Saved journal data must be a list of entries.");
  }

  return entries.map((entry) => createEntry(entry)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveEntries(entries, storage = globalThis.localStorage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function removeEntry(entries, id) {
  return entries.filter((entry) => entry.id !== id);
}

export function countRecentEntries(entries, now = new Date(), days = 7) {
  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return entries.filter((entry) => {
    const timestamp = Date.parse(entry.createdAt);
    return timestamp >= cutoff && timestamp <= now.getTime();
  }).length;
}
