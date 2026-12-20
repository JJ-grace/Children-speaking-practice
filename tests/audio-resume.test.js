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
