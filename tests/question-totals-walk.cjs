// 每題累計 (TY, 2026-12-25: each question's times answered and times right at the first answer).
// Plays every unit in the simulated app, some questions right, some wrong first, and checks what the
// phone wrote down for each one, and that what is sent is that and nothing more.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/question-totals-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => fs.readFileSync(path.join(repo, m[1]), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.entries(manifest.byText).map(([text, file]) => [file, text]));
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const kid = "k1abc-count1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

function boot(meta, more) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const p = { w, spoken: [], sent: [], answer: () => "", expected: {} };
  w.fetch = async (url, options) => {
    if (String(url).includes("manifest.json")) return { ok: true, status: 200, json: async () => manifest };
    if (String(url).includes("/rpc/usage")) { p.sent.push({ name: String(url).split("/rpc/")[1], body: JSON.parse(options.body) }); return { ok: true, status: 204 }; }
    return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
  };
  w.HTMLMediaElement.prototype.play = function play() {
    const file = Object.keys(textOf).find((key) => (this.src || "").endsWith(key));
    if (file) p.spoken.push(textOf[file]);
    setTimeout(() => this.dispatchEvent(new w.Event("ended")), 3);
    return Promise.resolve();
  };
  w.HTMLMediaElement.prototype.pause = () => {};
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => console.log("[page error]", ...a);
  const seed = Object.assign({
    "bobo.profiles.v1": { activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] },
    [`bobo.meta.v1.${kid}`]: Object.assign({ helloSeen: true, petChosen: true, petId: "bobo", zhuyinHouse: { last: "house" } }, meta),
  }, more);
  Object.keys(seed).forEach((key) => w.localStorage.setItem(key, JSON.stringify(seed[key])));
  scripts.forEach((code) => w.eval(code));
  w.BOBO.stack.turn = () => false; // the usual rounds of 學英文; its games: tests/stack-walk.cjs
  w.BOBO.taigiGames.pick = () => ""; // nor those of 學台語: tests/market-walk.cjs, tests/taigi-tower-walk.cjs
  w.BOBO.speech.recognitionSupported = () => true;
  // answer() null: the microphone heard nothing.
  w.BOBO.speech.listen = () => new Promise((resolve) => setTimeout(() => {
    const said = p.answer();
    resolve(said === null ? { ok: false, reason: "no-speech", nth: 1 } : { ok: true, transcript: said, alternatives: [] });
  }, 10));
  p.q = (sel) => w.document.querySelector(sel);
  p.all = (sel) => Array.from(w.document.querySelectorAll(sel));
  p.tap = (el, what) => {
    if (!el) throw new Error(`no ${what}. Screen: ${w.document.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 300)}`);
    el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  };
  p.click = (sel) => p.tap(p.q(sel), sel);
  p.until = async (fn, ms = 15000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) { if (fn()) return true; await sleep(10); }
    throw new Error(`waited in vain for ${fn}. Screen: ${w.document.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 300)}`);
  };
  // 下一題 is not taken right after a page came (a second quick tap must not skip one).
  p.next1 = async (sel, from) => {
    await p.until(() => { if (p.q(sel)) p.click(sel); return !p.q(from); });
  };
  // The round or the steps a module makes are kept in p.made.
  p.keep = (name, fn) => {
    const mod = w.BOBO[name];
    const orig = mod[fn];
    mod[fn] = (...args) => { p.made = orig(...args); return p.made; };
  };
  // What should be written: [answered, right at the first answer].
  p.count = (unit, id, right) => {
    const box = p.expected[unit] = p.expected[unit] || {};
    const row = box[id] = box[id] || [0, 0];
    row[0] += 1;
    if (right) row[1] += 1;
  };
  p.met = (unit, id) => { const box = p.expected[unit] = p.expected[unit] || {}; box[id] = box[id] || [0, 0]; };
  p.written = () => {
    const key = Array.from({ length: w.localStorage.length }, (_, i) => w.localStorage.key(i)).find((name) => name.startsWith("bobo.tally.v1."));
    const out = {};
    Object.entries(key ? JSON.parse(w.localStorage.getItem(key)).u : {}).forEach(([unit, rows]) => {
      out[unit] = Object.fromEntries(Object.entries(rows).map(([id, row]) => [id, row.slice(0, 2)]));
    });
    return out;
  };
  return p;
}
function same(p, name) {
  // Only what differs is shown.
  const flat = (box) => Object.fromEntries(Object.entries(box).flatMap(([unit, rows]) => Object.entries(rows).map(([id, row]) => [`${unit} ${id}`, row.join("/")])));
  const [a, b] = [flat(p.expected), flat(p.written())];
  const off = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).filter((id) => a[id] !== b[id]);
  const n = Object.keys(a).length;
  check(!off.length && n > 0, `${name}: ${n} questions written down as played${off.map((id) => `\n  ${id}: ${b[id]}, not ${a[id]}`).join("")}`);
}
async function home(p) { await p.until(() => p.q('[data-screen="home"]')); await sleep(30); }

