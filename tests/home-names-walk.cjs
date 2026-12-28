// A tap on a home button says the words on it, then the first question (TY, 2026-12-25:
// 「首頁點按鈕時講按鈕的文字」). A simulated iPhone (jsdom, Web Audio) plays every clip for as long as the
// real recording lasts, so what is measured is what a child waits: the name starts with the tap, the
// question follows it, and no two voices ever sound together.
// Needs ffmpeg and jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH).
// Run: node tests/home-names-walk.cjs (about 40 seconds)
const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const { homeNames } = require("../js/pets.js");
const kid = "k1abc-hom001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

const RATE = 8000;
const waves = new Map();
const decoding = new Map();
function decode(src) {
  if (!decoding.has(src)) decoding.set(src, new Promise((resolve, reject) => {
    execFile("ffmpeg", ["-v", "error", "-i", path.join(repo, src), "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-"], { maxBuffer: 1 << 26, encoding: "buffer" }, (err, raw) => {
      if (err) { reject(err); return; }
      waves.set(src, new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)));
      resolve();
    });
  }));
  return decoding.get(src);
}
const wave = (src) => waves.get(src);
// Seconds of quiet before the voice in a clip.
function quiet(src) {
  const w = wave(src);
  let i = 0;
  while (i < w.length && Math.abs(w[i]) < 0.004) i += 1;
  return i / RATE;
}

function planWith(done) {
  const plan = daily.makePractice(daily.taipeiToday(), data, { profileId: kid });
  if (done) plan.tasks.forEach((task) => { task.done = true; task.cursor = task.itemIds.length; });
  return plan;
}

// opts: meta, rewards, done (all of today's tasks), slow (ms before the list of recordings is in),
// lost (a clip that cannot be fetched), before(window) runs before the app starts.
async function phone(opts) {
  const o = opts || {};
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), {
    url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true,
  });
  const w = dom.window;
  Object.defineProperty(w.navigator, "userAgent", { value: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.6 Mobile/15E148 Safari/604.1" });
  const p = { w, played: [], fetched: [], $: (sel) => w.document.querySelector(sel) };
  w.fetch = async (url) => {
    const u = String(url);
    if (u.includes("manifest.json")) {
      await sleep(o.slow || 0);
      return { ok: true, status: 200, json: async () => manifest };
    }
    const src = u.slice(u.indexOf("audio/"));
    if (!textOf[src] || src === o.lost) return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
    p.fetched.push(textOf[src]);
    await decode(src);
    return { ok: true, status: 200, arrayBuffer: async () => ({ src }) };
  };
  // The app falls back to <audio> for a clip Web Audio could not load; that one is lost too.
  w.HTMLMediaElement.prototype.play = () => Promise.reject(new Error("lost"));
  w.HTMLMediaElement.prototype.pause = () => {};
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  w.AudioContext = class {
    constructor() { this.state = "running"; this.destination = {}; this.sampleRate = RATE; }
    get currentTime() { return Date.now() / 1000; }
    createOscillator() { return { frequency: param(), connect() {}, start() {}, stop() {} }; }
    createGain() { return { gain: param(), connect() {} }; }
    createBiquadFilter() { return { frequency: param(), Q: param(), connect() {} }; }
    createBuffer() { return { duration: 0, getChannelData: () => new Float32Array(1) }; }
    decodeAudioData(bytes) {
      const data1 = wave(bytes.src);
      return Promise.resolve({ src: bytes.src, sampleRate: RATE, duration: data1.length / RATE, getChannelData: () => data1 });
    }
    createBufferSource() {
      const row = { text: "", from: 0, to: Infinity };
      let timer = null;
      const source = {
        buffer: null, onended: null, connect() {}, disconnect() {},
        start: (_, from, length) => {
          if (!source.buffer || !source.buffer.src) return;
          const secs = length === undefined ? source.buffer.duration : length;
          // voice: when it is first heard, after the quiet the clip starts with.
          Object.assign(row, { text: textOf[source.buffer.src], from: Date.now() });
          row.voice = row.from + 1000 * Math.max(0, quiet(source.buffer.src) - (from || 0));
          p.played.push(row);
          timer = setTimeout(() => { row.to = Date.now(); if (source.onended) source.onended(); }, secs * 1000);
        },
        stop: () => { clearTimeout(timer); if (row.to === Infinity) row.to = Date.now(); },
      };
      return source;
    }
    resume() { return Promise.resolve(); }
    close() { this.state = "closed"; return Promise.resolve(); }
  };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  const all = {
    "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.meta.v1.${kid}`]: JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "bobo", gamesKnown: ["listen", "mole"] }, o.meta)),
    [`bobo.daily.v1.${kid}`]: JSON.stringify(planWith(o.done)),
  };
  if (o.rewards) all[`bobo.rewards.v1.${kid}`] = JSON.stringify(o.rewards);
  Object.keys(all).forEach((key) => w.localStorage.setItem(key, all[key]));
  scripts.forEach((src) => {
    if (src.endsWith("app.js") && o.before) o.before(w);
    w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  });
  await sleep(60);
  p.tap = (sel) => {
    const el = typeof sel === "string" ? p.$(sel) : sel;
    if (!el) throw new Error(`nothing to tap: ${sel}`);
    p.tappedAt = Date.now();
    el.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true }));
  };
  p.until = async (ok, ms) => { const end = Date.now() + ms; while (!ok() && Date.now() < end) await sleep(10); return ok(); };
  p.texts = () => p.played.map((row) => row.text);
  // Two voices at once anywhere in this walk?
  p.stacked = () => p.played.some((row, i) => p.played.some((other, j) => j > i && other.from < row.to - 15));
  p.where = () => { const el = p.$("[data-screen]"); return el ? el.dataset.screen : ""; };
  p.close = () => w.BOBO.speech.cancel();
  return p;
}

