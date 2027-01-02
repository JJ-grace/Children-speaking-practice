// Walk through one 認識注音 lesson in a simulated phone (jsdom).
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/zhuyin-walk.cjs
// The phone has no microphone here: speech.listen is replaced by one that "hears" the
// answer the walk picks for the symbol on screen.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));

const kid = "k1abc-xyz123";
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const spoken = [];
w.fetch = async (url) => (String(url).includes("manifest.json")
  ? { ok: true, status: 200, json: async () => manifest }
  : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
w.HTMLMediaElement.prototype.play = function play() {
  const src = this.src || "";
  const text = Object.keys(manifest.byText).find((key) => src.endsWith(manifest.byText[key]));
  if (text) spoken.push(text);
  setTimeout(() => this.dispatchEvent(new w.Event("ended")), 5);
  return Promise.resolve();
};
w.HTMLMediaElement.prototype.pause = () => {};
Object.defineProperty(w, "crypto", { value: globalThis.crypto });
w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
w.console.error = (...a) => console.log("[page error]", ...a);
w.localStorage.setItem("bobo.profiles.v1", JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }));
w.localStorage.setItem(`bobo.meta.v1.${kid}`, JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }));
for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
// These are the rounds without 拼注音蓋房子; the house has its own walk (house-walk.cjs).
w.BOBO.zyHouse.turn = () => false;
let answer = () => "";
let listens = 0;
w.BOBO.speech.recognitionSupported = () => true;
w.BOBO.speech.listen = (opts) => new Promise((resolve) => {
  listens += 1;
  opts.onOpen(); // the phone is really recording
  setTimeout(() => resolve({ ok: true, transcript: answer() }), 30);
});