async function explore() {
  const p = boot({ exploreLevelPick: 2, exploreMet: ["melon", "clay", "gone-question"] });
  p.keep("explore", "makeRound");
  await home(p);
  p.met("explore", "melon"); p.met("explore", "clay");
  same(p, "met before the counting began: there, without a count, and a question that is gone is left out");
  p.click('[data-act="explore"]');
  for (let i = 0; i < 5; i += 1) {
    const step = p.made.steps[i];
    await p.until(() => p.q('[data-act="ex-guess"], [data-act="ex-place"]'));
    let right = i % 2 === 0;
    if (step.order) {
      right = true;
      step.order.slice(step.given).forEach((name) => p.click(`[data-act="ex-place"][data-value="${name}"]`));
    } else {
      const names = p.all('[data-act="ex-guess"]').map((el) => el.dataset.value);
      p.click(`[data-act="ex-guess"][data-value="${names.find((name) => p.w.BOBO.explore.isRight(step, name) === right)}"]`);
    }
    p.count("explore", step.id, right);
    await p.next1('[data-act="ex-next"]', '[data-screen="explore-play"][data-phase="reveal"]');
  }
  same(p, "小小探險家");
}

async function math() {
  const keys = require("../js/math.js").KEYS;
  const p = boot({ mathLevelPick: 3, mathMet: keys.slice(0, -1) });
  p.keep("math", "playRound");
  await home(p);
  keys.slice(0, -1).forEach((key) => p.met("math", key));
  p.click('[data-act="math"]');
  const n = p.made.steps.length;
  for (let i = 0; i < n; i += 1) {
    const step = p.made.steps[i];
    const at = () => p.all(".dots i").findIndex((dot) => dot.className === "now");
    if (i === 0) { await p.until(() => { if (at() === 0) p.click('[data-act="mt-next"]'); return at() !== 0; }); continue; } // left without an answer
    if (step.type === "trace") { await p.until(() => p.q(".tr-board")); await new Promise((r) => setTimeout(r, 1100)); p.click('[data-act="mt-next"]'); continue; } // 描數字 is not counted
    await p.until(() => p.q('[data-act="mt-pick"]'));
    const right = i % 3 !== 0;
    const values = p.all('[data-act="mt-pick"]').map((el) => el.dataset.value);
    p.click(`[data-act="mt-pick"][data-value="${right ? step.right : values.find((value) => value !== step.right)}"]`);
    const type = step.type === "show" ? "compare" : step.type;
    p.count("math", type === step.key ? step.key : `${step.key}/${type}`, right);
    await p.next1('[data-act="mt-next"]', '[data-screen="math-play"][data-phase="reveal"]');
  }
  same(p, "學數學 (a skipped one does not count, the first time of a kind does)");
}

async function english() {
  const en = require("../js/english.js");
  const p = boot({ englishLevelPick: 2, englishMet: en.WORD_SYMS.concat(en.LETTERS, en.NUMBER_SYMS) });
  p.keep("english", "steps");
  await home(p);
  en.WORD_SYMS.concat(en.LETTERS, en.NUMBER_SYMS).forEach((sym) => p.met("english", sym));
  p.click('[data-act="english"]');
  const said = [];
  p.answer = () => said.shift();
  let taps = 0;
  let speaks = 0;
  for (let i = 0; i < p.made.length; i += 1) {
    const step = p.made[i];
    const page = () => p.q('[data-screen="english-play"]');
    await p.until(() => page() && p.all(".dots i").findIndex((dot) => dot.className === "now") === i);
    if (step.type === "meet" || step.type === "trace") { p.click('[data-act="en-next"]'); continue; } // 描字母 is not counted
    if (step.type === "say") {
      const right = speaks % 2 === 0;
      speaks += 1;
      const ok = step.sym.length === 1 && /[A-Z]/.test(step.sym) ? step.sym : en.BY_SYM[step.sym].say;
      if (right) said.push(ok); else said.push("xylophone", ok);
      p.count("english", `${step.sym}/say`, right);
      await p.until(() => said.length === 0);
      await p.until(() => page().dataset.phase === "feedback" || p.all(".dots i").findIndex((dot) => dot.className === "now") !== i);
      continue;
    }
    const answer = step.type === "case" ? step.right : step.sym;
    const right = taps % 2 === 0;
    taps += 1;
    if (!right) p.click(`[data-act="en-card"][data-value="${step.cards.find((card) => card !== answer)}"]`);
    p.click(`[data-act="en-card"][data-value="${answer}"]`);
    p.count("english", `${step.sym}/${step.type}`, right);
    p.click('[data-act="en-next"]');
  }
  same(p, "學英文");
}

