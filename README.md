# Daylight — Mood journal

A calm, personal mood journal. Choose how you're feeling, add an optional note, and keep your check-ins together in one place.

## Run locally

The app uses browser modules and local storage, so serve the repository over HTTP:

```sh
python3 -m http.server 4173
```

Then open [http://localhost:4173](http://localhost:4173).

## Privacy

Mood check-ins are stored in this browser on this device. The app does not infer moods or use camera, face, or biometric processing. Clearing this browser's site data will remove saved entries.

## Tests

Run the built-in Node.js tests with:

```sh
node --test
```