const doc = w.document;
// 描注音: the finger goes along every stroke. jsdom lays nothing out, so one unit of the board is one pixel.
function finger(kind, [x, y], id = 1) {
  const e = new w.MouseEvent(kind, { bubbles: true, cancelable: true, clientX: x, clientY: y });
  Object.defineProperty(e, "pointerId", { value: id });
  (q(".tr-spot") || doc.body).dispatchEvent(e);
}
function trace(sym) {
  w.BOBO.trace.strokesOf(sym).forEach(({ pts, long }) => {
    finger("pointerdown", pts[0]);
    for (let i = 6; i < long; i += 6) finger("pointermove", pts[i]);
    finger("pointermove", pts[long]);
    finger("pointerup", pts[long]);
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const screen = () => doc.getElementById("app").textContent.replace(/\s+/g, " ");
const q = (sel) => doc.querySelector(sel);
function click(sel) {
  const el = q(sel);
  if (!el) throw new Error(`no ${sel}. Screen: ${screen().slice(0, 300)}`);
  el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
}
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(20); }
  return false;
}
const stepType = () => (q('[data-screen="zhuyin-play"]') || {}).dataset?.step;
const phase = () => (q('[data-screen="zhuyin-play"]') || {}).dataset?.phase;
const bigSym = () => (q(".zy-big") || {}).textContent;

// The cards of a unit: 家長 → 孩子的表現 → 看全部字卡 (tap a stand-in for the 家長 button).
const openCards = (unit) => {
  const button = doc.createElement("button");
  button.dataset.act = "parent";
  doc.getElementById("app").appendChild(button);
  button.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  check(answerGate(doc), "家長 asks the multiplication first");
  click('[data-act="fold"][data-id="cards"]');
  check(doc.querySelectorAll('.unit-cards [data-act="unit-cards"]').length === 5, "家長 has the cards of all five units");
  click(`[data-act="unit-cards"][data-id="${unit}"]`);
};

(async () => {
  await sleep(200);
  // One child: the app opens straight into that child's home (TY, 2026-12-23).
  if (!w.document.querySelector('[data-screen="home"]')) throw new Error("one child should open straight into home");
  await sleep(100);
  check(!!q('.home-zy[data-act="zhuyin"]'), "home has its own 認識注音 button");
  check(!q('.home-tiles [data-act="zhuyin"]'), "認識注音 is not one of the small tiles");
  check(doc.querySelectorAll(".home-tiles .tile").length === 3 && !q('.home-tiles [data-act="games"]'), "home keeps three small tiles; 故事 and 小遊戲 moved into 說話練習");
  click('.home-zy[data-act="zhuyin"]');
  await sleep(50);
  check(!q('[data-screen="zhuyin"]') && !q(".zy-group") && !q(".zy-mode") && !q(".zy-level"), "the home button goes straight into a round: nothing to pick");
  const zyApi = w.BOBO.zhuyin;
  const meta = () => JSON.parse(w.localStorage.getItem(`bobo.meta.v1.${kid}`));
  const nowIdx = () => Array.from(doc.querySelectorAll(".bar-dots i")).findIndex((el) => el.classList.contains("now"));
  const spellShown = () => Array.from(doc.querySelectorAll(".zy-word-spell span")).map((el) => el.textContent).join(" ");
  // The right choice of the question on screen, from what the pet said since the step began.
  async function rightChoice(mark) {
    const t = stepType();
    const said = () => spoken.slice(mark);
    const choices = () => Array.from(doc.querySelectorAll(sel[t])).map((el) => el.dataset.sym);
    // What the pet said for this question (a line left from the step before may come first).
    const fits = (line) => {
      if (t === "find") return /在哪裡？$/.test(line) && choices().includes(line[0]);
      const row = zyApi.WORDS.find((entry) => entry.word === line);
      if (!row) return false;
      return t === "spell" ? choices().includes(zyApi.SPELL[line]) : choices().includes(row.key);
    };
    if (t === "twin") return q(".tw-box").dataset.sym;
    if (t === "sym2pic") return (zyApi.WORDS.find((row) => row.spell === spellShown()) || {}).key;
    await until(() => said().some(fits), 8000);
    const line = said().filter(fits).pop();
    if (t === "find") return line[0];
    if (t === "spell") return zyApi.SPELL[line];
    return zyApi.WORDS.find((row) => row.word === line).key;
  }
  const sel = { twin: ".tw-block", find: ".zy-card", spell: ".zy-spell", sym2pic: ".zy-pic-pick", pic2sym: ".zy-spell" };
  const pond = require("../js/zy-pond.js");
  const pondArt = require("../js/zy-pond-art.js");
  const linkArt = require("../js/link-art.js");
  const press = (board, [clientX, clientY]) => ["pointerdown", "pointerup"].forEach((kind) => {
    const e = new w.MouseEvent(kind, { bubbles: true, cancelable: true, clientX, clientY });
    Object.defineProperty(e, "pointerId", { value: 1 });
    q(board).dispatchEvent(e);
  });
  const seenTypes = new Set();
  let traces = 0;
  let againHeard = false;
  let reads = 0;
  // Plays a whole round right; the first tap question gets two wrong taps first.
  async function playRound(opts) {
    const o = opts || {};
    let tried = false;
    answer = () => bigSym() || "";
    let last = -1;
    let mark = o.from === undefined ? spoken.length : o.from;
    while (phase() !== "done") {
      await until(() => phase() === "done" || (nowIdx() !== last && nowIdx() >= 0), 20000);
      if (phase() === "done") break;
      last = nowIdx();
      const t = stepType();
      seenTypes.add(t);
      if (t === "trace") {
        const sym = q(".tr-board").getAttribute("aria-label").slice(-1);
        await until(() => spoken.slice(-2).join() === `這是${sym}。,用手指描描看。`);
        check(spoken.slice(-2).join() === `這是${sym}。,${meta().zhuyinLevelPick === 3 ? "自己寫寫看" : "用手指描描看"}。`, `描${sym}: the pet names it and says to trace it, or at 困難 to write it alone`);
        check(!q(".mic-slot"), "no microphone while tracing");
        trace(sym);
        check(phase() === "feedback" && !!q(".tr-done .tr-board") && !!q('.btn-primary[data-act="zy-next"]'), `描${sym}: traced to the end, with its picture and a big 下一題`);
        await until(() => spoken.includes("你寫得好棒！"));
        traces += 1;
        mark = spoken.length;
        await until(() => phase() === "done" || nowIdx() !== last, 20000);
        continue;
      }
      if (t === "pond") {
        // 走迷宮: tap the stones of the one way, one after the other (tests/pond-walk.cjs has the rest).
        const board = q(".pd-stage");
        const names = Array.from(board.querySelectorAll(".pd-stone")).map((el) => el.getAttribute("aria-label"));
        const way = pond.WAYS.find((stones) => stones.every((at) => names[at] === board.dataset.sym));
        if (o.check) o.check(t, names);
        way.forEach((at) => press(".pd-stage", pondArt.spot(at)));
        check(await until(() => phase() === "feedback" && !!q('.btn-primary[data-act="zy-next"]')), "pond: over there, with a big 下一題");
        mark = spoken.length;
        if (o.tapNext) click('.btn-primary[data-act="zy-next"]');
        continue;
      }
      if (t === "link") {
        // 連連看: tap each balloon and then its picture (tests/link-walk.cjs has the rest).
        const syms = Array.from(doc.querySelectorAll(".lk-top")).map((el) => el.dataset.top);
        const lows = Array.from(doc.querySelectorAll(".lk-low")).map((el) => el.dataset.low);
        if (o.check) o.check(t, syms);
        syms.forEach((sym, i) => [linkArt.topSpot(i, syms.length), linkArt.lowSpot(lows.indexOf(sym), syms.length)].forEach((at) => press(".lk-stage", at)));
        check(await until(() => phase() === "feedback" && !!q('.btn-primary[data-act="zy-next"]')), "link: all linked, with a big 下一題");
        mark = spoken.length;
        if (o.tapNext) click('.btn-primary[data-act="zy-next"]');
        continue;
      }
      if (!sel[t]) {
        mark = spoken.length;
        await until(() => phase() === "done" || nowIdx() !== last, 20000);
        continue;
      }
      const right = await rightChoice(mark);
      const buttons = () => Array.from(doc.querySelectorAll(sel[t]));
      if (o.check) o.check(t, buttons());
      if (t === "sym2pic") {
        // TY, 2027-01-01: 「看注音 猜圖片 不能念出注音本身」, at every level.
        const ask = "看注音，是哪一張圖？";
        await until(() => spoken.slice(mark).includes(ask), 8000);
        await sleep(200);
        const heard = spoken.slice(mark);
        check(heard.includes(ask) && !heard.includes(zyApi.WORDS_BY_KEY[right].word), `看注音選圖片 (${meta().zhuyinLevelPick ? "困難" : "簡單"}): the question does not say the word (${heard})`);
        reads += 1;
      }
      if (o.wrongFirst && !tried) {
        tried = true;
        const wrong = buttons().map((el) => el.dataset.sym).filter((x) => x !== right);
        click(`${sel[t]}[data-sym="${wrong[0]}"]`);
        await sleep(30);
        check(!q(".hinted"), `${t}: first wrong tap, no hint yet`);
        if (t === "sym2pic") {
          await until(() => spoken[spoken.length - 1] === "再看一看。");
          check(spoken[spoken.length - 1] === "再看一看。" && !spoken.slice(mark).includes(zyApi.WORDS_BY_KEY[right].word), "看注音選圖片: the first miss does not say the word");
        }
        click(`${sel[t]}[data-sym="${wrong[1]}"]`);
        await sleep(30);
        const hinted = q(".hinted");
        check(!!hinted && hinted.dataset.sym === right, `${t}: second wrong tap shows the right one`);
      }
      if (o.again && t === "sym2pic" && !againHeard) {
        // TY, 2026-12-29: 「再聽一次應該是念題目 而不是念出答案」, also after a miss.
        const asks = async (when) => {
          const from = spoken.length;
          click('.zy-row [data-act="zy-again"]');
          await sleep(400);
          check(spoken.slice(from).join() === "看注音，是哪一張圖？", `看注音選圖片, 再聽一次 ${when}: the question, not the word (${spoken.slice(from)})`);
        };
        againHeard = true;
        await asks("at first");
        const word = zyApi.WORDS_BY_KEY[right].word;
        const wrong = buttons().map((el) => el.dataset.sym).filter((x) => x !== right);
        for (const [n, key] of wrong.entries()) {
          const from = spoken.length;
          click(`${sel[t]}[data-sym="${key}"]`);
          await until(() => spoken.length > from + (n ? 0 : 1));
          await sleep(400);
          if (n < 2) check(!spoken.slice(from).includes(word) && spoken.slice(from).pop() === "再看一看。", `看注音選圖片, miss ${n + 1}: 再看一看, without the word (${spoken.slice(from)})`);
          else check(spoken.slice(from).pop() === word && !!q(".hinted"), `看注音選圖片, miss 3: the word with the right picture lit (${spoken.slice(from)})`);
          if (!n) await asks("after a miss");
        }
      }
      click(`${sel[t]}[data-sym="${right}"]`);
      await sleep(30);
      check(phase() === "feedback" && !!q(t === "twin" ? ".tw-box.in .tw-out" : ".ok"), `${t}: the right one is marked`);
      check(!!q('.btn-primary[data-act="zy-next"]'), `${t}: a right answer shows a big 下一題 at once (TY: 答對的時候沒有下一題可以按)`);
      mark = spoken.length;
      if (o.tapNext) click('.btn-primary[data-act="zy-next"]');
    }
  }

  // 簡單 (自動 starts there): meet each symbol, three questions (找一樣的積木, 走迷宮, and 選字卡 or 看注音選圖片),
  // then say each alone.
  const first = bigSym();
  check(stepType() === "meet" && !!first, `簡單 starts by meeting a symbol (${first})`);
  check(!!q(".zy-pic-img"), "meeting shows the drawn picture word");
  check(!!q('[data-act="zy-next"]'), "下一題 is there while the pet talks");
  await until(() => spoken.includes(`跟我說：${first}`));
  check(spoken[0] === "認識注音，" && spoken[1] === `這是${first}。`, `after the button's name, the first thing heard is the first symbol, no opening line (${spoken.slice(0, 2).join(" ")})`);
  const easyTypes = [];
  await playRound({ wrongFirst: true, check: (t, buttons) => {
    easyTypes.push(t);
    if (t === "find") check(buttons.length === 4, "簡單 選字卡: four cards");
    if (t === "sym2pic") check(buttons.length === 3, "簡單 看注音選圖片: three pictures");
  } });
  check(["find,pond,twin", "pond,sym2pic,twin"].includes(easyTypes.slice().sort().join()), `簡單 asks by the eye twice, 找一樣的 and 走迷宮, and once by the ear or with pictures (${easyTypes})`);
  check(phase() === "done", "the round ends with the done screen");
  check(doc.querySelectorAll(".ls-stars i.on").length === 2 && doc.querySelectorAll(".ls-stars i").length === 2, "two stars of two: each symbol said before the pet said it");
  check(meta().zhuyinKnown.length === 2, "the symbols said alone are kept for the child");
  check(meta().zhuyinRounds.length === 1 && (meta().zhuyinAuto || 1) === 1, "one good round: still 簡單");
  click('[data-act="zy-open"]');
  await sleep(50);
  await playRound({ tapNext: true });
  check((meta().zhuyinAuto || 1) === 1, "two good rounds of three counted questions: still 簡單");
  click('[data-act="zy-open"]');
  await sleep(50);
  await playRound({ tapNext: true });
  check(meta().zhuyinAuto === 2, "three good rounds in a row: 自動 moves up to 中等");
  click('[data-act="home"]');
  openCards("zhuyin");
  await sleep(50);
  check(doc.querySelectorAll(".zy-known b").length === 37, "家長: all 37 symbols");
  check(doc.querySelectorAll(".zy-known b.on").length === meta().zhuyinKnown.length, "the ones said alone are coloured");

  // A parent picks 困難 (家長 → 題目難度 → 認識注音).
  const pickBtn = doc.createElement("button");
  pickBtn.dataset.act = "zy-pick-level";
  pickBtn.dataset.id = "3";
  doc.getElementById("app").appendChild(pickBtn);
  pickBtn.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  await sleep(50);
  check(meta().zhuyinLevelPick === 3, "the parent's pick is kept");
  click('[data-act="home"]');
  await sleep(50);
  click('.home-zy[data-act="zhuyin"]');
  await sleep(900); // the fourth round of the same unit: the pet offers another one first
  const hardFrom = spoken.length;
  check(!!q('[data-act="swap-stay"]'), "after three rounds the pet offers another unit");
  click('[data-act="swap-stay"]');
  await sleep(50);
  check(stepType() !== "meet", "困難 has no meeting");
  const hardTypes = [];
  await playRound({ from: hardFrom, again: true, check: (t, buttons) => {
    hardTypes.push(t);
    if (t === "find") check(buttons.length === 6, "困難 選字卡: six cards");
    if (t === "sym2pic" || t === "pic2sym") check(buttons.length === 4, `困難 ${t}: four choices`);
    if (t === "spell") check(buttons.length === 3, "困難 聽詞語選注音: three spellings");
  } });
  check(hardTypes.length === 6, `困難 asks six tap questions (${hardTypes.length})`);
  check(new Set(hardTypes).size === 4, `困難 mixes all four kinds of question (${Array.from(new Set(hardTypes))})`);
  check(meta().zhuyinAuto === 2 && meta().zhuyinLevelPick === 3, "a parent's pick does not move with the answers");
  const levels = meta().zhuyinRounds.map((row) => row.level).join();
  check(levels === "1,1,1,3", `each round is counted at its own level, so 自動 can go on past 中等 (${levels})`);
  check(traces === 5, `one symbol traced in a 簡單 round, two in the others (${traces})`);
  check(againHeard, "再聽一次 was tried");
  check(reads >= 2 && reads <= 5, `看注音選圖片: at most one in a 簡單 round, two in the others (${reads})`);
  const box = JSON.parse(w.localStorage.getItem("bobo.analytics.v1") || "{}");
  const day = Object.values(box.days || {})[0];
  check(!!day && day.counts.zhuyin > 0, "注音 answers count in today's anonymous summary");
  process.exit();
})();
