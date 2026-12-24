const test = require("node:test");
const assert = require("node:assert/strict");

// A page that went to the background (another app, the lock screen) on iPhone: the next tap
// must start a new audio context, because iOS leaves the old one interrupted or silent.
function loadWithFakes() {
  const listeners = {};
  const on = (target) => (type, fn) => { (listeners[`${target}:${type}`] = listeners[`${target}:${type}`] || []).push(fn); };
  const contexts = [];
  class FakeContext {
    constructor() { this.state = "suspended"; this.sampleRate = 24000; this.started = 0; this.closed = false; contexts.push(this); }
    resume() { if (this.state !== "closed") this.state = "running"; return Promise.resolve(); }
    close() { this.state = "closed"; this.closed = true; return Promise.resolve(); }
    createBuffer() { return {}; }
    createBufferSource() { const ctx = this; return { connect() {}, start() { ctx.started += 1; } }; }
    get destination() { return {}; }
  }
  const saved = { window: global.window, document: global.document, navigator: global.navigator, fetch: global.fetch };
  global.document = { visibilityState: "visible", addEventListener: on("doc") };
  global.window = { AudioContext: FakeContext, addEventListener: on("win") };
  Object.defineProperty(global, "navigator", { value: { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }, configurable: true, writable: true });
  global.fetch = () => Promise.reject(new Error("offline"));
  delete require.cache[require.resolve("../js/speech.js")];
  const speech = require("../js/speech.js");
  const fire = (key, event) => (listeners[key] || []).forEach((fn) => fn(event || {}));
  const restore = () => {
    global.window = saved.window; global.document = saved.document; global.fetch = saved.fetch;
    Object.defineProperty(global, "navigator", { value: saved.navigator, configurable: true, writable: true });
    delete require.cache[require.resolve("../js/speech.js")];
  };
  return { speech, contexts, fire, restore };
}

test("a tap after the page was hidden replaces the audio context", async () => {
  const { speech, contexts, fire, restore } = loadWithFakes();
  try {
    speech.unlock();
    const first = speech.audioContext();
    await Promise.resolve();
    assert.equal(first.state, "running");
    global.document.visibilityState = "hidden";
    fire("doc:visibilitychange");
    global.document.visibilityState = "visible";
    fire("doc:visibilitychange");
    // iOS may still call it running; the tap replaces it anyway.
    fire("doc:click");
    const second = speech.audioContext();
    assert.notEqual(second, first);
    assert.equal(first.closed, true);
    assert.ok(second.started >= 1, "a silent sample starts the new context inside the tap");
    assert.equal(contexts.length, 2);
    // A later tap with nothing new keeps the context.
    await Promise.resolve();
    fire("doc:click");
    assert.equal(speech.audioContext(), second);
  } finally {
    restore();
  }
});

test("an interrupted context is replaced on the next tap even without hiding the page", () => {
  const { speech, fire, restore } = loadWithFakes();
  try {
    speech.unlock();
    const first = speech.audioContext();
    first.state = "interrupted";
    fire("doc:touchend");
    assert.notEqual(speech.audioContext(), first);
  } finally {
    restore();
  }
});

test("coming back from the back/forward cache counts as hidden", () => {
  const { speech, fire, restore } = loadWithFakes();
  try {
    speech.unlock();
    const first = speech.audioContext();
    fire("win:pageshow", { persisted: true });
    fire("doc:click");
    assert.notEqual(speech.audioContext(), first);
  } finally {
    restore();
  }
});

// 小小探險家 lights each card up while its name is said (TY, 2026-12-25), so on an iPhone the page must
// hear when each recording really starts, and nothing more once the child has tapped.
test("each line of a sequence is told of when its recording starts, and none after a cancel", async () => {
  const { speech, restore } = loadWithFakes();
  try {
    const log = [];
    const sources = [];
    const Base = global.window.AudioContext;
    global.window.AudioContext = class extends Base {
      decodeAudioData(bytes) { return Promise.resolve({ duration: 0.01, sampleRate: 100, getChannelData: () => new Float32Array(1), name: bytes }); }
      createBufferSource() { const s = { connect() {}, disconnect() {}, start() { log.push(`start ${s.buffer.name}`); }, stop() {} }; sources.push(s); return s; }
    };
    const byText = { "誰會浮起來？": "q.mp3", "一，": "1.mp3", "西瓜。": "a.mp3" };
    global.fetch = (url) => Promise.resolve(url === "m.json" ? { ok: true, json: async () => ({ byText }) } : { ok: true, arrayBuffer: async () => url });
    await speech.loadManifest("m.json");
    speech.audioContext();
    const tick = () => new Promise((resolve) => { setTimeout(resolve, 5); });
    speech.speakSeq(Object.keys(byText), (part) => log.push(part));
    await tick();
    assert.deepEqual(log, ["start q.mp3", 0]);
    sources[0].onended();
    await tick();
    assert.deepEqual(log.slice(2), ["start 1.mp3", 1]);
    speech.cancel();
    sources[1].onended();
    await tick();
    assert.equal(log.length, 4);
  } finally {
    restore();
  }
});
