const test = require("node:test");
const assert = require("node:assert/strict");
const { autoListenOk, autoListenMiss, micLooksStuck } = require("../js/flow.js");

const ready = {
  blocked: false,
  supported: true,
  route: "session",
  phase: "prompt",
  sameItem: true,
  restAsk: false,
  visible: true,
  kind: "articulation",
};

test("listening starts by itself after the prompt on speaking items", () => {
  assert.equal(autoListenOk(ready), true);
  assert.equal(autoListenOk({ ...ready, kind: "expression" }), true);
  assert.equal(autoListenOk({ ...ready, kind: "comprehension" }), true, "找出來 is answered by saying it");
});

test("listening does not start by itself when it should not", () => {
  assert.equal(autoListenOk({ ...ready, blocked: true }), false, "browser wanted a tap");
  assert.equal(autoListenOk({ ...ready, supported: false }), false, "no speech recognition");
  assert.equal(autoListenOk({ ...ready, phase: "feedback" }), false);
  assert.equal(autoListenOk({ ...ready, phase: "listening" }), false, "child already pressed 我來說");
  assert.equal(autoListenOk({ ...ready, sameItem: false }), false, "moved to another item");
  assert.equal(autoListenOk({ ...ready, restAsk: true }), false, "rest question is open");
  assert.equal(autoListenOk({ ...ready, visible: false }), false, "page in the background");
  assert.equal(autoListenOk({ ...ready, route: "home" }), false);
  assert.equal(autoListenOk(null), false);
});

test("a quiet child gets a nudge, a browser that wants a tap keeps the button", () => {
  assert.equal(autoListenMiss("no-speech"), "nudge");
  assert.equal(autoListenMiss("aborted"), "nudge");
  assert.equal(autoListenMiss("not-allowed"), "tap-first");
  assert.equal(autoListenMiss("service-not-allowed"), "tap-first");
  assert.equal(autoListenMiss("start-failed"), "tap-first");
  assert.equal(autoListenMiss("audio-capture"), "fail");
  assert.equal(autoListenMiss("network"), "fail");
});

test("the stuck-microphone hint shows only on iPhone after two silent listens", () => {
  assert.equal(micLooksStuck(2, true), true);
  assert.equal(micLooksStuck(1, true), false);
  assert.equal(micLooksStuck(5, false), false);
});

function loadSpeech() {
  delete require.cache[require.resolve("../js/speech.js")];
  return require("../js/speech.js");
}

function installRecognizer(behave) {
  const made = [];
  class Fake {
    constructor() { made.push(this); }
    start() { behave(this, made.length); }
    stop() { if (this.onend) this.onend(); }
    abort() { this.aborted = true; }
  }
  globalThis.window = { SpeechRecognition: Fake };
  return made;
}

function hear(rec, text) {
  const row = { isFinal: true, 0: { transcript: text }, length: 1 };
  rec.onresult({ resultIndex: 0, results: { 0: row, length: 1 } });
}

test("each listen uses a new recognizer and reports which listen of the page it was", async () => {
  installRecognizer((rec) => setTimeout(() => {
    if (rec.onsoundstart) rec.onsoundstart();
    hear(rec, "蘋果");
    rec.onend();
  }, 5));
  const speech = loadSpeech();
  const first = await speech.listen({});
  const second = await speech.listen({});
  assert.equal(first.ok, true);
  assert.equal(first.transcript, "蘋果");
  assert.equal(first.nth, 1);
  assert.equal(second.nth, 2);
  assert.equal(second.sound, true);
  delete globalThis.window;
});

test("the screen hears when the phone is really recording, and when the child is heard", async () => {
  const seen = [];
  installRecognizer((rec) => setTimeout(() => {
    rec.onstart();
    seen.push("start");
    rec.onaudiostart();
    rec.onsoundstart(); // a noise is not the child's voice
    seen.push("noise");
    rec.onspeechstart();
    hear(rec, "蘋果");
    rec.onend();
  }, 5));
  const result = await loadSpeech().listen({ onOpen: () => seen.push("open"), onVoice: () => seen.push("voice") });
  assert.deepEqual(seen, ["start", "open", "noise", "voice"]);
  assert.equal(result.transcript, "蘋果");
  delete globalThis.window;
});

test("without audiostart the microphone counts as open a second after start; without start it never does", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const seen = [];
  const made = installRecognizer(() => {});
  loadSpeech().listen({ onOpen: () => seen.push("open") });
  t.mock.timers.tick(3000);
  assert.deepEqual(seen, [], "the phone may still be asking for permission");
  made[made.length - 1].onstart();
  t.mock.timers.tick(999);
  assert.deepEqual(seen, []);
  t.mock.timers.tick(1);
  assert.deepEqual(seen, ["open"]);
  delete globalThis.window;
});

test("Safari that ignores stop() is ended by the watchdog as no-speech", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  class Silent {
    start() {}
    stop() { /* newer iPhone Safari: no onend */ }
    abort() { this.aborted = true; }
  }
  globalThis.window = { SpeechRecognition: Silent };
  const speech = loadSpeech();
  const pending = speech.listen({ ms: 4000 });
  t.mock.timers.tick(4000 + 3000);
  const result = await pending;
  assert.equal(result.ok, false);
  assert.equal(result.reason, "no-speech");
  assert.equal(result.sound, false);
  delete globalThis.window;
});

