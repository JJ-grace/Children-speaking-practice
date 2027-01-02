// The microphone of every speaking unit on a simulated iPhone (jsdom): how long after the last
// sound of a question it opens, what the screen shows, and what a hurried tap does
// (TY, 2026-12-26: 「小朋友常常提早講沒錄到 急著按錄音 反而按到錄音結束鈕」).
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/mic-walk.cjs [repo]
// REAL=1 plays the real recordings (needs ffmpeg) instead of a stand-in with 0.9 s of quiet at its
// end. SHOTS=dir keeps the pages. The microphone and the sounds are pretend: how fast a real
// iPhone opens its microphone can only be tried on one.
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = (require.main === module && process.argv[2]) || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => fs.readFileSync(path.join(repo, m[1]), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const data = require(path.join(repo, "js/data.js"));
const daily = require(path.join(repo, "js/daily.js"));
const kid = "k1abc-mic01";
const RATE = 24000;
const OPENS = 120; // the pretend phone's own time to open its microphone, ms
const SHOTS = process.env.SHOTS;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

const LONG = {}; // for other walks: a recording that lasts this many seconds, by its file
function wave(file) {
  if (!process.env.REAL) {
    const long = LONG[file] || 0;
    const taigi = file.includes("audio/taigi/");
    const out = new Float32Array(Math.round(RATE * (long || (taigi ? 0.65 : 1.4))));
    out.fill(0.3, Math.round(RATE * 0.2), Math.round(RATE * (long ? long - 0.8 : 0.6)));
    return Promise.resolve(out);
  }
  return new Promise((resolve, reject) => execFile("ffmpeg", ["-v", "error", "-i", path.join(repo, file), "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { encoding: "buffer", maxBuffer: 1 << 26 }, (err, out) => (err ? reject(err) : resolve(new Float32Array(out.buffer.slice(out.byteOffset, out.byteOffset + out.length))))));
}

function boot(meta, more) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const p = { w, lastSound: 0, recs: [], cut: [] };
  Object.defineProperty(w.navigator, "userAgent", { value: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6 like Mac OS X)" });
  w.fetch = async (url) => {
    if (String(url).includes("manifest.json")) return { ok: true, status: 200, json: async () => manifest };
    if (String(url).startsWith("audio/")) return { ok: true, status: 200, arrayBuffer: async () => String(url) };
    return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
  };
  const param = () => ({ value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const node = () => ({ connect() {}, disconnect() {}, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), detune: param() });
  w.AudioContext = class {
    constructor() { this.state = "running"; this.sampleRate = RATE; this.destination = {}; }
    get currentTime() { return performance.now() / 1000; }
    resume() { return Promise.resolve(); }
    createBuffer(c, n) { return { duration: n / RATE, sampleRate: RATE, getChannelData: () => new Float32Array(n) }; }
    createOscillator() { return node(); }
    createGain() { return node(); }
    createBiquadFilter() { return node(); }
    createDynamicsCompressor() { return node(); }
    decodeAudioData(file) { return wave(file).then((all) => ({ duration: all.length / RATE, sampleRate: RATE, file, getChannelData: () => all })); }
    createBufferSource() {
      let timer = null;
      const src = Object.assign(node(), {
        start(at, from = 0, length = src.buffer.duration) {
          const all = src.buffer.getChannelData(0);
          let last = all.length - 1;
          while (last > 0 && Math.abs(all[last]) < 0.004) last -= 1;
          if (last > 0) p.lastSound = performance.now() + (last / RATE - from) * 1000;
          p.playing = true;
          p.played = (p.played || []).concat(src.buffer.file || "");
          timer = setTimeout(() => { p.playing = false; if (src.onended) src.onended(); }, length * 1000);
        },
        stop() { clearTimeout(timer); if (p.playing && performance.now() < p.lastSound) p.cut.push(src.buffer.file); p.playing = false; p.lastSound = performance.now(); if (src.onended) setTimeout(src.onended, 0); },
      });
      return src;
    }
  };
  w.SpeechRecognition = class {
    start() {
      p.recs.push(this);
      this.gap = performance.now() - p.lastSound;
      this.over = p.playing;
      setTimeout(() => {
        if (this.done) return;
        this.live = true;
        if (this.onstart) this.onstart();
        if (this.onaudiostart) this.onaudiostart();
      }, OPENS);
    }
    say(text, isFinal) {
      if (this.onspeechstart) this.onspeechstart();
      if (text) this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: !!isFinal })] });
    }
    end() { if (this.done) return; this.done = true; setTimeout(() => this.onend && this.onend(), 0); }
    stop() { this.stopped = true; this.end(); }
    abort() { this.end(); }
  };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.scrollTo = () => {};
  w.console.error = (...a) => { check(false, `page error ${a.join(" ")}`); };
  const seed = Object.assign({
    "bobo.profiles.v1": { activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] },
    [`bobo.meta.v1.${kid}`]: Object.assign({ helloSeen: true, petChosen: true, petId: "bobo", zhuyinHouse: { last: "house" } }, meta),
  }, more);
  Object.keys(seed).filter((key) => seed[key] !== undefined).forEach((key) => w.localStorage.setItem(key, JSON.stringify(seed[key])));
  scripts.forEach((code) => w.eval(code));
  w.BOBO.stack.turn = () => false; // the usual rounds of 學英文; its games: tests/stack-walk.cjs
  w.BOBO.taigiGames.pick = () => ""; // nor those of 學台語: tests/market-walk.cjs, tests/taigi-tower-walk.cjs
  w.BOBO.zyHouse.turn = () => false;
  p.q = (sel) => w.document.querySelector(sel);
  p.tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  p.click = (sel) => { if (!p.q(sel)) throw new Error(`no ${sel}: ${p.text()}`); p.tap(p.q(sel)); };
  p.text = () => w.document.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 200);
  p.until = async (fn, ms = 20000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (fn()) return true; await sleep(4); }
    throw new Error(`waited in vain for ${fn}. Screen: ${p.text()}`);
  };
  p.shot = (name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.html`), w.document.documentElement.outerHTML); };
  return p;
}

function plan(change) {
  const made = daily.makePractice(daily.taipeiToday(), data, { profileId: kid });
  made.tasks.forEach((task) => { if (change(task) === false) { task.done = true; task.cursor = task.itemIds.length; } });
  made.usedIds = made.tasks.flatMap((task) => task.itemIds);
  return { [`bobo.daily.v1.${kid}`]: made };
}

const UNITS = {
  session: { open: '[data-act="start-day"]', stop: "stop-listen", more: () => plan((task) => task.id === "say1") },
  ls: { open: '[data-act="start-day"]', stop: "ls-stop", more: () => plan((task) => { if (task.kind !== "story") return false; task.itemIds = ["kite"]; return true; }) },
  zy: { open: '[data-act="zhuyin"]', stop: "zy-stop" },
  en: { open: '[data-act="english"]', stop: "en-stop" },
  tw: { open: '[data-act="taigi"]', stop: "tw-stop" },
};

async function toQuestion(p, name) {
  const u = UNITS[name];
  await p.until(() => p.q('[data-screen="home"]'));
  await sleep(30);
  p.click(u.open);
  if (name === "tw") {
    // New cards are heard first; then a picture to tap; then the child says each one.
    await p.until(() => {
      const card = p.q('[data-act="tw-next"]');
      if (p.q('[data-step="say"]')) return true;
      if (card && !p.waiting) { p.waiting = true; setTimeout(() => { p.waiting = false; if (!p.q('[data-step="say"]') && p.q('[data-act="tw-next"]')) p.click('[data-act="tw-next"]'); }, 30); }
      return false;
    });
  }
}

// The set-up page tells parents 「麥克風只在孩子回答時開啟」, so 回家 in the middle of an answer closes it.
async function leave(name) {
  const p = boot({}, UNITS[name].more && UNITS[name].more());
  await toQuestion(p, name);
  await p.until(() => p.recs.length === 1 && p.recs[0].live);
  p.click('[data-act="home"]');
  check(p.recs[0].stopped, `${name}: 回家 closes the microphone`);
  if (p.q('[data-act="rest-yes"]')) p.click('[data-act="rest-yes"]');
  await sleep(1500);
  check(p.recs.length === 1 && !!p.q('[data-screen="home"]'), `${name}: and it stays closed at home`);
}

async function unit(name) {
  const u = UNITS[name];
  const p = boot({}, u.more && u.more());
  const stop = `[data-act="${u.stop}"]`;
  await toQuestion(p, name);
  const micScreen = () => !!p.q(".listen-cue");
  await p.until(() => p.playing && p.q("[data-mic], [data-act$=mic], [data-act=listen]"));
  const measured = !p.q("[data-mic]"); // an older version: only the wait is measured
  if (!measured) {
    check(!!p.q(".mic-ear") && !micScreen(), `${name}: the ear while the question is said`);
    p.shot(`${name}-ear`);
  }
  await p.until(() => p.recs.length === 1);
  const rec = p.recs[0];
  console.log(`     ${name}: the microphone opens ${Math.round(rec.gap)} ms after the last sound of the question`);
  if (measured) return;
  check(rec.gap > 50 && rec.gap < 250 && !rec.over, `${name}: at once, and never over the question`);
  check(!rec.live && !micScreen() && !!p.q(".mic-ear"), `${name}: still the ear until the phone is really recording`);
  await p.until(() => rec.live);
  check(micScreen() && !p.q(".mic-ear"), `${name}: then the big microphone`);
  p.shot(`${name}-live`);
  // A child in a hurry taps all over the question; 回家 and 家長 are for leaving.
  check(!p.q(stop), `${name}: nothing that ends the recording before the child is heard`);
  [...p.w.document.querySelectorAll(".view, .view *")].forEach((el) => {
    const shut = el.closest(".mic-room") || (el.closest(".zy-skip") && p.q(".mic-room"));
    if (!shut && el.isConnected && !el.closest('[data-act="parent-toggle"]')) p.tap(el);
  });
  await sleep(60);
  check(!rec.stopped && !rec.done && micScreen() && p.recs.length === 1 && !p.playing, `${name}: hurried taps change nothing`);
  rec.say("ㄟ");
  check(!p.q(stop) && p.q("[data-caption]").textContent === "ㄟ", `${name}: the words show; not the button in the same moment`);
  await p.until(() => p.q(stop), 1500);
  check(p.q("[data-caption]").textContent === "ㄟ", `${name}: 「我說完了」 comes once the child is heard, the words stay`);
  p.shot(`${name}-heard`);
  p.click(stop);
  check(rec.stopped, `${name}: and it ends the recording`);
  await p.until(() => !micScreen());
  // The second time (after a miss, or the next question): press the ear, then stay quiet.
  await p.until(() => p.q(".mic-ear[data-act]") || p.recs.length > 1);
  if (p.recs.length === 1) {
    await sleep(100);
    p.click(".mic-ear[data-act]");
    check(p.recs.length === 2 && !p.playing, `${name}: a child who cannot wait presses the ear: the question stops, the microphone opens`);
    check(!p.q('[data-mic] [data-act]') && !!p.q(".mic-soon"), `${name}: a second press does nothing`);
    p.shot(`${name}-soon`);
  }
  const quiet = p.recs[1];
  await p.until(() => quiet.live && micScreen());
  quiet.end(); // the phone gives up by itself: nothing was said
  await p.until(() => !micScreen());
  await p.until(() => p.recs.length > 2 || p.q('.btn-primary[data-act]'), 25000);
  check(true, `${name}: a quiet child is not stuck`);
}

module.exports = { boot, plan, UNITS, LONG, manifest, check, sleep, kid };

if (require.main === module) (async () => {
  const only = process.env.ONLY;
  await Promise.all(Object.keys(UNITS).filter((name) => !only || only === name).flatMap((name) => [unit, leave].map((walk) => walk(name).catch((err) => check(false, `${name}: ${err.message}`)))));
  process.exit(process.exitCode || 0);
})();
