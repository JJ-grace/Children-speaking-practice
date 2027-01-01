// A sound system or a storage that refuses must never stop a tap (TY, 2027-01-02, on 選一隻好朋友 opened from LINE:
// 「無法換動物」). Each phone below has one thing broken; on every one a friend can be picked, 好了 goes on, and
// a unit opens from home.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/no-sound-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => fs.readFileSync(path.join(repo, m[1]), "utf8"));
const LINE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/15.20.0";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const no = () => { throw new Error("refused"); };
let lost = 0;
process.on("unhandledRejection", () => { lost += 1; });
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

class Ctx {
  constructor() { this.state = "suspended"; this.sampleRate = 48000; this.destination = {}; }
  get currentTime() { return 0; }
  resume() { this.state = "running"; return Promise.resolve(); }
  close() { this.state = "closed"; return Promise.resolve(); }
  createBuffer() { return {}; }
  createBufferSource() { return { connect() {}, disconnect() {}, start() {}, stop() {} }; }
  createGain() { return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; }
  createOscillator() { return { connect() {}, start() {}, stop() {}, frequency: {} }; }
  decodeAudioData() { return Promise.reject(new Error("refused")); }
}
const audio = (K) => (w) => { w.AudioContext = K; };
const voice = (more) => (w) => {
  Object.defineProperty(w, "speechSynthesis", { configurable: true, value: Object.assign({ speaking: false, pending: false, getVoices: () => [{ name: "Mei-Jia", lang: "zh-TW", localService: true }], addEventListener() {}, resume() {}, cancel() {}, speak() {} }, more) });
  w.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
};
const after = (n, run) => { let left = n; return function late(...args) { if (left === 0) return no(); left -= 1; return run.apply(this, args); }; };

const PHONES = {
  "nothing broken": audio(Ctx),
  "no audio at all": () => {},
  "the audio context cannot be made": audio(class { constructor() { no(); } }),
  "it cannot be made a second time": audio((() => { let n = 0; return class extends Ctx { constructor() { super(); n += 1; if (n > 1) no(); } }; })()),
  "resume() throws": audio(class extends Ctx { resume() { return no(); } }),
  "resume() throws later on": audio((() => { const resume = after(3, () => Promise.resolve()); return class extends Ctx { resume() { return resume(); } }; })()),
  "resume() never answers": audio(class extends Ctx { resume() { return new Promise(() => {}); } }),
  "its clock cannot be read": audio(class extends Ctx { get currentTime() { return no(); } }),
  "it makes no sounds": audio(class extends Ctx { createBuffer() { return no(); } createBufferSource() { return no(); } createGain() { return no(); } createOscillator() { return no(); } }),
  "the phone's voices throw": voice({ getVoices: no, speak: no, cancel: no, resume: no }),
  "the phone's voice cannot speak": voice({ speak: no, cancel: no }),
  "speech is refused": (w) => Object.defineProperty(w, "speechSynthesis", { configurable: true, get: no }),
  "a recording cannot be played": (w) => { w.HTMLMediaElement.prototype.play = no; },
  "storage is refused": (w) => Object.defineProperty(w, "localStorage", { configurable: true, get: no }),
  "storage takes nothing": (w) => { w.Storage.prototype.setItem = no; },
  "storage is full later on": (w) => { w.Storage.prototype.setItem = after(6, w.Storage.prototype.setItem); },
};
// A phone that is new, and one with a child who has no friend yet: both see 選一隻好朋友.
const KID = { "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "", avatar: "🍊", color: "#F4A261" }] }), "bobo.meta.v1.k1": JSON.stringify({ helloSeen: true }) };

async function walk(name, breakIt, saved) {
  const errors = [];
  const quiet = new VirtualConsole();
  quiet.on("jsdomError", (e) => errors.push((e.detail && e.detail.message) || e.message));
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: quiet });
  const w = dom.window;
  Object.defineProperty(w.navigator, "userAgent", { get: () => LINE });
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.scrollTo = () => {};
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {};
  Object.keys(saved).forEach((key) => w.localStorage.setItem(key, saved[key]));
  breakIt(w);
  try { scripts.forEach((code) => w.eval(code)); } catch (err) { errors.push(err.message); }
  await sleep(20);
  const screen = () => { const el = w.document.querySelector("[data-screen]"); return el ? el.dataset.screen : "nothing"; };
  const tap = async (sel) => {
    const el = w.document.querySelector(sel);
    if (!el) return;
    el.dispatchEvent(new w.Event("touchend", { bubbles: true }));
    el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    await sleep(5);
  };
  if (screen() === "welcome") await tap('[data-act="guest-start"]');
  const picked = [];
  for (const id of ["dog", "cat", "panda"]) {
    await tap(`[data-act="choose-pet"][data-id="${id}"]`);
    const big = w.document.querySelector(".pick-big [data-pet]");
    picked.push(big ? big.dataset.pet : screen());
  }
  await tap('[data-act="save-pet"]');
  await tap('[data-act="su-heard"]');
  await tap('[data-act="mic-no"]');
  const home = screen();
  await tap('[data-act="math"]');
  await sleep(30);
  check(picked.join() === "dog,cat,panda" && home === "home" && screen() === "math-play" && !errors.length, `${name}: ${picked.join(" ")}, ${home}, ${screen()}${errors.length ? ` [${[...new Set(errors)].join("; ")}]` : ""}`);
  w.close();
}

(async () => {
  const warn = console.warn;
  console.warn = () => {};
  for (const [name, breakIt] of Object.entries(PHONES)) {
    await walk(`${name}, new phone`, breakIt, {});
    if (!/storage/.test(name)) await walk(`${name}, child without a friend`, breakIt, KID);
  }
  await walk("storage is full later on, child without a friend", (w) => { w.Storage.prototype.setItem = after(3, w.Storage.prototype.setItem); }, KID);
  console.warn = warn;
  check(lost === 0, `nothing waits for a sound that will never answer (${lost})`);
  process.exit();
})();
