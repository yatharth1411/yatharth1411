import assert from "node:assert/strict";
import test from "node:test";
import {
  STORAGE_KEY,
  countRecentEntries,
  createEntry,
  loadEntries,
  removeEntry,
  saveEntries,
} from "../journal-data.mjs";

function createStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test("createEntry trims an optional note and normalizes its timestamp", () => {
  const entry = createEntry({
    id: "entry-1",
    mood: "happy",
    note: "  A good walk  ",
    createdAt: "2026-03-08T10:00:00-05:00",
  });

  assert.deepEqual(entry, {
    id: "entry-1",
    mood: "happy",
    note: "A good walk",
    createdAt: "2026-03-08T15:00:00.000Z",
  });
});

test("createEntry rejects moods outside the manual mood choices", () => {
  assert.throws(() => createEntry({ id: "entry-1", mood: "inferred", createdAt: new Date().toISOString() }), {
    name: "TypeError",
  });
});

test("entries persist and load newest first", () => {
  const storage = createStorage();
  const older = createEntry({ id: "older", mood: "calm", createdAt: "2026-03-01T10:00:00.000Z" });
  const newer = createEntry({ id: "newer", mood: "scared", createdAt: "2026-03-02T10:00:00.000Z" });

  saveEntries([older, newer], storage);

  assert.equal(storage.getItem(STORAGE_KEY) !== null, true);
  assert.deepEqual(loadEntries(storage), [newer, older]);
});

test("malformed saved data fails instead of silently replacing it", () => {
  const storage = createStorage();
  storage.setItem(STORAGE_KEY, "{not-json");

  assert.throws(() => loadEntries(storage), SyntaxError);
  assert.equal(storage.getItem(STORAGE_KEY), "{not-json");
});

test("removeEntry leaves other entries intact", () => {
  const first = createEntry({ id: "first", mood: "sad", createdAt: "2026-03-01T10:00:00.000Z" });
  const second = createEntry({ id: "second", mood: "happy", createdAt: "2026-03-02T10:00:00.000Z" });

  assert.deepEqual(removeEntry([first, second], "first"), [second]);
});

test("countRecentEntries counts only entries within the trailing window", () => {
  const now = new Date("2026-03-08T12:00:00.000Z");
  const entries = [
    createEntry({ id: "recent", mood: "okay", createdAt: "2026-03-03T12:00:00.000Z" }),
    createEntry({ id: "old", mood: "sad", createdAt: "2026-03-01T11:59:59.999Z" }),
    createEntry({ id: "future", mood: "happy", createdAt: "2026-03-09T12:00:00.000Z" }),
  ];

  assert.equal(countRecentEntries(entries, now), 1);
});
