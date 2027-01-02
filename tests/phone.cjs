// A simulated phone (jsdom) with a clock that is moved on by hand, for the walks that need the time of day.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).map((src) => [src, fs.readFileSync(path.join(repo, src), "utf8")]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const START = Date.UTC(2026, 11, 26, 1, 0, 0); // 09:00 in Taipei
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 5000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(5); }
  return false;
}

// kids: [[id, name, meta]]. saved: the localStorage of a phone that is opened again. at: its clock.
// voices: further rows of js/voices.js. files: { address: Buffer }, what the site has beside the manifest; a
// shared recording's bytes are the words that p.spoken then shows. rpc(url, options): the family's server
// (tests/family.cjs); p.beat() is then the sync that comes every 30 seconds.
function phone({ kids = [["k1", "安安", {}]], saved, at = START, voices = [], files = {}, rpc } = {}) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  const p = { w, spoken, now: at, mono: 1000, hidden: false, asked: [], files };
  const Real = w.Date;
  w.Date = class extends Real {
    constructor(...args) { super(...(args.length ? args : [p.now])); }
    static now() { return p.now; }
  };
  w.performance.now = () => p.mono;
  w.scrollTo = () => {};
  Object.defineProperty(w.document, "visibilityState", { get: () => (p.hidden ? "hidden" : "visible") });
  const every = w.setInterval.bind(w);
  // 2000 ms: the counting, driven by pass(). 250 ms: the notice, which ends sooner here.
  w.setInterval = (fn, ms) => { if (ms === 2000) { p.tick = fn; return 0; } if (ms === 30000) { p.beat = fn; return 0; } return ms === 250 ? every(() => { p.now += ms; fn(); }, 5) : every(fn, ms); };
  w.fetch = async (url, options) => {
    p.asked.push(String(url));
    if (rpc && String(url).includes("/rpc/family_")) return rpc(String(url), options);
    const own = p.files[String(url).split("?")[0]];
    if (own) return { ok: true, status: 200, json: async () => JSON.parse(own), arrayBuffer: async () => new Uint8Array(own).buffer };
    return String(url).includes("audio/manifest.json") ? { ok: true, status: 200, json: async () => manifest } : { ok: false, status: 404, json: async () => ({}), text: async () => "" };
  };
  w.Blob = class { constructor(parts) { this.said = Buffer.from(parts[0]).toString("utf8"); } };
  w.URL.createObjectURL = (blob) => `blob:${encodeURIComponent(blob.said)}`;
  w.URL.revokeObjectURL = () => {};
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const text = src.startsWith("blob:") ? decodeURIComponent(src.slice(5)) : textOf[src.slice(src.indexOf("audio/"))] || (p.files[src.slice(src.indexOf("audio/")).split("?")[0]] || "").toString();
    if (text) spoken.push(text);
    const one = {};
    this.now = one;
    setTimeout(() => { if (this.now === one) this.dispatchEvent(new w.Event("ended")); }, 1);
    return new Promise((resolve, reject) => { queueMicrotask(() => { if (this.now === one) resolve(); else reject(new Error("aborted")); }); });
  };
  w.Element.prototype.scrollIntoView = function scrollIntoView() { p.shownCard = this.querySelector("h2").textContent; };
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.HTMLMediaElement.prototype.pause = function pause() { this.now = null; };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  const store = saved || Object.assign({ "bobo.profiles.v1": JSON.stringify({ activeId: kids[0][0], profiles: kids.map(([id, name]) => ({ id, name, avatar: "🍊", color: "#F4A261" })) }) },
    ...kids.map(([id, , meta]) => ({ [`bobo.meta.v1.${id}`]: JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "rabbit", gamesKnown: [] }, meta)) })));
  Object.keys(store).forEach((key) => w.localStorage.setItem(key, store[key]));
  scripts.forEach(([src, code]) => { w.eval(code); if (src === "js/voices.js") w.BOBO.voices.LIST.push(...voices); });
  const doc = w.document;
  Object.assign(p, {
    doc,
    q: (sel) => doc.querySelector(sel),
    all: (sel) => [...doc.querySelectorAll(sel)],
    tap: (el) => { p.now += 1100; el.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); },
    click: (sel) => { if (!p.q(sel)) throw new Error(`no ${sel}: ${doc.body.textContent.replace(/\s+/g, " ").slice(0, 200)}`); p.tap(p.q(sel)); },
    // 下一題: in a game the first tap only lights up what to play with (js/skip-guard.js).
    skip: (sel) => { p.click(sel); if (p.q(".look-here") && p.q(sel)) { p.now -= 300; p.click(sel); } },
    screen: () => { const el = p.q("[data-screen]"); return el ? el.dataset.screen : ""; },
    get: (kind, id = "k1") => JSON.parse(w.localStorage.getItem(`bobo.${kind}.v1.${id}`) || "{}"),
    // The page is open in front for sec seconds and nobody taps.
    pass: (sec) => { for (let i = 0; i < sec; i += 2) { p.now += 2000; p.mono += 2000; p.tick(); } },
    away: (min) => { p.hidden = true; doc.dispatchEvent(new w.Event("visibilitychange")); p.now += min * 60000; p.mono += min * 60000; p.hidden = false; doc.dispatchEvent(new w.Event("visibilitychange")); },
    keep: () => Object.fromEntries(Array.from({ length: w.localStorage.length }, (_, i) => w.localStorage.key(i)).map((key) => [key, w.localStorage.getItem(key)])),
    played: (id = "k1") => { const day = new Date(p.now + 8 * 3600000).toISOString().slice(0, 10); const t = p.get("pause", id); return ((p.get("rewards", id).playTime || {})[day] || 0) + (t.day === day ? t.sec : 0); },
    shot: (name) => { if (process.env.SHOTS) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); fs.writeFileSync(path.join(process.env.SHOTS, `${name}.html`), doc.body.innerHTML); } },
    gate: (right = true, from = '[data-act="brk-gate"]') => { p.click(from); answerGate(doc, right); },
  });
  return p;
}
const ready = async (p) => { await until(() => p.tick && p.screen()); await sleep(20); return p; };

module.exports = { phone, ready, check, until, sleep, START };