async function taigi() {
  const tw = require("../js/taigi.js");
  const met = { next: "fruits", fruits: tw.DECKS.fruits.items.map((item) => item.key), animals: tw.DECKS.animals.items.map((item) => item.key) };
  const p = boot({ taigiLevelPick: 1, taigi: met });
  p.keep("taigi", "steps");
  await home(p);
  met.fruits.concat(met.animals).forEach((key) => p.met("taigi", key));
  p.click('[data-act="taigi"]');
  const steps = p.made;
  let taps = 0;
  let speaks = 0;
  const now = () => p.all(".dots i").findIndex((dot) => dot.className === "now");
  p.answer = () => p.next();
  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i];
    await p.until(() => now() === i);
    if (step.type === "meet") { p.met("taigi", step.key); p.click('[data-act="tw-next"]'); continue; }
    if (step.type === "find") {
      const right = taps % 2 === 0;
      taps += 1;
      const wrong = p.all('[data-act="tw-card"]').map((el) => el.dataset.key).find((key) => key !== step.key);
      if (!right) p.click(`[data-act="tw-card"][data-key="${wrong}"]`);
      p.click(`[data-act="tw-card"][data-key="${step.key}"]`);
      p.count("taigi", `${step.key}/find`, right);
      p.click('[data-act="tw-next"]');
      continue;
    }
    // Said, or nothing heard twice: then the question was met, without a count.
    const heard = speaks % 2 === 0;
    speaks += 1;
    p.next = () => (heard ? "香蕉" : null);
    if (heard) p.count("taigi", `${step.key}/say`, true); else p.met("taigi", `${step.key}/say`);
    await p.until(() => now() !== i, 20000);
  }
  same(p, "學台語 (nothing heard: met, no count)");
}

async function zhuyin() {
  const zy = require("../js/zhuyin.js");
  const p = boot({ zhuyinLevelPick: 2, zhuyinHouse: { last: "house" } });
  p.keep("zhuyin", "randomSteps");
  await home(p);
  p.click('[data-act="zhuyin"]');
  const now = () => p.all(".dots i").findIndex((dot) => dot.className === "now");
  let taps = 0;
  let speaks = 0;
  p.answer = () => p.next();
  const steps = p.made;
  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i];
    await p.until(() => now() === i);
    if (step.type === "trace") { p.click('[data-act="zy-next"]'); continue; } // 描注音 is not counted
    if (step.type === "say") {
      const right = speaks % 2 === 0;
      speaks += 1;
      p.next = () => (right ? zy.BY_SYM[step.sym].word : "大象大象大象");
      p.count("zhuyin", `${step.sym}/say`, right);
      await p.until(() => now() !== i, 30000);
      continue;
    }
    const answer = step.type === "spell" ? step.right : step.key || step.sym;
    const right = taps % 3 !== 1;
    taps += 1;
    const cards = p.all('[data-act="zy-card"]').map((el) => el.dataset.sym);
    const target = cards.includes(answer) ? answer : step.sym;
    if (!right) p.click(`[data-act="zy-card"][data-sym="${cards.find((card) => card !== target)}"]`);
    p.click(`[data-act="zy-card"][data-sym="${target}"]`);
    if (p.q('[data-screen="zhuyin-play"]').dataset.phase !== "feedback") throw new Error(`not the answer: ${step.type} ${target} of ${cards}`);
    p.count("zhuyin", `${step.sym}/${step.type}`, right);
    if (step.key) p.count("zyword", step.key, right);
    p.click('[data-act="zy-next"]');
  }
  same(p, "認識注音, by symbol and by picture word");
}

async function house() {
  const p = boot({ zhuyinLevelPick: 1, zhuyinHouse: {}, zhuyinKnown: ["ㄅ"] });
  await home(p);
  p.met("zhuyin", "ㄅ");
  p.click('[data-act="zhuyin"]');
  while (!p.q(".hs")) { p.click('[data-act="zy-next"]'); await sleep(10); }
  for (let i = 0; i < 10; i += 1) {
    const row = p.w.BOBO.zyHouse.asked(p.q(".hs-ask").getAttribute("aria-label").split("，")[0], Number((p.q(".hs-word") || { dataset: {} }).dataset.at));
    const cards = p.all('.hs-card[data-slot="fin"]').map((el) => el.dataset.sym);
    const right = i % 3 !== 1;
    if (!right) p.click(`.hs-card[data-sym="${cards.find((sym) => sym !== row.fin)}"]`);
    p.click(`.hs-card[data-sym="${row.fin}"]`);
    p.count("house", row.word, right);
    p.click('[data-act="zy-next"]');
    await sleep(10);
  }
  same(p, "拼注音蓋房子");
}

