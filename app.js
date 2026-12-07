/**
 * Live microphone transcription, minimal.
 *
 * One button. One model (tiny streaming, ~49 MB, cached after the first run).
 * Text appears as you speak; a line commits when you pause.
 *
 * Once the model is loaded it stays in memory, so Stop/Start is instant.
 */
import { MicTranscriber, ModelArch } from '@moonshine-ai/moonshine-wasm';

const startBtn = document.getElementById('start');
const statusEl = document.getElementById('status');
const linesEl = document.getElementById('lines');
const liveEl = document.getElementById('live');
const wordsEl = document.getElementById('words');

const IDLE = 'Press Start, allow the microphone, then speak.';

let mic = null;        // kept after load: stopping does not unload the model
let listening = false;
let lastLive = '';

const mb = (bytes) => (bytes / 1048576).toFixed(1);

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle('error', isError);
}

function onProgress(fraction, _file, progress) {
  const pct = Math.round(fraction * 100);
  setStatus(
    progress?.total
      ? `Loading model… ${pct}%  (${mb(progress.loaded)} of ${mb(progress.total)} MB)`
      : `Loading model… ${mb(progress?.loaded ?? 0)} MB`,
  );
}

function onText(text) {
  if (!listening || !text || text === lastLive) return;
  lastLive = text;
  liveEl.hidden = false;
  liveEl.textContent = text;
  wordsEl.scrollTop = wordsEl.scrollHeight;
}

function onLine(line) {
  const text = line.text?.trim();
  liveEl.hidden = true;
  liveEl.textContent = '';
  lastLive = '';
  if (!text) return;

  const p = document.createElement('p');
  p.textContent = text; // never innerHTML: transcript is untrusted input
  linesEl.append(p);
  wordsEl.scrollTop = wordsEl.scrollHeight;
}

function onError(err) {
  console.error(err);
  setStatus(err?.message ?? String(err), true);
}

async function start() {
  startBtn.disabled = true;
  try {
    if (!mic) {
      setStatus('Loading model…');
      mic = new MicTranscriber()
        .language('en')
        .modelArch(ModelArch.TinyStreaming)
        .onProgress(onProgress)
        .onText(onText)
        .onLine(onLine)
        .onError(onError);
      await mic.load(); // downloads once, then comes from browser cache
    }
    await mic.start();
    listening = true;
    startBtn.textContent = 'Stop';
    startBtn.classList.add('listening');
    setStatus('Listening…');
  } catch (err) {
    onError(err);
    startBtn.textContent = 'Start';
    startBtn.classList.remove('listening');
  } finally {
    startBtn.disabled = false;
  }
}

async function stop() {
  listening = false;
  startBtn.disabled = true;
  startBtn.textContent = 'Start';
  startBtn.classList.remove('listening');
  liveEl.hidden = true;
  try {
    await mic?.stop();
  } catch (err) {
    onError(err);
  } finally {
    startBtn.disabled = false;
  }
  setStatus(IDLE);
}

// Without cross-origin isolation the multithreaded WASM build cannot start, and
// the failure otherwise surfaces as an opaque error deep inside the loader.
if (!window.crossOriginIsolated) {
  startBtn.disabled = true;
  setStatus(
    'This host is not sending the isolation headers the WASM threads need. ' +
    'Locally: run.bat. Online: Cloudflare Pages or Netlify (see _headers).',
    true,
  );
}

startBtn.addEventListener('click', () => (listening ? stop() : start()));
window.__appReady = true; // tells the inline fallback in index.html we are alive

window.addEventListener('beforeunload', () => {
  try { mic?.close(); } catch { /* tab is going away */ }
});