const UNITS = { "start-day": "說話練習，", math: "學數學，", explore: "小小探險家，", zhuyin: "認識注音，", english: "學英文，", taigi: "學台語，", shop: "商店，", gacha: "扭蛋", collection: "收藏，" };
const label = (el) => `${el.querySelector(".cta-text b, .zy-cta-text b, .tile-label").textContent}，`;

async function everyButton() {
  const home = await phone();
  const shown = [...home.w.document.querySelectorAll(".home-learn [data-act], .home-tiles [data-act]")].map(label);
  check(shown.length === 9 && shown.join() === homeNames.join(), `the names are the words on the ${shown.length} buttons: ${shown.join(" ")}`);
  check(homeNames.every((name) => manifest.byText[name]), "every name is recorded");
  check(homeNames.every((name) => home.fetched.includes(name)), "home has the names ready before the first tap");
  home.close();
  // One at a time, so that the phones do not slow each other down.
  for (const act of Object.keys(UNITS)) {
    const p = await phone();
    p.tap(`.home-screen [data-act="${act}"]`);
    const tapped = p.tappedAt;
    const there = p.where();
    await p.until(() => p.played.length >= 2 || act === "gacha", 4000);
    if (act === "gacha") await sleep(1500);
    const [name, next] = p.played;
    check(name && name.text.startsWith(UNITS[act]), `${act}: says 「${name && name.text}」`);
    check(name.from - tapped < 200, `${act}: starts ${name.from - tapped} ms after the tap`);
    check(there !== "home", `${act}: its page is there at once (${there})`);
    if (act === "gacha") check(p.played.length === 1, "gacha: 「扭蛋」 is not said twice");
    else {
      // Without the name the next line would have been heard after its own quiet.
      const alone = tapped + 1000 * quiet(manifest.byText[next.text]);
      check(next.voice - alone < 1500, `${act}: 「${next.text}」 is heard ${((next.voice - tapped) / 1000).toFixed(2)} s after the tap, ${((next.voice - alone) / 1000).toFixed(2)} s later than without the name`);
    }
    await sleep(400);
    check(!p.stacked(), `${act}: one voice at a time`);
    p.close();
  }
}

async function quickTaps() {
  const p = await phone();
  const maths = p.$('[data-act="math"]');
  const english = p.$('[data-act="english"]');
  p.tap(maths); p.tap(maths); p.tap(english);
  await sleep(300);
  p.tap('[data-act="home"]');
  const count = p.played.length;
  await sleep(1500);
  check(p.where() === "home" && p.played.length === count, "back home during the name: nothing more is said");
  p.tap('[data-act="taigi"]');
  await sleep(150);
  p.tap('[data-act="home"]');
  p.tap('[data-act="explore"]');
  await sleep(1800);
  const said = p.texts();
  check(said.filter((t) => t === "學數學，").length === 1 && !said.includes("學英文，"), "three quick taps open one unit and say one name");
  check(said.indexOf("小小探險家，") === said.indexOf("學台語，") + 1 && said.length > said.indexOf("小小探險家，") + 1, `another button at once: ${said.join(" / ")}`);
  check(!p.stacked(), "quick taps: one voice at a time");
  p.close();
}

