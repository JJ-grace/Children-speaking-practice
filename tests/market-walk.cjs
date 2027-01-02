// Walk through 夜市小老闆 (學台語) in a simulated phone (jsdom): a child meets it right after the cards, serves five customers
// right and wrong, rings too early, puts the app away in the middle, and sees the end; at 困難 everything is remembered.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/market-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const M = require(path.join(repo, "js/taigi-market.js"));
const T = require(path.join(repo, "js/taigi.js"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const kid = "k1abc-mkt001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

function phone(meta) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  w.fetch = async (url) => (String(url).includes("manifest.json") ? { ok: true, status: 200, json: async () => manifest } : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const text = textOf[src.slice(src.indexOf("audio/"))];
    if (text) spoken.push(text);
    setTimeout(() => this.dispatchEvent(new w.Event("ended")), 3);
    return Promise.resolve();
  };
  w.HTMLMediaElement.prototype.pause = () => {};
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  const known = { "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.meta.v1.${kid}`]: JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "cat" }, meta)) };
  Object.keys(known).forEach((key) => w.localStorage.setItem(key, known[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  // Without 動物疊羅漢, the other game of 學台語: tests/taigi-tower-walk.cjs.
  const { pick } = w.BOBO.taigiGames;
  w.BOBO.taigiGames.pick = (box, ids, knows) => pick(box, ids.filter((id) => id !== "tower"), knows);
  const q = (sel) => w.document.querySelector(sel);
  const all = (sel) => [...w.document.querySelectorAll(sel)];
  const click = (sel) => { if (!q(sel)) throw new Error(`no ${sel}`); q(sel).dispatchEvent(new w.MouseEvent("click", { bubbles: true })); };
  // 下一題: in a game not right after another tap, and the first one only lights up what to play with (js/skip-guard.js).
  const skip = async (sel) => { if (q("[data-taps]")) await sleep(720); click(sel); if (q(".look-here")) { await sleep(720); click(sel); } };
  const until = async (fn, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await sleep(8); } return false; };
  const get = (name) => JSON.parse(w.localStorage.getItem(`bobo.${name}.v1.${kid}`) || "{}");
  const p = { w, q, all, click, skip, until, spoken, get, meta: () => get("meta"), coins: () => get("rewards").coins || 0,
    stage: () => (q(".mk-stage") ? q(".mk-stage").className.split(" ")[1] : ""),
    lit: () => all(".mk-lamp.on").length,
    shelf: () => all(".mk-food").map((el) => el.dataset.key),
    plate: () => all(".mk-slot.on").length,
    places: () => all(".mk-slot").length,
    take: (key) => click(`.mk-food[data-key="${key}"]`),
    ring: () => click('[data-act="mk-bell"]'),
    hide: (hidden) => { Object.defineProperty(w.document, "visibilityState", { value: hidden ? "hidden" : "visible", configurable: true }); w.document.dispatchEvent(new w.Event("visibilitychange")); } };
  return p;
}
async function open(p) { await p.until(() => p.q('.home-learn [data-act="taigi"]')); await sleep(60); p.click('.home-learn [data-act="taigi"]'); }
// Skips to the market. Gives the kinds of the questions before it, or null when the round has none.
async function toMarket(p) {
  const kinds = [];
  while (!p.q(".mk-stage")) {
    const page = p.q('[data-screen="taigi-play"]');
    if (!page || page.dataset.phase === "done") return null;
    kinds.push(page.dataset.step);
    p.spoken.length = 0;
    await p.skip('[data-act="tw-next"]');
    await sleep(10);
  }
  return kinds;
}
// What the customer asked for, heard: the last words said.
async function order(p, i) {
  await p.until(() => p.stage() === "want" && p.lit() === i && p.q(".mk-bubble.on") && !p.q(".mk-bubble.talk"), 9000);
  const n = p.places();
  const words = p.spoken.filter((line) => line.startsWith("tw:")).map((line) => line.slice(3));
  return n === 1 ? words.slice(-1) : words.slice(-n);
}

async function one() {
  const p = phone({ taigiLevelPick: 1, taigi: { next: "fruits", fruits: ["弓蕉", "蘋果", "西瓜"] } });
  await open(p);
  const kinds = await toMarket(p);
  check(JSON.stringify(kinds) === '["meet","meet","meet"]', `the next round has it, right after the cards (${kinds})`);
  const coins = p.coins();
  for (let i = 0; i < 5; i += 1) {
    const [want] = await order(p, i);
    const shelf = p.shelf();
    check(shelf.length === 3 && shelf.includes(want), `customer ${i + 1} wants ${want} (${shelf.join(" ")})`);
    if (i === 0) {
      check(p.spoken.includes(M.LINES.how) && p.q(`.mk-food[data-key="${want}"] .mk-hand`), "the rule is said, and a hand points at it");
      p.spoken.length = 0;
      p.ring();
      check(await p.until(() => p.spoken.includes(M.LINES.more) && p.spoken.includes(`tw:${want}`), 2000) && p.lit() === 0, "ringing with an empty plate: there is still a place");
      await order(p, 0);
    }
    if (i === 1) {
      const wrong = shelf.find((key) => key !== want);
      p.spoken.length = 0;
      p.take(wrong);
      check(await p.until(() => p.spoken.includes(`tw:${wrong}`), 600) && p.plate() === 1, `${wrong} lies on the plate and says its name`);
      p.click(".mk-slot.on");
      check(p.plate() === 0, "a tap on the plate takes it back");
      p.take(wrong);
      await sleep(30);
      p.spoken.length = 0;
      p.ring(); p.ring();
      check(await p.until(() => p.stage() === "no", 1500) && p.q(`.mk-pet.now.gag-${M.gagOf(wrong)} .mk-toy`), `the customer plays with the ${wrong}`);
      check(await p.until(() => p.spoken.slice(0, 3).join(" ") === `答錯囉，沒關係。 再聽一次，找找看。 tw:${want}`, 2500), p.spoken.join(" "));
      await p.until(() => p.stage() === "want");
      check(p.plate() === 0 && !p.q(".hinted") && p.lit() === 1, "the plate is empty again");
      p.take(wrong);
      p.spoken.length = 0;
      p.ring();
      await p.until(() => p.stage() === "no", 1500);
      check(await p.until(() => p.q(`.mk-food.hinted[data-key="${want}"]`), 5000) && p.spoken[0] === "在這裡。" && p.spoken.includes(`tw:${want}`), `the second time it is shown: ${p.spoken.join(" ")}`);
    }
    if (i === 2) {
      p.hide(true);
      await sleep(300);
      p.spoken.length = 0;
      p.hide(false);
      check(await p.until(() => p.spoken.includes(`tw:${want}`), 2000) && p.lit() === 2, "put away and taken out: the same customer asks once more");
      await order(p, 2);
      const other = shelf.find((key) => key !== want);
      p.take(other);
    }
    p.take(want);
    check(p.plate() === 1 && p.q(".mk-bell.ready"), "one place: the newest thing lies there, the bell is lit");
    await sleep(20);
    p.spoken.length = 0;
    p.ring();
    check(await p.until(() => p.stage() === "yum", 1500) && p.lit() === i + 1, `lantern ${i + 1}`);
    check(await p.until(() => p.spoken.join(" ").endsWith(`你答對了！ tw:${want}`), 1500), p.spoken.join(" "));
  }
  check(await p.until(() => p.stage() === "full", 5000) && p.all(".mk-pet.end .mk-held").length === 5, "all lanterns lit, all five eat");
  check(p.coins() === coins + 1, "one customer got something wrong first: a coin");
  check(!!p.q(".btn-primary.zy-skip") && await p.until(() => p.spoken.includes(M.LINES.full), 2000), "told, with the big 下一題");
  check(await p.until(() => p.q(".mk-pet.end.said"), 4000), "each word is said once more");
  p.click('[data-act="tw-again"]');
  await sleep(50);
  check(p.stage() === "full" && p.coins() === coins + 1, "再看一次, without another coin");
  await p.skip('[data-act="tw-next"]');
  check(!p.q(".mk-stage") && p.meta().gamesKnown.includes("market") && p.meta().taigiGames.market === 1 && Object.keys(p.meta().played.taigi).length >= 5, "the round goes on, and it is known now");
  while (p.q('[data-act="tw-next"]')) { await p.skip('[data-act="tw-next"]'); await sleep(10); }
  check(!!p.q('[data-phase="done"]'), "the round ends as always");
  const score = p.get("rewards").score;
  check(JSON.stringify(score).includes("taigi"), "the answers count for 學台語");
  p.click('[data-act="tw-open"]');
  check(await toMarket(p) === null, "the next round has no game");
  p.click('[data-act="tw-open"]');
  check(await toMarket(p) !== null, "the one after that has it again");
}

async function hard() {
  const p = phone({ taigiLevelPick: 3, gamesKnown: ["market"], taigi: { next: "fruits", fruits: T.FRUITS.map((one) => one.key).concat("菝仔"), food: T.FOOD.map((one) => one.key), snack: T.MORE.snack.map((one) => one.key), snack2: T.MORE.snack2.map((one) => one.key) } });
  await open(p);
  await toMarket(p);
  check(!p.q(".view.mk").innerHTML.includes("guava"), "芭樂, met on this phone before it was taken out, does not stop anything");
  const coins = p.coins();
  for (let i = 0; i < 5; i += 1) {
    const want = await order(p, i);
    check(want.length === M.RULES[3].wants[i] && p.shelf().length === 6 && want.every((key) => p.shelf().includes(key)), `wants ${want.join(" ")}`);
    if (i === 0) check(!p.spoken.includes(M.LINES.how) && !p.q(".mk-hand"), "no rules any more");
    p.spoken.length = 0;
    if (i < 2) {
      // one thing right, one wrong
      const wrong = p.shelf().find((key) => !want.includes(key));
      want.slice(0, -1).concat(wrong).forEach((key) => p.take(key));
      check(p.plate() === want.length && !p.spoken.length, "things taken say nothing at 困難");
      p.ring();
      await p.until(() => p.stage() === "no", 1500);
      check(p.all(".mk-slot.kept").length === want.length - 1, "what is right stays on the plate");
      await p.until(() => p.stage() === "want" && !p.q(".mk-bubble.talk"), 6000);
      p.click(".mk-slot.kept");
      check(p.plate() === want.length - 1, "and cannot be taken away by mistake");
      p.take(want[want.length - 1]);
    } else want.slice().reverse().forEach((key) => p.take(key));
    p.ring();
    check(await p.until(() => p.stage() === "yum", 1500), "in any order");
  }
  check(await p.until(() => p.stage() === "full", 6000) && p.coins() === coins, "two customers got something wrong: no coin");
}

async function fewWords() {
  const p = phone({ taigiLevelPick: 1 });
  await open(p);
  check(await toMarket(p) === null, "somebody quite new has the plain round first");
}

Promise.all([one(), hard(), fewWords()].map((run) => run.catch((err) => { console.log("FAIL", err.stack); process.exitCode = 1; }))).then(() => process.exit(process.exitCode || 0));
