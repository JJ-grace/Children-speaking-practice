// 眼睛休息 and 每天玩多久 in a simulated phone (jsdom) with a clock that is moved on by hand: a rest that
// falls due in every unit, a refresh in the middle, time in the background, midnight, a changed clock,
// two children, and what a parent can do.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/play-time-walk.cjs
// SHOTS=<folder> also writes the screens as html, to look at.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]).map((src) => [src, fs.readFileSync(path.join(repo, src), "utf8")]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const { lines } = require("../js/play-time.js");
const START = Date.UTC(2026, 11, 26, 1, 0, 0); // 09:00 in Taipei
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 5000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(5); }
  return false;
}

// kids: [[id, name, meta]]. saved: the localStorage of a phone that is opened again. at: its clock.
function phone({ kids = [["k1", "安安", {}]], saved, at = START } = {}) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  const p = { w, spoken, now: at, mono: 1000, hidden: false };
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
  w.setInterval = (fn, ms) => { if (ms === 2000) { p.tick = fn; return 0; } return ms === 250 ? every(() => { p.now += ms; fn(); }, 5) : every(fn, ms); };
  w.fetch = async (url) => (String(url).includes("manifest.json") ? { ok: true, status: 200, json: async () => manifest } : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const text = textOf[src.slice(src.indexOf("audio/"))];
    if (text) spoken.push(text);
    const one = {};
    this.now = one;
    setTimeout(() => { if (this.now === one) this.dispatchEvent(new w.Event("ended")); }, 1);
    return new Promise((resolve, reject) => { queueMicrotask(() => { if (this.now === one) resolve(); else reject(new Error("aborted")); }); });
  };
  w.HTMLMediaElement.prototype.pause = function pause() { this.now = null; };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  const store = saved || Object.assign({ "bobo.profiles.v1": JSON.stringify({ activeId: kids[0][0], profiles: kids.map(([id, name]) => ({ id, name, avatar: "🍊", color: "#F4A261" })) }) },
    ...kids.map(([id, , meta]) => ({ [`bobo.meta.v1.${id}`]: JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "rabbit", gamesKnown: [] }, meta)) })));
  Object.keys(store).forEach((key) => w.localStorage.setItem(key, store[key]));
  scripts.forEach(([, code]) => w.eval(code));
  const doc = w.document;
  Object.assign(p, {
    doc,
    q: (sel) => doc.querySelector(sel),
    all: (sel) => [...doc.querySelectorAll(sel)],
    tap: (el) => { p.now += 1100; el.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); },
    click: (sel) => { if (!p.q(sel)) throw new Error(`no ${sel}: ${doc.body.textContent.replace(/\s+/g, " ").slice(0, 200)}`); p.tap(p.q(sel)); },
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

// Every unit: the rest falls due while a question is on, which stays; the next one waits for the rest.
async function unit(name, meta, open, next, view) {
  const p = await ready(phone({ kids: [["k1", "安安", meta]] }));
  p.click(open);
  await until(() => p.screen() === view);
  p.pass(1720);
  check(p.screen() === view && !p.q(".brk-soon"), `${name}: with a minute left the question stays, without a word`);
  await next(p);
  check(await until(() => p.q(".brk-soon")) && p.spoken.includes(lines.soonRest), `${name}: before the next question the pet says it is near`);
  if (name === "學數學") p.shot("soon");
  check(await until(() => !p.q(".brk-soon")) && p.screen() === view, `${name}: then the question comes`);
  p.pass(100);
  check(p.screen() === view, `${name}: due in the middle of a question, nothing happens yet`);
  const coins = p.get("rewards").coins || 0;
  await next(p);
  check(await until(() => p.screen() === "rest" && p.spoken.includes(lines.rest)), `${name}: the pet sleeps, and says to look far away`);
  check((p.get("rewards").coins || 0) >= coins, `${name}: no coin is lost`);
  p.pass(590);
  check(p.screen() === "rest", `${name}: still resting after nearly 10 minutes`);
  p.pass(14);
  check(p.screen() === "wake" && await until(() => p.spoken.includes(lines.wake)), `${name}: the pet wakes up and waits for the child`);
  const from = p.spoken.length;
  p.click('[data-act="brk-go"]');
  check(await until(() => p.screen() === view && p.spoken.length > from), `${name}: ▶ goes on with the next question`);
}
const press = (act) => async (p) => { p.click(`[data-act="${act}"]`); };

const parts = {
  async units() {
    await unit("認識注音", { zhuyinLevelPick: 1 }, ".home-zy", press("zy-next"), "zhuyin-play");
    await unit("學英文", {}, ".home-en", press("en-next"), "english-play");
    await unit("學台語", {}, ".home-tw", press("tw-next"), "taigi-play");
    await unit("學數學", {}, ".home-math", press("mt-next"), "math-play");
    await unit("小小探險家", { exploreLevelPick: 1 }, ".home-ex", async (p) => {
      while (p.q('[data-act="ex-place"]')) p.click('[data-act="ex-place"]');
      if (p.q('[data-act="ex-guess"]')) p.click('[data-act="ex-guess"]');
      p.click('[data-act="ex-next"]');
    }, "explore-play");
  },

  // 說話練習: words, then a story and a small game, which are never stopped halfway.
  async daily() {
    const p = await ready(phone());
    p.click(".home-cta");
    await until(() => p.screen() === "item");
    p.pass(1690);
    p.click('[data-act="next"]');
    check(await until(() => p.q(".brk-soon")), "說話練習: the notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(120);
    p.click('[data-act="next"]');
    // The next word, or the reward of the finished small task first and then the rest.
    check(await until(() => p.screen() === "rest"), "說話練習: the rest");
    p.pass(604);
    p.click('[data-act="brk-go"]');
    const met = new Set();
    let rests = 0;
    for (let i = 0; i < 400 && p.screen() !== "day-done"; i += 1) {
      const s = p.screen();
      const inside = s === "game" || s === "listen-story" ? s : "";
      if (inside && !met.has(inside)) {
        met.add(inside);
        // Longer than a rest away from the last one, so it falls due in here.
        p.pass(1900);
        check(p.screen() === s && !p.q(".brk-soon"), `${inside}: due inside it, it is played to the end`);
        p.want = true;
      }
      if (s === "rest") { rests += 1; p.want = false; p.pass(604); p.click('[data-act="brk-go"]'); await sleep(5); continue; }
      const act = ['[data-act="next"]', '[data-act="choose"]:not([disabled])', '[data-act="ls-next"]', '[data-act="ls-place"]:not([disabled])', '[data-act="jump-help"]', '[data-act="continue-reward"]'].find((sel) => p.q(sel));
      const game = p.q('[data-screen="game"]');
      if (game && game.dataset.game === "listen") p.all('[data-act="hear-pick"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (game && game.dataset.game === "match") {
        // Every pair of the closed cards in turn, until all are found.
        const shut = p.all('[data-act="flip"]:not([disabled])').map((el) => el.dataset.i);
        const pairs = shut.flatMap((a, x) => shut.slice(x + 1).map((b) => [a, b]));
        pairs[i % pairs.length].forEach((n) => { const el = p.q(`[data-act="flip"][data-i="${n}"]:not([disabled])`); if (el) p.tap(el); });
        await sleep(720);
      }
      else if (game && game.dataset.game === "mole") p.all('[data-act="mole-tap"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (act) { const list = p.all(act); p.tap(list[i % list.length]); }
      await sleep(game ? 60 : 12);
    }
    if (p.screen() !== "day-done") console.log(`stopped at ${p.screen()} ${p.q("[data-game]") ? p.q("[data-game]").dataset.game : ""}: ${p.doc.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 160)}`);
    check(met.size === 2, `說話練習: met ${[...met].join(" and ")}`);
    check(rests >= 1, `說話練習: after them the rest came (${rests})`);
    },

  async rest() {
    let p = await ready(phone());
    p.pass(1500);
    check(p.played() > 1485 && p.played() <= 1500, `counted ${p.played()} s of 1500 on the home page`);
    p.gate(true, ".gear");
    p.pass(200);
    check(p.played() > 1485 && p.played() <= 1500 && p.screen() === "parent", "家長角落 does not count");
    p.click('[data-act="home"]');
    p.away(5);
    p.pass(20);
    check(p.played() > 1500 && p.played() <= 1522, "the background does not count");
    p.pass(180);
    check(await until(() => p.q(".brk-soon")) && p.screen() === "home", "on the home page: the notice first");
    await until(() => !p.q(".brk-soon"));
    p.pass(140);
    check(p.screen() === "rest", "then the rest, also without a question");
    p.shot("rest-10");
    p.pass(240);
    p.shot("rest-6");
    check(/還要休息 6 分鐘/.test(p.q("[data-brk-clock]").getAttribute("aria-label")), "the picture shows what is left");
    check(!p.q(".top") && !p.q('[data-act="home"]') && !p.q('[data-act="shop"]') && !p.q('.brk [data-act="parent"]'), "nothing leads back to play");
    // A child tries: the friend, the gear, any numbers.
    p.click('[data-act="brk-again"]');
    check(await until(() => p.spoken.includes(lines.asleep)), "a tap on the picture: I am still asleep");
    p.gate(false);
    check(p.screen() === "rest" && !p.q(".gate-sheet"), "a wrong answer closes the grown-ups' question");
    p.click('[data-act="brk-gate"]');
    p.shot("gate");
    p.click('[data-act="gate-close"]');
    // Refresh in the middle.
    const p2 = await ready(phone({ saved: p.keep(), at: p.now }));
    check(p2.screen() === "rest", "a refresh does not end the rest");
    p2.pass(200);
    check(p2.screen() === "rest", "and the time already rested counts");
    p2.pass(200);
    check(p2.screen() === "wake", "it ends on time");
    p2.shot("wake");
    p2.click('[data-act="brk-go"]');
    check(p2.screen() === "home", "▶ goes home when no question was waiting");
    // Closed during the rest, opened when it is over.
    const p3 = await ready(phone({ saved: p.keep(), at: p.now + 11 * 60000 }));
    check(p3.screen() === "home", "opened after the rest is over: straight home");
    // The clock is set back during the rest.
    const p4 = await ready(phone({ saved: p.keep(), at: p.now - 5 * 3600000 }));
    p4.pass(604);
    check(p4.screen() === "wake", "a clock that was set back: at most one whole rest");
    // The parent ends it.
    p.gate();
    check(p.screen() === "parent" && p.q('[data-act="rest-skip"]') && /休息中/.test(p.doc.body.textContent), "the right answer opens 家長角落");
    p.shot("parent-rest");
    p.click('[data-act="home"]');
    check(p.screen() === "rest", "going back without a change: still resting");
    p.gate();
    p.click('[data-act="rest-skip"]');
    p.click('[data-act="home"]');
    check(p.screen() === "home", "不休息: play goes on");
    p.pass(1500);
    check(p.screen() === "home", "and a whole 30 minutes start again");
    p.away(10);
    p.pass(1500);
    check(p.screen() === "home" && !p.q(".brk-soon"), "ten minutes in the background are a rest too");
  },

  // Every way into 家長角落 asks the multiplication (TY, 2026-12-26: 「要，先答乘法」), once.
  async door() {
    const p = await ready(phone({ kids: [["k1", "安安", { parentTab: "report" }]] }));
    const asked = () => Boolean(p.q(".gate-sum"));
    const inside = () => p.screen() === "parent" && !asked();
    p.click(".gear");
    check(asked() && p.screen() === "home" && !p.q('[data-act="day-limit"]') && !p.q('.overlay [data-act="parent"]'), "⚙️ on the home page: the question, over the page");
    p.shot("door");
    const before = p.played();
    p.pass(20);
    check(p.played() === before, "the time does not count while it is asked");
    p.click('[data-act="gate-close"]');
    check(p.screen() === "home" && !asked(), "返回: the home page again");
    p.gate(false, ".gear");
    check(p.screen() === "home" && !asked(), "a wrong answer: the home page again");
    // Press and hold, the way in there was before.
    p.q(".gear").dispatchEvent(new p.w.MouseEvent("pointerdown", { bubbles: true }));
    await sleep(750);
    check(asked() && p.screen() === "home", "holding ⚙️ asks as well");
    const sum = p.q(".gate-sum").textContent;
    p.doc.dispatchEvent(new p.w.MouseEvent("pointerup", { bubbles: true }));
    check(p.q(".gate-sum").textContent === sum, "and letting go changes nothing");
    answerGate(p.doc);
    check(inside() && p.get("meta").parentTab === "report" && p.q('.seg-btn.on').dataset.id === "report", "the right answer opens it, where it was left");

    // Inside, it is not asked again.
    p.click('[data-act="unit-cards"][data-id="math"]');
    p.click('.cards-back');
    check(inside(), "back from a unit's cards: not asked again");
    p.click('[data-act="parent-tab"][data-id="settings"]');
    p.click('[data-act="listen-level"][data-id="1"]');
    check(inside() && p.get("meta").listenLevel === 1, "a setting changes without another question");
    p.click('[data-act="add-profile"]');
    p.click('.view [data-act="parent"]');
    check(inside(), "back from a new child: not asked again");
    p.click('[data-act="rechoose-pet"]');
    p.click(".gear-hold");
    check(inside(), "back from choosing the friend: not asked again");
    p.away(2);
    check(inside(), "two minutes in another app: still open");
    p.away(6);
    check(p.screen() === "home" && !asked(), "six minutes away: the home page");
    p.click(".gear");
    check(asked(), "and then it is asked again");
    answerGate(p.doc);
    p.click('[data-act="home"]');
    p.click(".gear");
    check(asked(), "after the home page it is asked again");
    p.click('[data-act="gate-close"]');

    // A parent opens the cards and hands the phone over: once the child has played, 回家長 asks.
    p.gate(true, ".gear");
    p.click('[data-act="parent-tab"][data-id="report"]');
    p.click('[data-act="unit-cards"][data-id="zhuyin"]');
    check(p.screen() === "zhuyin", "the cards of 認識注音");
    p.click('[data-act="home"]');
    p.click(".home-zy");
    await until(() => p.screen() === "zhuyin-play");
    const shown = p.q("[data-screen]").textContent;
    p.click(".gear-hold");
    check(asked() && p.screen() === "zhuyin-play", "家長 in the middle of a question asks");
    p.shot("door-zy");
    p.click('[data-act="gate-close"]');
    check(p.screen() === "zhuyin-play" && p.q("[data-screen]").textContent === shown, "返回: the same question");
    await until(() => p.q('[data-act="zy-next"]'));
    p.gate(true, ".gear-hold");
    check(inside(), "the right answer opens it from a question");
    p.click('[data-act="home"]');
    check(p.screen() === "home", "and home from there");

    // The strip that says the voice did not play is a way in too, on every page a child sees.
    for (const route of ["home", "shop", "nest", "stories"]) {
      if (route !== "home") { if (!p.q(`[data-act="${route}"]`)) continue; p.click(`[data-act="${route}"]`); }
      const strip = p.doc.createElement("button");
      strip.dataset.act = "parent";
      p.doc.getElementById("app").appendChild(strip);
      p.tap(strip);
      check(asked() && p.screen() !== "parent", `the strip on ${route} asks`);
      p.click('[data-act="gate-close"]');
      if (p.q('[data-act="home"]')) p.click('[data-act="home"]');
    }

    // Opened again: asked again. From the rest: once.
    p.gate(true, ".gear");
    const p2 = await ready(phone({ saved: p.keep(), at: p.now + 1000 }));
    p2.click(".gear");
    check(p2.screen() === "home" && Boolean(p2.q(".gate-sum")), "a refresh in 家長角落: home, and asked again");
    p2.click('[data-act="gate-close"]');
    p2.pass(1790);
    await until(() => p2.q(".brk-soon"));
    await until(() => !p2.q(".brk-soon"));
    p2.pass(140);
    check(p2.screen() === "rest", "the rest");
    p2.gate();
    check(p2.screen() === "parent", "from the rest, one question");
    p2.click('[data-act="parent-tab"][data-id="report"]');
    p2.click('[data-act="unit-cards"][data-id="english"]');
    p2.click(".cards-back");
    check(p2.screen() === "parent" && !p2.q(".gate-sum"), "and no second one inside");
  },

  // 10 minutes of play, and a phone that still has the 15 of the first version.
  async short() {
    const p = await ready(phone({ kids: [["k1", "安安", { restEvery: 15 }]] }));
    p.pass(500);
    check(!p.q(".brk-soon"), "8 minutes: nothing yet");
    p.pass(20);
    check(await until(() => p.q(".brk-soon")), "8 and a half: the notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(70);
    check(p.screen() === "home", "a minute more to play");
    p.pass(30);
    check(p.screen() === "rest", "10 minutes: the rest");
    p.gate();
    check(p.q('[data-act="rest-every"].on').dataset.id === "10", "家長角落 shows 10");
  },

  async day() {
    let p = await ready(phone({ kids: [["k1", "安安", {}], ["k2", "小寶", {}]] }));
    check(p.screen() === "who", "two children: who plays?");
    p.pass(100);
    p.click('[data-act="use-profile"][data-id="k1"]');
    check(p.played() === 0, "choosing does not count");
    p.gate(true, ".gear");
    p.click('[data-act="parent-tab"][data-id="settings"]');
    p.shot("parent");
    p.click('[data-act="day-limit"][data-id="20"]');
    p.click('[data-act="rest-every"][data-id="20"]');
    p.click('[data-act="rest-for"][data-id="5"]');
    const meta = p.get("meta");
    check(meta.dayLimit === 20 && meta.restEvery === 20 && meta.restFor === 5, "the parent's picks are saved");
    check(p.all('[data-act="rest-every"]').map((el) => el.dataset.id).join() === "10,20,30,0", "10, 20, 30 or no rest");
    p.click('[data-act="rest-every"][data-id="0"]');
    check(!p.q('[data-act="rest-for"]'), "no rest: its length is not asked");
    p.click('[data-act="home"]');
    p.click(".home-math");
    p.pass(1120);
    p.click('[data-act="mt-next"]');
    check(await until(() => p.spoken.includes(lines.soonBye)), "the day's notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(100);
    check(p.screen() === "math-play", "the limit in the middle of a question: it stays");
    p.click('[data-act="mt-next"]');
    check(await until(() => p.screen() === "bye" && p.spoken.includes(lines.bye)), "the pet says goodbye");
    p.shot("bye");
    p.away(30);
    check(p.screen() === "bye", "half an hour later: still goodbye");
    const kept = p.keep();
    const p2 = await ready(phone({ saved: kept, at: p.now }));
    p2.click('[data-act="use-profile"][data-id="k1"]');
    check(p2.screen() === "bye", "a refresh does not give the time again");
    const p3 = await ready(phone({ saved: kept, at: p.now }));
    p3.click('[data-act="use-profile"][data-id="k2"]');
    check(p3.screen() === "home", "the other child has a time of its own");
    p.gate();
    check(/今天玩了 20 分鐘/.test(p.doc.body.textContent), "家長角落 shows today's minutes");
    p.shot("parent-bye");
    p.click('[data-act="time-more"]');
    p.click('[data-act="home"]');
    check(p.screen() === "home", "今天多玩 10 分鐘 opens the day again");
    p.pass(540);
    check(await until(() => p.q(".brk-soon")), "with its own notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(200);
    check(p.screen() === "bye", "until those are over");
    // Midnight, with the page left open.
    p.now = Date.UTC(2026, 11, 26, 15, 59, 50);
    p.pass(8);
    check(p.screen() === "bye", "ten seconds to midnight");
    p.pass(4);
    check(p.screen() === "home" && p.played() < 5, "a new day begins at midnight");
    p.pass(600);
    check(p.played() >= 588 && p.played() <= 604, "and is counted from zero");
    // The clock is set back to yesterday: yesterday's time is still used up.
    const p4 = await ready(phone({ saved: p.keep(), at: START + 6 * 3600000 }));
    p4.click('[data-act="use-profile"][data-id="k1"]');
    check(p4.screen() === "bye", "a clock set back to yesterday gives no more time");
  },
};

(async () => {
  const only = process.argv[2];
  for (const name of Object.keys(parts)) if (!only || only === name) await parts[name]();
  process.exit();
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