// 說話練習: the tasks of one day, from the first one that is not done.
function plan(change) {
  const made = daily.makePractice(daily.taipeiToday(), data, { profileId: kid });
  made.tasks.forEach((task) => { if (change(task) === false) { task.done = true; task.cursor = task.itemIds.length; } });
  made.usedIds = made.tasks.flatMap((task) => task.itemIds);
  return { made, more: { [`bobo.daily.v1.${kid}`]: made } };
}

async function session() {
  const day = plan((task) => ["say1", "find", "tell"].includes(task.id));
  const known = [{ id: "h1", area: "articulation", itemId: "dad", level: "got-it", at: new Date().toISOString(), date: daily.taipeiToday() }, { id: "h2", area: "comprehension", itemId: "find-eat", skipped: true, at: new Date().toISOString(), date: daily.taipeiToday() }];
  const p = boot({}, Object.assign({ [`bobo.history.v1.${kid}`]: known }, day.more));
  await home(p);
  p.met("say", "dad");
  same(p, "說話練習: a word in 練習紀錄 is met, a skipped one is not");
  const ids = (task) => day.made.tasks.find((one) => one.id === task).itemIds;
  const answer = (id) => data.comprehensionById[id].answer;
  const word = (id) => (data.wordsById[id] ? data.wordsById[id].text : data.expressionById[id].keyword);
  // 跟波波說 and 找出來: right; heard wrong once, then right. 說一說: right; nothing heard at all, so it was met.
  const says = { [ids("say1")[0]]: [word(ids("say1")[0])], [ids("say1")[1]]: [null, "大象大象大象", word(ids("say1")[1])], [ids("find")[0]]: [answer(ids("find")[0])], [ids("find")[1]]: ["嘟嘟嘟嘟", answer(ids("find")[1])], [ids("tell")[0]]: [word(ids("tell")[0])], [ids("tell")[1]]: [] };
  p.count("say", ids("say1")[0], true);
  p.count("say", ids("say1")[1], false);
  p.count("find", ids("find")[0], true);
  p.count("find", ids("find")[1], false);
  p.count("tell", ids("tell")[0], true);
  p.met("tell", ids("tell")[1]);
  // The question on the screen: the task and place saved for coming back.
  const now = () => {
    const task = JSON.parse(p.w.localStorage.getItem(`bobo.daily.v1.${kid}`)).tasks.find((one) => !one.done);
    return task ? task.itemIds[task.cursor || 0] : "";
  };
  p.answer = () => { const list = says[now()]; return list && list.length ? list.shift() : null; };
  p.click('[data-act="start-day"]');
  let pressed = 0;
  await p.until(() => {
    const press = ['[data-act="listen"]', '.btn-primary[data-act="retry"]', '.btn-primary[data-act="next"]', '[data-act="continue-reward"]'].find((sel) => p.q(sel));
    // One press, then time to be heard: a second one would start the microphone again.
    if (press && Date.now() - pressed > 400) { pressed = Date.now(); p.click(press); }
    return (p.written().tell || {})[ids("tell")[1]];
  }, 45000);
  same(p, "說話練習: 跟波波說, 找出來, 說一說");
}

async function story(id) {
  const one = data.pictureStoriesById[id] || data.listenStoriesById[id];
  const heardStory = Boolean(data.listenStoriesById[id]);
  const day = plan((task) => { if (task.kind !== "story") return false; task.itemIds = [id]; return true; });
  const p = boot({}, day.more);
  await home(p);
  const scene = () => one.panels.findIndex((panel) => p.q(".ls-scene") && p.q(".ls-scene").getAttribute("src") === panel.img);
  p.answer = () => (scene() === 1 ? "長頸鹿" : one.panels[scene()].text);
  p.click('[data-act="start-day"]');
  if (!heardStory) {
    await p.until(() => p.q(".ls-pick-card"));
    const pick = (n) => p.tap(p.all(".ls-pick-card").find((el) => Number(el.dataset.index) === n), `picture ${n}`);
    pick(2); pick(0); pick(1); pick(2); pick(3);
    p.count("story", `${id}/order`, false);
  }
  const way = heardStory ? "quiz" : "tell";
  [1, 2, 3, 4].forEach((n) => p.count("story", `${id}/${way}-${n}`, n !== 2));
  await p.until(() => ((p.written().story || {})[`${id}/${way}-4`]), 60000);
  same(p, heardStory ? "聽故事再說" : "看圖說故事");
}

