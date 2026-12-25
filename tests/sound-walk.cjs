// The sound for a right and for a wrong pick, in every place where a child taps an answer, in a
// simulated phone (jsdom): TY, 2026-12-25: 「選答案類型 答對答錯的時候音效區別」. Each unit is played
// with random taps; what the unit's own judge says of a tap must be what is heard, once, and the
// voice must wait for the sound. After the first miss of a question it says 「答錯囉，沒關係。」 (TY:
// 「語音也要說 答錯囉 沒關係」), not again at the next ones.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/sound-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const kid = "k1abc-snd001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

// The day with only one task left to do.
function dayWith(kind, items) {
  const plan = daily.makePractice(daily.taipeiToday(), data, { profileId: kid });
  const task = plan.tasks.find((one) => one.kind === kind) || Object.assign(plan.tasks[0], { kind });
  if (items) task.itemIds = items;
  plan.tasks.forEach((one) => { if (one !== task) { one.done = true; one.cursor = one.itemIds.length; } });
  return { [`bobo.daily.v1.${kid}`]: JSON.stringify(plan) };
}

function phone(meta, saved) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const p = { w, verdict: null, sounds: [], voices: [], spoken: [], contexts: [] };
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const text = textOf[src.slice(src.indexOf("audio/"))];
    if (text) { p.spoken.push(text); p.voices.push(Date.now()); }
    setTimeout(() => this.dispatchEvent(new w.Event("ended")), 5);
    return Promise.resolve();
  };
  w.HTMLMediaElement.prototype.pause = () => {};
  w.HTMLCanvasElement.prototype.getContext = () => null;
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  w.AudioContext = class {
    constructor() { this.state = "running"; this.notes = 0; this.destination = {}; p.contexts.push(this); }
    get currentTime() { return Date.now() / 1000; }
    createOscillator() { return { frequency: param(), connect() {}, start: () => { this.notes += 1; }, stop() {} }; }
    createGain() { return { gain: param(), connect() {} }; }
    createBuffer() { return { getChannelData: () => new Float32Array(1) }; }
    createBufferSource() { return { connect() {}, disconnect() {}, start() {}, stop() {} }; }
    createBiquadFilter() { return { frequency: param(), Q: param(), connect() {} }; }
    resume() { return Promise.resolve(); }
    close() { this.state = "closed"; return Promise.resolve(); }
  };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  const all = Object.assign({
    "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.meta.v1.${kid}`]: JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "bobo", gamesKnown: ["listen", "mole"], autoListen: false }, meta)),
  }, saved);
  Object.keys(all).forEach((key) => w.localStorage.setItem(key, all[key]));
  scripts.forEach((src) => {
    w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
    if (!src.endsWith("daily.js")) return;
    // What each unit's judge says of a tap.
    const watch = (api, names, right) => names.forEach((name) => {
      const own = w.BOBO[api][name];
      w.BOBO[api][name] = (...args) => { const res = own(...args); p.verdict = right(res); return res; };
    });
    const ok = (res) => Boolean(res.ok);
    watch("zhuyin", ["pick", "pickSpell", "pickPic"], ok);
    watch("zyHouse", ["wrongSlots"], (res) => !res.length);
    watch("english", ["pick", "pickCase", "pickCount"], ok);
    watch("taigi", ["pick"], ok);
    watch("math", ["pick"], ok);
    watch("explore", ["isRight"], Boolean);
    watch("storyTalk", ["judgePick"], (res) => Boolean(res.right));
  });
  const own = w.BOBO.chimes.play;
  w.BOBO.chimes.play = (ctx, kind) => { p.sounds.push([kind, Date.now()]); own(ctx, kind); };
  p.q = (sel) => w.document.querySelector(sel);
  p.all = (sel) => [...w.document.querySelectorAll(sel)];
  p.tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  return p;
}
const any = (list) => list[Math.floor(Math.random() * list.length)];

// home: the button that starts it. cards: what the child taps. go: buttons that move on. tries: after
// so many misses the next question comes. quiet: a timed game, where only the sound says it.
const UNITS = [
  { name: "認識注音", home: '.home-zy', cards: ".zy-card, .zy-spell, .zy-pic-pick", go: '[data-act="zy-next"]', meta: { zhuyinLevelPick: 2, zhuyinHouse: { last: "house" } } },
  { name: "蓋房子", home: '.home-zy', cards: ".hs-card", go: '[data-act="zy-next"]', meta: { zhuyinLevelPick: 1 }, tries: 2 },
  { name: "學英文", home: '[data-act="english"]', cards: '[data-act="en-card"]', go: '[data-act="en-next"]' },
  { name: "學台語", home: '[data-act="taigi"]', cards: ".tw-pick", go: '[data-act="tw-next"]' },
  { name: "學數學", home: '[data-act="math"]', cards: '[data-act="mt-pick"]', go: '[data-act="mt-next"]', touch: '[data-act="mt-touch"]:not([disabled])', tries: 1 },
  { name: "小小探險家", home: '[data-act="explore"]', cards: '[data-act="ex-guess"], [data-act="ex-place"]', go: '[data-act="ex-next"]', tries: 1 },
  { name: "看圖說故事 排排看", home: '[data-act="start-day"]', cards: ".ls-pick-card", saved: () => dayWith("story", ["pic-camp"]), tries: 2 },
  { name: "找圖片", home: '[data-act="start-day"]', cards: ".choice", go: '[data-act="next"]', saved: () => dayWith("comprehension", data.comprehension.slice(0, 4).map((item) => item.id)), own: (el) => el.dataset.ok === "1", tries: 3 },
  { name: "聽聽看找圖", home: '[data-act="start-day"]', cards: '[data-act="hear-pick"]', saved: () => dayWith("game", ["listen"]), own: (el, p) => el.dataset.say === p.spoken.filter((line) => p.all('[data-act="hear-pick"]').some((one) => one.dataset.say === line)).pop() },
  { name: "打地鼠", home: '[data-act="start-day"]', cards: '[data-game="mole"][data-phase="up"] .mole-hole.up', saved: () => dayWith("game", ["mole"]), own: (el, p) => el.getAttribute("aria-label") === p.spoken.filter((line) => p.w.BOBO.moles.GROUPS.flat().includes(line)).pop(), go: '[data-phase="help"] .mole-hole.help', quiet: true },
];