// 扭蛋 has no daily number (TY, 2026-12-26: 「扭蛋次數不限」), also for a child who had one and used it up.
async function gacha() {
  const p = await phone({ rewards: { coins: 150, gameDate: daily.taipeiToday(), gamePlays: 99 }, meta: { gameLimit: 3 } });
  check(!p.$(".tile.asleep") && !p.$(".tile-moon"), "扭蛋 is not asleep");
  p.tap('[data-act="gacha"]');
  check(p.where() === "gacha", "it opens");
  p.tap('[data-act="spin"]');
  for (let i = 0; i < 6; i += 1) {
    await p.until(() => p.$(".cm-front") && p.$('.cap-stage[data-phase="shut"]'), 6000);
    p.tap(".cm-front");
    await p.until(() => p.$(".cm-more") && !p.$(".cm-more").disabled, 4000);
    if (i < 5) p.tap('[data-act="spin-again"]');
  }
  const now = JSON.parse(p.w.localStorage.getItem(`bobo.rewards.v1.${kid}`));
  check(now.coins === 150 - 6 * 20 && now.capsules.length === 6, `six turns in a day, 20 coins each (${now.coins} coins, ${now.capsules.length} capsules)`);
  p.close();
}

async function dayDone() {
  const p = await phone({ done: true });
  p.tap(".home-cta");
  await sleep(1700);
  check(p.texts()[0] === "說話練習，" && /^哇/.test(p.texts()[1] || "") && !p.stacked(), `treasure box: ${p.texts().join(" / ")}`);
  p.close();
  const q = await phone({ done: true, rewards: { openedTreasure: daily.taipeiToday() } });
  check(q.$(".home-cta").dataset.act === "extra-round", "the day is done and the box open: another round");
  q.tap(".home-cta");
  await sleep(1700);
  check(q.texts()[0] === "說話練習，" && q.played.length > 1 && !q.stacked(), `another round: ${q.texts().join(" / ")}`);
  q.close();
}

async function others() {
  await Promise.all([".pet-stage", ".home-map", ".feed-badge", ".coin-chip", ".gear"].map(async (act) => {
    const p = await phone({ rewards: { basket: { apple: 2 } } });
    const el = p.$(act);
    p.tap(el);
    await sleep(900);
    check(!p.texts().some((t) => homeNames.includes(t)), `${act}: says what it always did (${p.texts().join(" / ") || "nothing"})`);
    p.close();
  }));
}

async function badNetwork() {
  const slow = await phone({ slow: 700 });
  slow.tap('[data-act="english"]');
  await slow.until(() => slow.played.length >= 2, 4000);
  check(slow.texts()[0] === "學英文，" && slow.played.length >= 2 && !slow.stacked(), "tapped before the list of recordings is in: the name, then the question");
  slow.close();
  const lost = await phone({ lost: manifest.byText["學數學，"] });
  lost.tap('[data-act="math"]');
  await lost.until(() => lost.played.length, 3000);
  check(lost.played.length > 0, `the name cannot be loaded: the question is still asked (「${lost.texts()[0]}」)`);
  lost.close();
}

// 圖案數獨 lights the row while the row is said, so the lights must wait for the name too.
async function lights() {
  let step = null;
  const p = await phone({
    meta: { mathLevelPick: 3 },
    before: (w) => {
      const own = w.BOBO.math.makeRound;
      w.BOBO.math.makeRound = (...args) => {
        const met = [];
        for (let i = 0; i < 400; i += 1) {
          const round = own(args[0], { met, known: [] });
          round.steps.forEach((one) => { if (!met.includes(one.key)) met.push(one.key); });
          step = round.steps.find((one) => one.type === "sudo" && !one.teach);
          if (step) { round.steps = [step]; return round; }
        }
        throw new Error("no 圖案數獨 round");
      };
    },
  });
  p.tap('[data-act="math"]');
  check(p.where() === "math-play" && !p.$(".mt-slot.lit"), "圖案數獨: nothing is lit while the name is said");
  let lit = 0;
  await p.until(() => { if (!lit && p.$(".mt-slot.lit")) lit = Date.now(); return lit; }, 4000);
  const ask = p.played[1];
  check(lit && ask && lit >= ask.from + 100 && lit < ask.from + 400, `圖案數獨: the row lights ${ask ? lit - ask.from : "?"} ms after its question starts`);
  p.close();
}

(async () => {
  await everyButton();
  await Promise.all([quickTaps(), gacha(), dayDone(), others(), badNetwork(), lights()]);
  process.exit(process.exitCode || 0);
})();