test("iPad that reports itself as a Mac counts as an Apple touch device", () => {
  const speech = loadSpeech();
  assert.equal(speech.isAppleTouch({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X)", maxTouchPoints: 5 }), true);
  assert.equal(speech.isAppleTouch({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", maxTouchPoints: 5 }), true);
  assert.equal(speech.isAppleTouch({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", maxTouchPoints: 0 }), false);
  assert.equal(speech.isAppleTouch({ userAgent: "Mozilla/5.0 (Linux; Android 15; Pixel 9)", maxTouchPoints: 5 }), false);
});

test("a child moves on alone: success goes on, misses retry, the third miss goes on kindly", () => {
  const { selfPacedStep } = require("../js/flow.js");
  assert.deepEqual(selfPacedStep("got-it", 0), { then: "advance", effort: false });
  assert.deepEqual(selfPacedStep("try", 1), { then: "retry", effort: false });
  assert.deepEqual(selfPacedStep("close", 2), { then: "retry", effort: false });
  assert.deepEqual(selfPacedStep("none", 1, { reason: "no-speech" }), { then: "retry", effort: false });
  assert.deepEqual(selfPacedStep("try", 3), { then: "advance", effort: true });
  // Without a usable microphone, retrying by voice would only fail again.
  assert.deepEqual(selfPacedStep("none", 1, { reason: "not-allowed" }), { then: "wait", effort: false });
  assert.deepEqual(selfPacedStep("try", 1, { canListen: false }), { then: "wait", effort: false });
  // Even then, the third try never leaves the child stuck.
  assert.deepEqual(selfPacedStep("none", 3, { reason: "not-allowed" }), { then: "advance", effort: true });
});

const row = (text, isFinal) => ({ isFinal, 0: { transcript: text }, length: 1 });
const send = (rec, text, isFinal) => rec.onresult({ resultIndex: 0, results: { 0: row(text, isFinal), length: 1 } });

async function told(behave, options) {
  installRecognizer((rec) => setTimeout(() => { behave(rec); rec.onend(); }, 5));
  const result = await loadSpeech().listen(options || { long: true });
  delete globalThis.window;
  return result.transcript;
}

test("a slow child: words before a pause stay, also when the phone starts its text again", async () => {
  assert.equal(await told((rec) => {
    send(rec, "小狗");
    send(rec, "小狗去公園");
    send(rec, "風箏"); // after a pause: the text so far is gone
    send(rec, "風箏飛走了");
    send(rec, "風箏飛走了", true);
  }), "小狗去公園風箏飛走了");
});

test("words that were not final yet when the microphone closed are not lost", async () => {
  assert.equal(await told((rec) => {
    send(rec, "小貓跌倒了", true);
    rec.onresult({ resultIndex: 1, results: { 0: row("小貓跌倒了", true), 1: row("他在哭", false), length: 2 } });
  }), "小貓跌倒了他在哭");
});

test("the phone correcting itself does not double the words", async () => {
  assert.equal(await told((rec) => {
    send(rec, "小毛");
    send(rec, "小貓掉倒");
    send(rec, "小貓跌倒了");
    send(rec, "小貓跌倒了", true);
  }), "小貓跌倒了");
  // A final text that has everything after all.
  assert.equal(await told((rec) => {
    send(rec, "小狗去公園");
    send(rec, "風箏飛走了");
    send(rec, "小狗去公園風箏飛走了", true);
  }), "小狗去公園風箏飛走了");
  // One word at a time works as before.
  assert.equal(await told((rec) => { send(rec, "肚子"); send(rec, "拖鞋", true); }, {}), "拖鞋");
});

test("a child who is still talking when the time is up is heard to the end, at most to max", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  let stops = 0;
  class Talks { start() {} stop() { stops += 1; } abort() {} }
  const made = [];
  globalThis.window = { SpeechRecognition: class extends Talks { constructor() { super(); made.push(this); } } };
  loadSpeech().listen({ ms: 15000, max: 30000, long: true });
  const rec = made[made.length - 1];
  for (let at = 0; at < 20; at += 1) { t.mock.timers.tick(1000); send(rec, `小狗跑${"啊".repeat(at)}`); }
  assert.equal(stops, 0, "still talking at 20 s");
  t.mock.timers.tick(3600);
  assert.equal(stops, 1, "quiet for three seconds");
  loadSpeech().listen({ ms: 15000, max: 30000, long: true });
  const next = made[made.length - 1];
  for (let at = 0; at < 31; at += 1) { t.mock.timers.tick(1000); send(next, `小狗跑${"啊".repeat(at)}`); }
  assert.equal(stops, 2, "never longer than max");
  loadSpeech().listen({ ms: 15000, max: 30000, long: true });
  t.mock.timers.tick(15000);
  assert.equal(stops, 3, "nothing heard: closes at ms as before");
  delete globalThis.window;
});
