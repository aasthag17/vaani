// Two backends: a deterministic simulation (default) and real on-device Whisper via transformers.js.
import { SAMPLE } from "./data.js";

export function simulate(durationSec, accuracy) {
  const n = Math.max(SAMPLE.length, Math.round(durationSec / 4));
  const step = durationSec / n;
  return Array.from({ length: n }, (_, i) => {
    // pseudo-random but stable per index, so repeat runs look the same
    const jitter = ((i * 37) % 11) / 100;
    return { start: i * step, end: (i + 1) * step, text: SAMPLE[i % SAMPLE.length],
             confidence: Math.min(0.99, Math.max(0.55, accuracy + 0.04 - jitter)) };
  });
}

let pipe;
export async function transcribeReal(file, onStatus) {
  onStatus("Loading model (first time only)…");
  const { pipeline } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3");
  pipe ??= await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny");
  onStatus("Transcribing on your device…");
  const url = URL.createObjectURL(file);
  try {
    const out = await pipe(url, { return_timestamps: true, chunk_length_s: 30 });
    return (out.chunks || [{ text: out.text, timestamp: [0, 0] }]).map(c => ({
      start: c.timestamp[0] ?? 0, end: c.timestamp[1] ?? (c.timestamp[0] ?? 0) + 4,
      text: c.text.trim(), confidence: 0.85 }));
  } finally { URL.revokeObjectURL(url); }
}
