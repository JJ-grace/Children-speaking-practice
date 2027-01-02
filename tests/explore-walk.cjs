// Walk through 小小探險家 in a simulated phone (jsdom): the amber button on the home screen goes straight
// into a round; every question is guessed, some right and some not, and always shows the same
// reveal; 排排看 with a picture taken back; a refresh halfway; the page in 家長.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/explore-walk.cjs
// SHOTS=<folder> also writes each screen as html, to look at.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const explore = require("../js/explore.js");
const kid = "k1abc-exp001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

// One phone; saved holds its localStorage, so a second one is the same phone after a refresh.
function phone(saved) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  const lit = []; // [what is said, the card that is lit at that moment]
  let slow = 3; // how long a recording plays here, in ms
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const file = src.slice(src.indexOf("audio/"));
    const text = textOf[file];
    if (text) spoken.push(text);
    const play = {};
    this.now = play;
    setTimeout(() => {
      if (this.now !== play) return; // cut off by another line
      if (text) lit.push([text, [...w.document.querySelectorAll(".ex-card.saying")].map((el) => el.dataset.value).join("+")]);
      this.dispatchEvent(new w.Event("ended"));
    }, slow);
    // As in a browser: a play that is cut off by the next one is rejected.
    return new Promise((resolve, reject) => { queueMicrotask(() => { if (this.now === play) resolve(); else reject(new Error("aborted")); }); });
  };
  w.HTMLMediaElement.prototype.pause = function pause() { this.now = null; };
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => check(false, `[page error] ${a.join(" ")}`);
  Object.keys(saved).forEach((key) => w.localStorage.setItem(key, saved[key]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  const doc = w.document;
  const q = (sel) => doc.querySelector(sel);
  const all = (sel) => [...doc.querySelectorAll(sel)];
  const tap = (el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const click = (sel) => { if (!q(sel)) throw new Error(`no ${sel}: ${doc.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 200)}`); tap(q(sel)); };
  const get = (name) => JSON.parse(w.localStorage.getItem(`bobo.${name}.v1.${kid}`) || "{}");
  const keep = () => Object.fromEntries(Array.from({ length: w.localStorage.length }, (_, i) => w.localStorage.key(i)).map((key) => [key, w.localStorage.getItem(key)]));
  return { w, spoken, lit, pace: (ms) => { slow = ms; }, doc, q, all, tap, click, meta: () => get("meta"), coins: () => get("rewards").coins || 0, keep };
}
async function until(fn, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(10); }
  return false;
}

function shot(p, name) {
  if (!process.env.SHOTS) return;
  fs.mkdirSync(process.env.SHOTS, { recursive: true });
  fs.writeFileSync(path.join(process.env.SHOTS, `${name}.html`), p.doc.body.innerHTML);
}

// What can be said about a question: 看地圖 has a line for each building and each way.
const texts = (row) => ({ now: [row.now].concat(Object.values(row.nows || {})), why: [row.why].concat((row.ways || []).map((way) => way.why)) });

// Quick second taps on the arrow are ignored; the walk's clock is moved on past that.
const rested = async (p) => { const now = p.w.Date.now; const at = now() + 1000; p.w.Date.now = () => Math.max(at, now()); };

const seen = new Set();
// One round. right(step number): guess right or not. stopAt: leave after so many questions.
async function playRound(p, right, stopAt, waits = {}) {
  const ids = [];
  const view = () => p.q('[data-screen="explore-play"]');
  for (let guard = 0; guard < 20; guard += 1) {
    if (!view() || view().dataset.phase === "done") break;
    if (stopAt && ids.length === stopAt) break;
    const id = view().dataset.id;
    const row = explore.byId(id);
    ids.push(id);
    if (!seen.has(id)) shot(p, `${id}-1`);
    await until(() => [row.say].concat(row.turn ? row.turn.say : [], (row.ways || []).map((way) => way.say)).some((line) => p.spoken.includes(line)));
    // Every card is named as it lies, after its number, and is the only one lit meanwhile. The first
    // time each question is heard to the end; the other times the child taps halfway.
    if (!seen.has(id)) {
      const names = p.all(".ex-cards button.ex-card").map((el) => el.dataset.value);
      const label = (name) => `${explore.SAYS[id][name]}。`.replace("？。", "？");
      const want = names.flatMap((name, i) => (row.order ? [] : [[explore.NUMBERS[i], name]]).concat([[label(name), name]]));
      await until(() => p.lit.length && p.lit[p.lit.length - 1][0] === want[want.length - 1][0] && !p.q(".ex-card.saying"));
      check(JSON.stringify(p.lit.slice(-want.length)) === JSON.stringify(want), `${id}: said and lit in order: ${p.lit.slice(-want.length).map((one) => one.join(" ")).join(" / ")}`);
      check(p.all(".ex-cards .ex-no").map((el) => el.textContent).join("") === (row.order ? "" : "123".slice(0, names.length)), `${id}: ${row.order ? "no numbers beside the places" : "numbered as they lie"}`);
    }
    const before = p.coins();
    const said = p.spoken.length;
    const own = right(ids.length);
    if (row.order) {
      const names = row.order.filter((name) => p.q(`[data-act="ex-place"][data-value="${name}"]`));
      p.click(`[data-act="ex-place"][data-value="${names[1]}"]`);
      const taken = p.all('[data-act="ex-take"]:not([disabled])');
      p.tap(taken[taken.length - 1]);
      check(p.all('[data-act="ex-place"]').length === names.length, "排排看: a placed picture can be taken back");
      (own ? names : names.slice().reverse()).forEach((name) => p.click(`[data-act="ex-place"][data-value="${name}"]`));
    } else {
      const cards = p.all('[data-act="ex-guess"]');
      const turned = row.turn && p.q(".ex-scene .flip");
      // 看地圖: the building at the end of the way that was asked, by where it is drawn.
      const way = row.ways && ["左轉", "一直往前走", "右轉"].findIndex((word) => p.spoken.slice().reverse().find((line) => line.startsWith("走到公園")).includes(word));
      const PICS = { school: "school", post: "post-office", library: "library" };
      const spot = (name) => { const el = p.all(".ex-town image").find((img) => img.getAttribute("href").endsWith(`/${PICS[name]}.webp`)); return [Number(el.getAttribute("x")), Number(el.getAttribute("y"))]; };
      const byWay = [(a, b) => spot(a)[0] - spot(b)[0], (a, b) => spot(a)[1] - spot(b)[1], (a, b) => spot(b)[0] - spot(a)[0]];
      const answer = row.ways ? row.guesses.slice().sort(byWay[way])[0] : turned ? row.turn.right : row.right;
      check(cards.filter((el) => el.dataset.value === answer).length === 1, `${id}: the right picture is there (${cards.map((el) => el.dataset.value).join(", ")})`);
      p.tap(cards.find((el) => (el.dataset.value === answer) === own));
    }
    check(view().dataset.phase === "reveal", `${id}: the reveal comes at once after a ${own ? "right" : "wrong"} guess`);
    p.click('[data-act="ex-next"]');
    check(view().dataset.phase === "reveal" && view().dataset.id === id, `${id}: a second tap that lands on the arrow does not skip the reveal`);
    if (!seen.has(id)) shot(p, `${id}-2`);
    seen.add(id);
    // 寵物救援隊: first what the tool that was picked does, then the right one (tests/rescue-walk.cjs).
    if (row.ends && !own) {
      check(Object.values(row.ends).some((line) => view().textContent.includes(line)), `${id}: the ending of that tool`);
      for (let i = 0; i < 80 && !view().textContent.includes(row.why); i += 1) await new Promise((ok) => setTimeout(ok, 50));
    }
    check(texts(row).now.some((line) => view().textContent.includes(line)) && texts(row).why.some((line) => view().textContent.includes(line)) && !!p.q(".ex-reveal svg"), `${id}: it shows what happened and why`);
    check(p.coins() === before + (own ? 1 : 0), `${id}: ${own ? "a coin" : "no coin"}`);
    await until(() => texts(row).why.some((line) => p.spoken.slice(said).includes(line)));
    const heard = p.spoken.slice(said);
    check(texts(row).now.some((line) => heard.includes(line)) && heard.includes(explore.LINES.guessed) === own, `${id}: ${heard.join(" ")}`);
    check(await until(() => !!p.q(".ex-go.told .ico-next")), `${id}: when all is said the big arrow bounces`);
    // It stays: a long look at the first and the last one, a short one at the others.
    await sleep(waits[ids.length] || 30);
    check(view().dataset.phase === "reveal" && view().dataset.id === id, `${id}: the reveal stays until the arrow is tapped`);
    if (waits[ids.length]) {
      const art = p.q(".ex-reveal svg");
      const from = p.spoken.length;
      p.click('[data-act="ex-again"]');
      check(p.q(".ex-reveal svg") !== art && !p.q(".ex-go.told"), `${id}: 再看一次 starts the drawing over`);
      check(await until(() => !!p.q(".ex-go.told")) && texts(row).why.some((line) => p.spoken.slice(from).includes(line)) && p.coins() === before + (own ? 1 : 0), `${id}: and says it again, with no second coin`);
    }
    await rested(p);
    p.click('[data-act="ex-next"]');
    const after = view().dataset.id;
    check(view().dataset.phase === "done" || after !== id, `${id}: the arrow goes on`);
    if (view().dataset.phase !== "done") {
      p.click('[data-act="ex-next"]');
      check(view().dataset.id === after, `${after}: a double tap does not skip it`);
    }
  }
  return ids;
}

(async () => {
  // The record holds 餅乾搬家了, a question that was taken out.
  const first = {
    "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.rewards.v1.${kid}`]: require("./all-played.cjs"),
    [`bobo.meta.v1.${kid}`]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo", exploreNap: false, exploreMet: ["moved"], exploreKnown: ["moved"], played: { explore: { moved: 5 } } }),
  };
  let p = phone(first);
  await sleep(300);
  shot(p, "home");
  check(p.all(".home-learn > button").map((b) => b.dataset.act).slice(1).join() === "math,explore,zhuyin,english,taigi", "home: 說話練習, 學數學, 小小探險家, then 注音, 英文, 台語");
  check(!!p.q(".home-ex .ico-explore"), "小小探險家 shows a leaf under a magnifying glass");
  p.click('[data-act="explore"]');
  check(!!p.q('[data-screen="explore-play"]'), "the home button goes straight into a round");
  const a = await playRound(p, () => true, 2);
  check(a.every((id) => p.meta().exploreMet.includes(id) && p.meta().exploreKnown.includes(id)), `halfway, ${a.join(", ")} are kept`);
  p = phone(p.keep());
  await sleep(300);
  // The first phone's clock was moved on (rested); this one goes on from there, not from before it.
  const clock = p.w.Date.now;
  p.w.Date.now = () => clock() + 10000;
  p.click('[data-act="explore"]');
  const b = await playRound(p, (n) => n % 2 === 0, 0, { 1: 5000, 5: 5000 });
  check(b.length === 5 && !b.some((id) => a.includes(id)), `after a refresh a round of new questions: ${b.join(", ")}`);
  check(p.q('[data-screen="explore-play"]').dataset.phase === "done" && p.all(".ex-found .ex-mini").length === 5, "the end shows the five found pictures");
  shot(p, "done");
  check(p.meta().exploreRounds.length === 1 && p.meta().exploreRounds[0].right === 2, "2 of 5 guessed right is kept for 自動");
  // (寵物救援隊 comes again as a game, missed or not: tests/explore-rescue.test.js.)
  // One question a round is guessed wrong (the third), and one that was missed before comes back.
  const missedAt = new Map(b.filter((_, i) => i % 2 === 0).map((id) => [id, -1]));
  const waited = [];
  for (let i = 0; i < Math.ceil(explore.KEYS.length / explore.ROUND) + 60; i += 1) {
    const chip = p.doc.createElement("button");
    chip.dataset.act = "ex-pick-level";
    chip.dataset.id = String(i % 2 ? 2 : 3);
    p.doc.getElementById("app").appendChild(chip);
    p.tap(chip);
    p.click('[data-act="ex-open"]');
    const fresh = seen.size < 300;
    const ids = await playRound(p, (n) => n !== 3);
    if (fresh) waited.push(ids.filter((id) => missedAt.has(id) && !explore.isRescue(id)).map((id) => i - missedAt.get(id)));
    ids.forEach((id, n) => { if (n === 2) missedAt.set(id, i); else missedAt.delete(id); });
    if (seen.size === explore.KEYS.length) break;
  }
  check(waited.every((list) => list.length <= 1) && waited.filter((list) => list.length).length > waited.length / 2, `a missed question comes back, one a round: ${waited.filter((list) => list.length).length} of ${waited.length} rounds`);
  check(Math.min(...waited.flat()) > 4, `and only after four other rounds: ${Math.min(...waited.flat())}`);
  check(p.meta().exploreMet.filter((id) => id !== "moved").length === explore.KEYS.length && seen.size === explore.KEYS.length, `all ${seen.size} questions were seen`);
  // A tap while the cards are being named: the voice and the light stop at once.
  const chip = p.doc.createElement("button");
  chip.dataset.act = "ex-pick-level";
  chip.dataset.id = "2";
  p.doc.getElementById("app").appendChild(chip);
  p.tap(chip);
  p.pace(60);
  for (let tries = 0; tries < 9; tries += 1) {
    p.click('[data-act="ex-open"]');
    if (p.q('[data-act="ex-guess"]')) break;
  }
  await until(() => p.q(".ex-card.saying"));
  shot(p, "saying");
  const asked = p.spoken.length;
  p.click('[data-act="ex-again"]');
  check(!p.q(".ex-card.saying") && p.spoken[asked].length > 2, "再聽一次 starts over with the question");
  check(await until(() => p.q(".ex-card.saying")) && p.q(".ex-card.saying") === p.q(".ex-card") && p.spoken.slice(asked)[1] === "一，", "and then names the cards again, from the first");
  await sleep(150);
  check(p.all(".ex-card.saying").length === 1, "the one before does not put the light out");
  const now = explore.byId(p.q('[data-screen="explore-play"]').dataset.id);
  const cards = Object.values(explore.SAYS[now.id]).map((text) => `${text}。`).concat(explore.NUMBERS);
  const until0 = p.spoken.length;
  p.click('[data-act="ex-guess"]');
  check(!p.q(".ex-card") && !!p.q(".ex-reveal"), "a tap while a card is said goes straight to the reveal");
  await sleep(400);
  check(p.spoken.length > until0 && !p.spoken.slice(until0).some((text) => cards.includes(text)), `and no other card is said: ${p.spoken.slice(until0).join(" ")}`);
  p.pace(3);
  chip.dataset.act = "explore";
  p.doc.getElementById("app").appendChild(chip);
  p.tap(chip);
  await rested(p);
  p.click('[data-act="ex-next"]');
  check(await until(() => p.q(".dots i.on")), "下一題 skips a question");
  const parent = p.doc.createElement("button");
  parent.dataset.act = "parent";
  p.doc.getElementById("app").appendChild(parent);
  p.tap(parent);
  answerGate(p.doc);
  p.click('[data-act="fold"][data-id="score-explore"]');
  const card = p.q('[data-fold="score-explore"]').textContent.replace(/\s+/g, " ");
  const known = p.meta().exploreKnown.filter((id) => explore.KEYS.includes(id)).length;
  check(card.includes(`答對過 ${known} / ${explore.KEYS.length} 題`) && /\d+% ?\d+ \/ \d+/.test(card), `家長 shows how many were right (${card.slice(0, 120)})`);
  shot(p, "parent");
  p.click('[data-act="fold"][data-id="cards"]');
  p.click('[data-act="unit-cards"][data-id="explore"]');
  check(p.all(".ex-shelf .ex-mini.on").length === explore.KEYS.length, "家長: every question has its card");
  shot(p, "cards");
  p.click('[data-act="ex-look"][data-key="melon"]');
  check(!!p.q(".ex-look .ex-reveal svg"), "a card opens its reveal");
  shot(p, "look");
  p.click('[data-act="ex-look-close"]');
  p.click(".cards-back");
  check(!!p.q('[data-screen="parent"]'), "回家長 goes back to 家長");
  // Nearly all 中等 and 困難 questions used up: 簡單 ones come in (TY, 2027-01-01), unless a parent picked 困難.
  const harder = explore.KEYS.filter((id) => explore.byId(id).level > 1);
  const met = harder.slice(0, harder.length - explore.levelOf(3).few + 1);
  for (const pick of [0, 3]) {
    const meta = { helloSeen: true, petChosen: true, petId: "bobo", exploreAuto: 3, exploreLevelPick: pick, exploreMet: met, exploreKnown: met, played: { explore: Object.fromEntries(met.map((id, i) => [id, i + 5])) } };
    p = phone({ ...first, [`bobo.meta.v1.${kid}`]: JSON.stringify(meta) });
    await sleep(300);
    p.click('[data-act="explore"]');
    const levels = (await playRound(p, () => true)).map((id) => explore.byId(id).level);
    const easy = pick ? 0 : 2;
    check(levels.filter((level) => level === 1).length === easy, `${pick ? "困難 picked by a parent" : "自動 at 困難"}, 99 left: ${levels.join()}`);
    const score = JSON.parse(p.w.localStorage.getItem(`bobo.rewards.v1.${kid}`)).score;
    const count = (level) => Object.keys(score).filter((key) => key.endsWith(`|explore|${level}|n`)).reduce((sum, key) => sum + score[key], 0);
    check(count(1) === easy && count(3) === 5 - easy, `孩子的表現 counts ${easy} as 簡單 and ${5 - easy} as 困難`);
    check(p.meta().exploreRounds[0].total === 5 - easy, `自動 goes by ${5 - easy} of them`);
  }
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
