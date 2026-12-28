import {
  MOODS,
  countRecentEntries,
  createEntry,
  loadEntries,
  removeEntry,
  saveEntries,
} from "./journal-data.mjs";

const form = document.querySelector("#entry-form");
const moodOptions = document.querySelector("#mood-options");
const noteInput = document.querySelector("#entry-note");
const formMessage = document.querySelector("#form-message");
const entryList = document.querySelector("#entry-list");
const entryCount = document.querySelector("#entry-count");
const recentCount = document.querySelector("#recent-count");
const journalCount = document.querySelector("#journal-count");
const todayLabel = document.querySelector("#today-label");
const moodById = new Map(MOODS.map((mood) => [mood.id, mood]));
let entries = [];

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.classList.toggle("error", isError);
}

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderMoodOptions() {
  moodOptions.replaceChildren();
  for (const mood of MOODS) {
    const label = document.createElement("label");
    label.className = "mood-option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "mood";
    input.value = mood.id;
    input.required = true;

    const choice = document.createElement("span");
    choice.className = "mood-choice";
    const emoji = document.createElement("span");
    emoji.className = "mood-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = mood.emoji;
    const name = document.createElement("span");
    name.className = "mood-name";
    name.textContent = mood.label;

    choice.append(emoji, name);
    label.append(input, choice);
    moodOptions.append(label);
  }
}

function formatEntryDate(value) {
  const date = new Date(value);
  const today = new Date();
  const day = localDateKey(date) === localDateKey(today)
    ? "Today"
    : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
  return `${day} · ${time}`;
}

function renderEntries() {
  entryList.replaceChildren();
  journalCount.textContent = `${entries.length} ${entries.length === 1 ? "moment" : "moments"}`;

  if (entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const spark = document.createElement("span");
    spark.setAttribute("aria-hidden", "true");
    spark.textContent = "✳";
    const title = document.createElement("strong");
    title.textContent = "Your story starts here";
    const description = document.createElement("p");
    description.textContent = "Your check-ins will find a home here. No rush.";
    empty.append(spark, title, description);
    entryList.append(empty);
    return;
  }

  for (const entry of entries) {
    const mood = moodById.get(entry.mood);
    const article = document.createElement("article");
    article.className = "entry-card";

    const icon = document.createElement("span");
    icon.className = "entry-mood";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = mood.emoji;

    const copy = document.createElement("div");
    copy.className = "entry-copy";
    const titleRow = document.createElement("div");
    titleRow.className = "entry-title-row";
    const title = document.createElement("span");
    title.className = "entry-title";
    title.textContent = mood.label;
    const time = document.createElement("time");
    time.className = "entry-time";
    time.dateTime = entry.createdAt;
    time.textContent = formatEntryDate(entry.createdAt);
    titleRow.append(title, time);

    const note = document.createElement("p");
    note.className = entry.note ? "entry-note" : "entry-note empty";
    note.textContent = entry.note || "Mood recorded without a note.";
    copy.append(titleRow, note);

    const remove = document.createElement("button");
    remove.className = "remove-entry";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${mood.label.toLowerCase()} entry from ${formatEntryDate(entry.createdAt)}`);
    remove.addEventListener("click", () => {
      const nextEntries = removeEntry(entries, entry.id);
      try {
        saveEntries(nextEntries);
        entries = nextEntries;
        render();
        showMessage("Entry removed.");
      } catch {
        showMessage("Couldn't update this device's storage. Your entry is unchanged.", true);
      }
    });

    article.append(icon, copy, remove);
    entryList.append(article);
  }
}

function render() {
  entryCount.textContent = String(entries.length);
  recentCount.textContent = String(countRecentEntries(entries));
  renderEntries();
}

todayLabel.textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date()).toUpperCase();

renderMoodOptions();
try {
  entries = loadEntries();
} catch {
  showMessage("Couldn't read saved journal data. Your saved entries have been left untouched.", true);
  form.querySelectorAll("input, textarea, button").forEach((control) => {
    control.disabled = true;
  });
}
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedMood = form.querySelector('input[name="mood"]:checked');
  if (!selectedMood) {
    showMessage("Choose the mood that feels right for you.", true);
    return;
  }

  let entry;
  try {
    entry = createEntry({ mood: selectedMood.value, note: noteInput.value });
  } catch {
    showMessage("Couldn't create that entry. Please try again.", true);
    return;
  }

  const nextEntries = [entry, ...entries];
  try {
    saveEntries(nextEntries);
    entries = nextEntries;
    form.reset();
    render();
    showMessage("Check-in saved. Thanks for taking a moment for yourself.");
  } catch {
    showMessage("Couldn't save on this device. Your check-in is still in the form.", true);
  }
});