async function walk(unit) {
  const count = { right: 0, wrong: 0 };
  const bad = [];
  const said = [];
  let early = 0;
  const end = Date.now() + 40000;
  while (Date.now() < end && (count.right < 3 || count.wrong < 3)) {
    const p = phone(unit.meta, unit.saved && unit.saved());
    await sleep(150);
    p.tap(p.q(unit.home));
    let still = 0;
    let misses = 0;
    while (Date.now() < end && still < 400 && (count.right < 3 || count.wrong < 3)) {
      const cards = p.all(unit.cards).filter((el) => !el.disabled && !el.classList.contains("miss") && !el.classList.contains("dizzy"));
      if (!cards.length) {
        const touch = unit.touch && any(p.all(unit.touch));
        const go = unit.go && p.q(unit.go);
        if (touch) p.tap(touch);
        else if (go && !go.disabled) { p.tap(go); misses = 0; }
        still += 1;
        await sleep(20);
        continue;
      }
      still = 0;
      await sleep(30); // let the question begin
      const now = p.all(unit.cards).filter((el) => !el.disabled && !el.classList.contains("miss") && !el.classList.contains("dizzy"));
      if (!now.length) continue;
      const card = any(now);
      p.verdict = unit.own ? unit.own(card, p) : null;
      const from = p.sounds.length;
      const voices = p.voices.length;
      const at = Date.now();
      p.tap(card);
      const heard = p.sounds.slice(from).map(([kind]) => kind);
      if (p.verdict === null) { if (heard.length) bad.push(`${heard} without an answer`); await sleep(5); continue; }
      const want = p.verdict ? "right" : "wrong";
      if (heard.join() !== want) bad.push(`${want} pick: heard "${heard.join() || "nothing"}"`);
      count[want] += 1;
      misses = p.verdict ? 0 : misses + 1;
      const kind = !unit.quiet && misses === 1;
      if (misses === unit.tries) misses = 0;
      await sleep(p.w.BOBO.chimes.voiceAfter(want) + 60);
      const voice = p.voices[voices];
      if (voice && voice - at < p.w.BOBO.chimes.voiceAfter(want) - 5) early += 1;
      const line = p.spoken[voices];
      if (voice && kind !== (line === p.w.BOBO.chimes.MISSED)) said.push(`${want}: ${line}`);
      if (!voice) bad.push(`${want}: no voice after the sound`);
    }
  }
  check(count.right >= 3 && count.wrong >= 3, `${unit.name}: picked right ${count.right} and wrong ${count.wrong} times`);
  check(!bad.length, `${unit.name}: right and wrong each have their own sound, once${bad.length ? `: ${[...new Set(bad)].join("; ")}` : ""}`);
  check(!said.length, `${unit.name}: ${unit.quiet ? "no line, the game goes on" : "the first miss says 答錯囉，沒關係。 and nothing else does"}${said.length ? `: ${said.join("; ")}` : ""}`);
  check(!early, `${unit.name}: the voice waits for the sound`);
}

// After another app was open, the player starts a new context: the sounds go on there.
async function resumed() {
  const p = phone();
  await sleep(150);
  p.tap(p.q('[data-act="explore"]'));
  await sleep(60);
  p.contexts.slice().forEach((ctx) => ctx.close());
  const before = p.contexts.length;
  p.tap(p.q('[data-act="ex-guess"], [data-act="ex-place"]'));
  if (!p.sounds.length) p.all('[data-act="ex-place"]').forEach((el) => p.tap(el));
  check(p.contexts.length > before && p.contexts[p.contexts.length - 1].notes > 0, "after the old audio was closed the sound plays on the new one");
}

(async () => {
  await Promise.all(UNITS.filter((unit) => !process.env.UNIT || unit.name === process.env.UNIT).map(walk).concat(resumed()));
  process.exit(process.exitCode || 0);
})().catch((err) => { console.error(err); process.exit(1); });