async function game(kind) {
  const day = plan((task) => { if (task.kind !== "game") return false; task.itemIds = [kind]; return true; });
  const p = boot({ gamesKnown: [kind] }, day.more);
  if (kind === "listen") p.keep("wordGames", "listenRounds");
  if (kind === "mole") p.keep("moles", "makeRounds");
  if (kind === "jump") p.keep("wordGames", "jumpWord");
  await home(p);
  p.click('[data-act="start-day"]');
  await p.until(() => p.made && p.q('[data-screen="game"]'));
  if (kind === "listen") {
    const rounds = p.made;
    rounds.forEach((round, i) => {
      const right = i !== 1;
      const other = round.cards.find((card) => card.text !== round.say).text;
      if (!right) p.click(`[data-act="hear-pick"][data-say="${other}"]`);
      p.click(`[data-act="hear-pick"][data-say="${round.say}"]`);
      p.count("game", `listen:${round.say}`, right);
    });
  } else if (kind === "jump") {
    const word = p.made;
    const said = [null, "大象大象大象", word, word, word];
    p.answer = () => said.shift();
    p.count("game", `jump:${word}`, false);
    for (let i = 0; i < 5; i += 1) { await p.until(() => p.q('[data-act="jump-say"]')); p.click('[data-act="jump-say"]'); await sleep(60); }
  } else {
    const rounds = p.made;
    for (let i = 0; i < 2; i += 1) {
      const round = rounds[i];
      const right = i === 0;
      await p.until(() => p.q('[data-screen="game"]').dataset.phase === "up" && p.q("[data-act=\"mole-tap\"]"));
      const at = (ok) => round.moles.findIndex((mole) => (mole.text === round.target.text) === ok);
      const tap = (index) => p.tap(p.all('[data-act="mole-tap"]').find((el) => Number(el.dataset.i) === index), `mole ${index}`);
      if (!right) tap(at(false));
      tap(at(true));
      p.count("game", `mole:${round.target.text}`, right);
      await sleep(1700);
    }
  }
  same(p, { listen: "小遊戲・聽聽看找圖", jump: "小遊戲・說對就跳 (one word, counted once)", mole: "小遊戲・打地鼠" }[kind]);
  return p;
}

async function sending() {
  const p = await game("listen");
  await p.until(() => p.sent.some((one) => one.name === "usage_items_report"));
  await sleep(300);
  const items = p.sent.filter((one) => one.name === "usage_items_report");
  const last = {};
  items.forEach((one) => Object.entries(one.body.p_items.game || {}).forEach(([id, row]) => { last[id] = row; }));
  check(JSON.stringify(Object.keys(items[0].body)) === JSON.stringify(["p_device", "p_profile", "p_items", "p_bank"]), "a report has the phone's and the child's random numbers, the totals and the size of the bank");
  check(Object.entries(p.expected.game).every(([id, row]) => JSON.stringify(last[id]) === JSON.stringify(row.concat("0.listen"))), "and the totals as written");
  const text = JSON.stringify(p.sent);
  check(!["小明", kid, "🍊", "T0", "Z\""].some((bit) => text.includes(bit)), "no name, no child id of the phone, no time of day");

  // 關掉: nothing is counted and nothing goes out.
  const off = boot({}, { "bobo.analytics.v1": { choice: "off", profiles: {}, days: {} } });
  off.keep("explore", "makeRound");
  await home(off);
  off.click('[data-act="explore"]');
  await off.until(() => off.q('[data-act="ex-guess"], [data-act="ex-place"]'));
  if (off.q('[data-act="ex-guess"]')) off.click('[data-act="ex-guess"]');
  await sleep(200);
  check(Object.keys(off.written()).length === 0 && off.sent.length === 0, "after a parent turned it off nothing is counted and nothing is sent");
}

(async () => {
  const only = process.env.ONLY;
  const walks = { explore, math, english, taigi, zhuyin, house, session, picture: () => story("pic-camp"), listen: () => story("kite"), jump: () => game("jump"), mole: () => game("mole"), sending };
  await Promise.all(Object.keys(walks).filter((name) => !only || only === name).map((name) => walks[name]().catch((err) => check(false, `${name}: ${err.message}`))));
  process.exit(process.exitCode || 0);
})();
