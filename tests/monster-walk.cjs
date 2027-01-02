// Walk through 挑食怪獸 (認識注音) in a simulated phone (jsdom): a child meets it in the very next round, feeds it right and
// wrong, lets one go by, feeds two monsters at 困難, puts the app away in the middle, and sees the end.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/monster-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const M = require(path.join(repo, "js/zy-monster.js"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const kid = "k1abc-mon001";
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
    [`bobo.meta.v1.${kid}`]: JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "bobo", zhuyinWords: ["plane", "apple", "cat", "elephant"] }, meta)) };
  Object.keys(known).forEach((key) => w.localStorage.setItem(key, known[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  const q = (sel) => w.document.querySelector(sel);
  const all = (sel) => [...w.document.querySelectorAll(sel)];
  const click = (sel) => { if (!q(sel)) throw new Error(`no ${sel}`); q(sel).dispatchEvent(new w.MouseEvent("click", { bubbles: true })); };
  // 下一題: in a game not right after another tap, and the first one only lights up what to play with (js/skip-guard.js).
  const skip = async (sel) => { if (q("[data-taps]")) await sleep(720); click(sel); if (q(".look-here")) { await sleep(720); click(sel); } };
  const until = async (fn, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return true; await sleep(8); } return false; };
  const get = (name) => JSON.parse(w.localStorage.getItem(`bobo.${name}.v1.${kid}`) || "{}");
  const p = { w, q, all, click, skip, until, spoken, meta: () => get("meta"), coins: () => get("rewards").coins || 0,
    stage: () => (q(".zm-stage") ? q(".zm-stage").className.split(" ")[1] : ""),
    now: () => { const el = q(".zm-thing.now"); return el ? M.THINGS.find((one) => one.word === el.getAttribute("aria-label")) : null; },
    at: () => Number((q(".zm-thing.now") || { dataset: {} }).dataset.value),
    bibs: () => all(".zm-mon text").map((el) => el.textContent),
    hide: (hidden) => { Object.defineProperty(w.document, "visibilityState", { value: hidden ? "hidden" : "visible", configurable: true }); w.document.dispatchEvent(new w.Event("visibilitychange")); } };
  return p;
}
async function toMonster(p) {
  await p.until(() => p.q('.home-zy[data-act="zhuyin"]'));
  await sleep(60);
  p.click('.home-zy[data-act="zhuyin"]');
  const kinds = [];
  while (!p.q(".zm-stage")) { kinds.push(p.q('[data-screen="zhuyin-play"]').dataset.step); if (kinds.length > 12) throw new Error(`no monster: ${kinds}`); await p.skip('[data-act="zy-next"]'); await sleep(10); }
  return kinds;
}
const here = (p, i) => p.until(() => p.stage() === "here" && (i === undefined || p.at() === i), 9000);

async function one() {
  const p = phone({ zhuyinLevelPick: 1, gamesKnown: ["tone"] });
  const kinds = await toMonster(p);
  check(kinds.every((kind) => kind === "meet"), `the next round has it, before all other questions (${kinds.join(", ")})`);
  const [sym] = p.bibs();
  check(await here(p, 0) && p.spoken.slice(-4).join("").includes(M.askLine(sym) + M.LINES.how), `it says ${M.askLine(sym)}${M.LINES.how}`);
  check(p.now().sym === sym && !!p.q(".zm-hand"), "the first thing is one it likes, and a hand points at it");
  await sleep(M.RULES[1].stay + 500);
  check(p.at() === 0 && p.stage() === "here", "the first time it waits for the tap");
  const coins = p.coins();
  let wrong = 0;
  let passed = null;
  const eaten = [];
  const total = M.RULES[1].good + M.RULES[1].other;
  for (let i = 0; i < total + 1; i += 1) {
    if (!await here(p, i)) { check(false, `thing ${i}: ${p.stage()}`); return; }
    const thing = p.now();
    await p.until(() => p.spoken[p.spoken.length - 1] === thing.word, 500);
    check(p.spoken[p.spoken.length - 1] === thing.word, `${thing.word} is said as it stands in the middle`);
    if (i === 1) {
      p.hide(true);
      await sleep(900);
      check(p.at() === 1, "put away: nothing moves on");
      p.spoken.length = 0;
      p.hide(false);
      check(await p.until(() => p.spoken.includes(thing.word), 2000) && p.at() === 1, "taken out again: the same thing, said once more");
      p.click('[data-act="zy-again"]');
      check(await p.until(() => p.spoken.includes(M.askLine(sym)) && p.stage() === "here", 2000), "再聽一次 says what it eats");
      await sleep(30);
    }
    if (thing.sym === sym && !passed && i > 0) {
      passed = thing;
      p.spoken.length = 0;
      check(await p.until(() => p.spoken.includes(M.isLine(sym)) && p.spoken.includes(M.LINES.back), 6000) && p.all(".zm-thing").length === total + 1, `${thing.word} goes by: ${p.spoken.join("")}`);
    } else if (thing.sym === sym) {
      p.click(i % 2 ? ".zm-mon" : ".zm-thing.now");
      check(await p.until(() => p.stage() === "eat", 300), `${thing.word} is eaten`);
      eaten.push(thing.word);
      check(p.all(".zm-dots .on").length === eaten.length, `${eaten.length} eaten`);
    } else if (!wrong) {
      wrong += 1;
      p.spoken.length = 0;
      p.click(".zm-thing.now");
      p.click(".zm-mon"); // once more at once: nothing
      check(await p.until(() => p.all(".zm-thing.hat").length === 1, 2000), `${thing.word} lands on the pet's head`);
      check(await p.until(() => p.spoken.length >= 3, 2000) && p.spoken.slice(0, 3).join("") === `答錯囉，沒關係。${thing.word}${M.notLine(sym)}`, p.spoken.join(""));
    }
  }
  check(await p.until(() => p.stage() === "full", 6000) && eaten.includes(passed.word), "full, also of the one that came back");
  check(p.q('[data-screen="zhuyin-play"]').dataset.phase === "feedback" && !!p.q(".btn-primary.zy-skip"), "the big 下一題");
  check(p.coins() === coins + 1, "two slips: a coin");
  p.spoken.length = 0;
  check(await p.until(() => p.spoken.includes(M.LINES.thanks), 12000) && p.all(".zm-bubble").length === M.RULES[1].good && eaten.every((word) => p.spoken.includes(word)), `everything comes out again: ${p.spoken.join(" ")}`);
  p.click('[data-act="zy-again"]');
  check(p.stage() === "full" && p.coins() === coins + 1, "再看一次, without another coin");
  await p.skip('[data-act="zy-next"]');
  check(!p.q(".zm-stage") && p.meta().gamesKnown.includes("monster") && p.meta().played.monster[sym] > 0, "the round goes on, and it is known now");
}

async function two() {
  const p = phone({ zhuyinLevelPick: 3, zhuyinHouse: { last: "" }, gamesKnown: ["tone", "house"] });
  await toMonster(p);
  check(p.bibs().length === 2 && !p.q(".zm-pet"), `two monsters: ${p.bibs().join(" ")}`);
  const coins = p.coins();
  for (let i = 0; i < 8; i += 1) {
    if (!await here(p, i)) { check(false, `thing ${i}: ${p.stage()}`); return; }
    const thing = p.now();
    const who = p.bibs().indexOf(thing.sym);
    if (i === 1) { await sleep(1500); check(p.at() === 1, "it waits as long as the child likes"); }
    if (i === 2) {
      p.spoken.length = 0;
      p.click(`.zm-mon.m${1 - who}`);
      check(await p.until(() => p.spoken.includes(M.notLine(p.bibs()[1 - who])), 2500), p.spoken.join(""));
      check(await p.until(() => p.stage() === "here" && p.at() === 2, 4000), "the wrong one gives it back");
    }
    p.click(`.zm-mon.m${who}`);
    check(await p.until(() => p.stage() === "eat", 400), `${thing.word} for ${thing.sym}`);
  }
  check(await p.until(() => p.stage() === "full", 6000) && p.coins() === coins + 1, "both are full, a coin with one slip");
  check(p.spoken.includes(M.LINES.full) || await p.until(() => p.spoken.includes(M.LINES.full), 800), "full is said");
  check(p.meta().gamesKnown.includes("monster-two"), "the rule with two is known");
}

async function lazy() {
  const p = phone({ zhuyinLevelPick: 2, gamesKnown: ["tone", "house", "monster", "road"], zhuyinHouse: { last: "house" } });
  const kinds = await toMonster(p);
  check(kinds.length >= 1, `later it comes among the questions (after ${kinds.join(", ")})`);
  check(await here(p, 0) && p.spoken.includes(M.LINES.bib) && !p.spoken.includes(M.LINES.how) && !p.q(".zm-hand"), "no rules any more, and the symbol is not said");
  const coins = p.coins();
  check(await p.until(() => p.stage() === "full", 100000) && p.coins() === coins, "nobody taps: it comes to its end by itself, without a coin");
  const q = phone({ zhuyinLevelPick: 2, zhuyinWords: [] });
  await q.until(() => q.q('.home-zy[data-act="zhuyin"]'));
  await sleep(60);
  q.click('.home-zy[data-act="zhuyin"]');
  check(!q.w.document.body.innerHTML.includes("zm-stage"), "somebody quite new starts without it");
}

Promise.all([one(), two(), lazy()].map((run) => run.catch((err) => { console.log("FAIL", err.stack); process.exitCode = 1; }))).then(() => process.exit(process.exitCode || 0));
