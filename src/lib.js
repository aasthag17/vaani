// Pure helpers: pricing, formatting and export. No DOM access, so they are easy to test.
import { ENGINES, HUMAN_CHECK_PER_MIN } from "./data.js";

export const price = (engineId, minutes, human = false) => {
  const e = ENGINES.find(x => x.id === engineId);
  return Math.round((e.price + (human ? HUMAN_CHECK_PER_MIN : 0)) * minutes * 100) / 100;
};
export const money = n => "$" + n.toFixed(2);

const pad = (n, w = 2) => String(Math.floor(n)).padStart(w, "0");
export const clock = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
export const stamp = (s, sep) => `${pad(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}${sep}${pad((s % 1) * 1000, 3)}`;

/** lines: [{start, end, text, confidence}] */
export function toTXT(lines) { return lines.map(l => l.text).join("\n"); }
export function toSRT(lines) {
  return lines.map((l, i) => `${i + 1}\n${stamp(l.start, ",")} --> ${stamp(l.end, ",")}\n${l.text}\n`).join("\n");
}
export function toVTT(lines) {
  return "WEBVTT\n\n" + lines.map(l => `${stamp(l.start, ".")} --> ${stamp(l.end, ".")}\n${l.text}\n`).join("\n");
}
export const toJSON = (lines, meta = {}) => JSON.stringify({ ...meta, segments: lines }, null, 2);

/** Overall score = duration-weighted mean of line confidence. */
export function overallScore(lines) {
  const total = lines.reduce((a, l) => a + (l.end - l.start), 0) || 1;
  return lines.reduce((a, l) => a + l.confidence * (l.end - l.start), 0) / total;
}
export const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
