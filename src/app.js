import { LANGUAGES, ENGINES } from "./data.js";
import { price, money, clock, toTXT, toSRT, toVTT, toJSON, overallScore, escapeRe } from "./lib.js";
import { simulate, transcribeReal } from "./transcribe.js";

const $ = s => document.querySelector(s);
const state = { file: null, duration: 0, engine: 1, lines: [], human: false };

// Language select
const sel = $("#lang");
for (const [group, names] of Object.entries(LANGUAGES)) {
  const og = document.createElement("optgroup"); og.label = group;
  names.forEach(n => og.append(new Option(n, n)));
  sel.append(og);
}
sel.append(new Option("Auto-detect", "auto"));

// Engine cards
function renderEngines() {
  $("#engines").innerHTML = ENGINES.map(e => `
    <div class="eng ${e.id === state.engine ? "sel" : ""}" data-id="${e.id}" tabindex="0" role="button">
      ${e.id === 1 ? '<span class="rec">Recommended</span>' : ""}<b>${e.name}</b>
      <small>${e.tag}</small><div>${Math.round(e.accuracy * 100)}% typical</div><div>${money(e.price)} / min</div>
    </div>`).join("");
}
$("#engines").addEventListener("click", e => {
  const c = e.target.closest(".eng"); if (!c) return;
  state.engine = +c.dataset.id; renderEngines(); updateSummary();
});
renderEngines();

function updateSummary() {
  const go = $("#go");
  if (!state.file) { go.disabled = true; go.textContent = "Add audio to begin"; return; }
  const mins = state.duration / 60;
  $("#sumText").textContent = `${state.file.name || "Recording"} · ${clock(state.duration)}`;
  $("#cost").textContent = money(price(state.engine, mins));
  go.disabled = false; go.textContent = "Transcribe";
}

async function setAudio(file) {
  state.file = file;
  const url = URL.createObjectURL(file);
  const p = $("#player"); p.src = url; p.hidden = false;
  await new Promise(r => { p.onloadedmetadata = r; p.onerror = r; });
  state.duration = isFinite(p.duration) ? p.duration : 12;
  sel.disabled = false; updateSummary();
}
$("#file").addEventListener("change", e => e.target.files[0] && setAudio(e.target.files[0]));

// Tabs
document.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("[data-tab]").forEach(x => x.setAttribute("aria-selected", x === b));
  $("#tab-upload").hidden = b.dataset.tab !== "upload"; $("#tab-record").hidden = b.dataset.tab !== "record";
}));

// Recording
let mr, chunks = [];
$("#rec").addEventListener("click", async () => {
  if (mr?.state === "recording") { mr.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mr = new MediaRecorder(stream); chunks = [];
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => { stream.getTracks().forEach(t => t.stop());
      $("#rec").textContent = "● Start recording"; $("#recStatus").textContent = "";
      setAudio(new File(chunks, "recording.webm", { type: mr.mimeType })); };
    mr.start(); $("#rec").textContent = "■ Stop"; $("#recStatus").textContent = "Recording…";
  } catch { $("#recStatus").textContent = "Microphone unavailable or blocked."; }
});

// Transcribe
$("#go").addEventListener("click", async () => {
  const eng = ENGINES.find(e => e.id === state.engine);
  $("#go").disabled = true;
  try {
    state.lines = $("#real").checked
      ? await transcribeReal(state.file, m => ($("#go").textContent = m))
      : simulate(state.duration, eng.accuracy);
  } catch (err) {
    $("#go").textContent = "Real transcription failed – using simulation";
    state.lines = simulate(state.duration, eng.accuracy);
  }
  state.human = false; $("#humanStatus").textContent = "";
  renderLines(); $("#result").hidden = false; $("#result").scrollIntoView({ behavior: "smooth" });
  updateSummary();
});

// Transcript view
function renderLines(q = "") {
  const re = q ? new RegExp(`(${escapeRe(q)})`, "gi") : null;
  $("#lines").innerHTML = "";
  state.lines.forEach((l, i) => {
    const li = document.createElement("li"); if (l.confidence < 0.8) li.className = "low";
    const t = document.createElement("time"); t.textContent = clock(l.start);
    t.onclick = () => { $("#player").currentTime = l.start; $("#player").play(); };
    const span = document.createElement("span"); span.contentEditable = "true";
    span.innerHTML = re ? l.text.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(re, "<mark>$1</mark>") : "";
    if (!re) span.textContent = l.text;
    span.onblur = () => { state.lines[i].text = span.textContent; };
    li.append(t, span); $("#lines").append(li);
  });
  $("#score").textContent = `Score ${Math.round(overallScore(state.lines) * 100)}%`;
}
$("#search").addEventListener("input", e => renderLines(e.target.value.trim()));

// Export
document.querySelectorAll("[data-export]").forEach(b => b.addEventListener("click", () => {
  const f = b.dataset.export;
  const body = { txt: toTXT, srt: toSRT, vtt: toVTT }[f]?.(state.lines)
    ?? toJSON(state.lines, { language: sel.value, engine: state.engine, score: overallScore(state.lines) });
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([body], { type: "text/plain" })), download: `transcript.${f}` });
  a.click(); URL.revokeObjectURL(a.href);
}));

// Human verification (simulated state machine: requested -> with a reviewer -> verified)
$("#human").addEventListener("click", () => {
  if (state.human) return; state.human = true;
  const extra = money(price(state.engine, state.duration / 60, true) - price(state.engine, state.duration / 60));
  const steps = [`Requested (+${extra})`, "With a reviewer", "Verified ✔"];
  let i = 0; $("#humanStatus").textContent = steps[0];
  const t = setInterval(() => {
    $("#humanStatus").textContent = steps[++i];
    if (i === 2) { clearInterval(t); state.lines = state.lines.map(l => ({ ...l, confidence: Math.max(l.confidence, 0.99) })); renderLines(); }
  }, 1500);
});
