# Vaani – Transcribe audio in any language

A browser-only showcase of a multilingual audio transcription product.
Live site: https://vaani-showcase.vercel.app

## Features
- Upload (MP3, WAV, M4A, MP4, OGG, FLAC) or record audio in the browser
- 45+ languages and dialects, grouped by region, plus auto-detect
- Three quality engines with per-minute pricing shown before you start
- Time-stamped, editable transcript with a confidence score; low-confidence lines are flagged
- Search, click-a-timestamp-to-play, and export to TXT, SRT, VTT and JSON
- Simulated human-verification flow (requested → with a reviewer → verified)
- Optional real on-device transcription with an open-source Whisper model (transformers.js, downloaded once from Hugging Face)

Transcripts are simulated by default. Prices and accuracy figures are illustrative.

## Run it
```bash
npm start        # serves the folder (any static server works)
npm test         # unit tests for pricing, formatting and export
```
No build step and no dependencies. Audio never leaves the browser.

## Layout
| Path | Purpose |
|---|---|
| `index.html` | Page markup |
| `src/app.js` | UI wiring: upload, record, transcript, export |
| `src/lib.js` | Pure helpers: pricing, SRT/VTT/TXT/JSON, scoring |
| `src/transcribe.js` | Simulated and on-device (Whisper) backends |
| `src/data.js` | Languages, engines, sample text |
| `tests.mjs` | Tests |
| `docs/` | Resume PDF |
