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

// The context made at that tap can fail too (WebKit bugs 263627, 276016), and until 2026-12-31 nothing noticed:
// it stayed silent until the page was reloaded. how: what each context does in turn, the last one for good.
//   ok, frozen (says "running", its clock stands still), kick (the same, until suspend() and resume()),
//   never (resume() never answers), refuses (resume() is rejected), interrupted, late (refuses three times)
async function phone(how, run) {
  const { speech, contexts, fire, restore } = loadWithFakes();
  const { now } = Date;
  const wait = global.setTimeout;
  let ahead = 0;
  // Time runs 20 times as fast, for the page's clock and its timers alike.
  Date.now = () => now() * 20 + ahead;
  global.setTimeout = (fn, ms, ...more) => wait(fn, (ms || 0) / 20, ...more);
  const played = [];
  const Base = global.window.AudioContext;
  global.window.AudioContext = class extends Base {
    constructor() { super(); this.how = how[Math.min(contexts.length - 1, how.length - 1)]; this.since = 0; this.asked = 0; }
    get currentTime() { return this.since ? (Date.now() - this.since) / 1000 : 0; }
    resume() {
      this.asked += 1;
      if (this.how === "never") return new Promise(() => {});
      if (this.how === "refuses" || (this.how === "late" && this.asked < 4)) return Promise.reject(new Error("no"));
      if (this.how === "interrupted") { this.state = "interrupted"; return Promise.reject(new Error("no")); }
      if (this.how === "kick" && this.kicked) this.how = "ok";
      this.state = "running";
      if (["ok", "late"].includes(this.how) && !this.since) this.since = Date.now();
      return Promise.resolve();
    }
    suspend() { this.state = "suspended"; this.kicked = true; return Promise.resolve(); }
    decodeAudioData(bytes) { return Promise.resolve({ duration: 0.01, sampleRate: 100, getChannelData: () => new Float32Array(1), name: bytes }); }
    createBufferSource() {
      const ctx = this;
      const source = { connect() {}, disconnect() {}, stop() {}, start() {
        if (!source.buffer.name || !ctx.since) return;
        played.push(source.buffer.name);
        wait(() => source.onended && source.onended(), 1);
      } };
      return source;
    }
  };
  global.fetch = (url) => Promise.resolve(url === "m.json" ? { ok: true, json: async () => ({ byText: { "你好。": "hello.mp3" } }) } : { ok: true, arrayBuffer: async () => url });
  const me = {
    speech, contexts, played, fire,
    later: (ms) => { ahead += ms; },
    away() {
      global.document.visibilityState = "hidden"; fire("doc:visibilitychange"); ahead += 5000;
      global.document.visibilityState = "visible"; fire("doc:visibilitychange");
    },
    tap() { fire("doc:touchend"); fire("doc:click"); speech.unlock(); return speech.speak("你好。"); },
  };
  try {
    await speech.loadManifest("m.json");
    await me.tap();
    assert.deepEqual(played, ["hello.mp3"], "sounds before he leaves");
    await run(me);
  } finally {
    Date.now = now; global.setTimeout = wait;
    restore();
  }
}

for (const bad of ["frozen", "never", "refuses", "interrupted"]) {
  test(`${bad}: when the first tap after coming back fails, a later tap brings the sound back`, () => phone(["ok", bad, bad, "ok"], async (me) => {
    me.away();
    for (let i = 0; i < 6 && me.played.length < 2; i += 1) { await me.tap(); me.later(1000); }
    assert.equal(me.played.length, 2);
    assert.equal(me.speech.audioContext().how, "ok");
    assert.ok(me.contexts.slice(0, -1).every((ctx) => ctx.closed), "the failed ones are closed");
  }));
}

test("late: resume() refused at first is asked again, and the same line is heard", () => phone(["ok", "late"], async (me) => {
  me.away();
  await me.tap();
  assert.equal(me.played.length, 2);
  assert.equal(me.contexts.length, 2);
}));

test("kick: a clock that stands still is started again before the next line, without a tap", () => phone(["ok", "kick"], async (me) => {
  me.away();
  await me.tap();
  me.later(1500);
  await me.speech.speak("你好。");
  assert.equal(me.played.length, 2);
  assert.equal(me.contexts.length, 2);
}));

test("a context that plays is kept, however fast or slowly a child taps", () => phone(["ok"], async (me) => {
  me.away();
  for (const ms of [0, 100, 300, 3000, 60000]) { me.later(ms); await me.tap(); }
  assert.equal(me.contexts.length, 2);
  assert.equal(me.played.length, 6);
}));
