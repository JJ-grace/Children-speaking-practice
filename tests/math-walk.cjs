// Walk through 學數學 in a simulated phone (jsdom): the pink 學數學 button on the home screen, the
// number and idea cards, then 簡單 rounds of 數一數, 比一比, 順序, 積木和拼圖 and 動動腦, a 中等 and a 困難 round, answered
// by tapping what is asked, with one wrong tap in each round, and a refresh halfway.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/math-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const logic = require(path.join(repo, "js/logic.js"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const kid = "k1abc-mat001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

// One phone; saved holds its localStorage, so a second one is the same phone after a refresh.
function phone(saved) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  w.fetch = async (url) => (String(url).includes("manifest.json")
    ? { ok: true, status: 200, json: async () => manifest }
    : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
  w.HTMLMediaElement.prototype.play = function play() {
    const src = this.src || "";
    const file = src.slice(src.indexOf("audio/"));
    if (textOf[file]) spoken.push(textOf[file]);
    setTimeout(() => this.dispatchEvent(new w.Event("ended")), 3);
    return Promise.resolve();
  };
  w.HTMLMediaElement.prototype.pause = () => {};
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
  return { w, spoken, doc, q, all, tap, click, meta: () => get("meta"), coins: () => get("rewards").coins || 0, keep };
}
async function until(fn, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(10); }
  return false;
}

// What a child who looks at the screen would tap.
function rightAnswer(p, kind) {
  const ask = p.q(".mt-ask").textContent;
  if (kind === "count") return String(p.all(".mt-board .mt-things img, .mt-board .mt-loose img").length);
  if (kind === "match" || kind === "nth") return ask.match(/\d+/)[0];
  if (kind === "next") {
    const cars = p.all(".mt-car-face").map((el) => el.textContent);
    const at = cars.indexOf("？");
    return String(Number(cars[at - 1]) + 1);
  }
  const view = p.q('[data-screen="math-play"]');
  if (p.q('[data-act="mt-pick"].hinted') && ["gap", "turn", "pattern", "odd", "who"].includes(kind)) return p.q('[data-act="mt-pick"].hinted').dataset.value;
  if (kind === "blocks") {
    // The pile that is drawn: its blocks are the ones js/logic.js finds for some pile.
    const shapes = view.querySelectorAll(".mt-pile svg path").length;
    const cards = p.all('[data-act="mt-pick"]').map((el) => Number(el.dataset.value));
    const n = cards.find((value) => logic.piles().some((pile) => pile.n === value && shapes === 2 + pile.heights.length * pile.heights[0].length + 3 * value));
    return String(n);
  }
  const looks = (el) => (el.querySelectorAll("img").length ? [...el.querySelectorAll("img")].map((img) => img.getAttribute("src")).join() : el.querySelector("svg") ? el.querySelector("svg").innerHTML : "？");
  const options = p.all('[data-act="mt-pick"]');
  const find = (test) => String(options.findIndex(test));
  if (kind === "pattern") {
    const row = p.all(".mt-row .mt-slot").map(looks);
    const at = row.indexOf("？");
    for (let period = 1; period < row.length; period += 1) {
      const same = row.every((thing, i) => i === at || i < period || i - period === at || row[i - period] === thing);
      const thing = row[at - period] || row[at + period];
      if (same && thing) return find((el) => looks(el) === thing);
    }
  }
  if (kind === "gap") {
    const cells = p.all(".mt-table .mt-slot");
    const size = Math.sqrt(cells.length);
    const at = cells.findIndex((el) => el.classList.contains("ask"));
    const shape = (el) => (el.querySelector("img") ? el.querySelector("img").getAttribute("src") : el.querySelector("svg").innerHTML.replace(/fill="[^"]+"/, ""));
    const paint = (el) => (el.querySelector("img") ? el.querySelectorAll("img").length : el.querySelector("svg").innerHTML.match(/fill="([^"]+)"/)[1]);
    const col = cells.find((_, i) => i !== at && i % size === at % size);
    const row = cells.find((_, i) => i !== at && Math.floor(i / size) === Math.floor(at / size));
    return find((el) => shape(el) === shape(col) && paint(el) === paint(row));
  }
  const cellsOf = (el) => [...el.querySelectorAll("rect")].map((rect) => [Math.round(Number(rect.getAttribute("x")) / 20 * 2) / 2, Math.round(Number(rect.getAttribute("y")) / 20 * 2) / 2]);
  const turns = (cells) => [0, 1, 2, 3].map((q) => JSON.stringify(logic.turned(logic.settle(cells), q)));
  if (kind === "turn") {
    const all = turns(cellsOf(p.q(".mt-turn-piece")));
    return find((el) => all.includes(turns(cellsOf(el))[0]));
  }
  if (kind === "odd") {
    const key = (el) => (el.querySelector("img") ? el.querySelector("img").getAttribute("src").match(/([\w-]+)\.webp/)[1] : turns(cellsOf(el)).sort()[0]);
    const keys = options.map(key);
    const once = keys.filter((value) => keys.filter((other) => other === value).length === 1);
    if (once.length === 1) return String(keys.indexOf(once[0]));
    const groups = keys.map((name) => logic.groupOf(name));
    return String(groups.findIndex((group) => groups.filter((other) => other === group).length === 1));
  }
  if (kind === "who") {
    const said = [...view.querySelectorAll(".mt-clues p span")].map((el) => el.textContent);
    const keys = Object.values(logic.CLUES).flatMap(({ key }) => [{ key, yes: true }, { key, yes: false }]).filter((clue) => said.includes(logic.clueLine(clue)));
    check(keys.length === said.length, `who: ${said.join("")}`);
    return find((el) => keys.every((clue) => logic.fits(el.querySelector("img").getAttribute("src").match(/([\w-]+)\.webp/)[1], clue)));
  }
  const size = (el) => {
    if (el.querySelector(".mt-plate")) return el.querySelectorAll(".mt-things img").length;
    // The longest or highest point drawn.
    const svg = el.querySelector("svg");
    const numbers = (svg.outerHTML.match(/viewBox="0 0 300/) ? [...svg.innerHTML.matchAll(/ (?:H|L|a?cx=")(\d+)/g)].map((m) => Number(m[1])) : [...svg.innerHTML.matchAll(/(?:M65 |cy="|y=")(\d+(?:\.\d+)?)/g)].map((m) => 250 - Number(m[1])));
    return Math.max(...numbers);
  };
  const sizes = p.all('[data-act="mt-pick"]').map(size);
  const word = ask.match(/(長|高|多|短|矮|少)/)[1];
  const target = "長高多".includes(word) ? Math.max(...sizes) : Math.min(...sizes);
  check(sizes.filter((value) => value === target).length === 1, `${ask} one picture is it (${sizes.join(", ")})`);
  return String(sizes.indexOf(target));
}

async function playRound(p, stopAt) {
  const kinds = [];
  const counts = new Set();
  let missed = false;
  for (let guard = 0; guard < 400; guard += 1) {
    const view = p.q('[data-screen="math-play"]');
    if (!view) break;
    if (view.dataset.phase === "done") return { kinds, counts };
    if (view.dataset.phase === "feedback") { await sleep(10); continue; }
    if (stopAt && kinds.length === stopAt) return { kinds, counts };
    const kind = view.dataset.step;
    kinds.push(kind);
    const title = view.querySelector(".progress").innerHTML;
    if (["touch", "queue", "train", "stack"].includes(kind)) {
      const n = p.all('[data-act="mt-touch"]').length;
      if (kind === "queue" || kind === "train") {
        p.tap(p.all('[data-act="mt-touch"]')[2]);
        check(!p.q(".counted"), `${kind}: only the next one in the line counts`);
      }
      for (let i = 0; i < n; i += 1) { p.tap(p.all('[data-act="mt-touch"]')[i]); await sleep(4); }
      check(p.q('[data-screen="math-play"]').dataset.phase === "feedback", `${kind}: all ${n} tapped, then it goes on by itself`);
    } else {
      const right = rightAnswer(p, kind);
      const cards = p.all('[data-act="mt-pick"]');
      if (kind === "count" || kind === "match" || kind === "next" || kind === "blocks") counts.add(cards.length);
      check(cards.filter((el) => el.dataset.value === right).length === 1, `${kind}: the right answer is there once (${right})`);
      if (!missed && !cards.some((el) => el.classList.contains("hinted"))) {
        missed = true;
        const before = p.coins();
        p.tap(cards.find((el) => el.dataset.value !== right));
        check(!!p.q('[data-act="mt-pick"].miss'), `${kind}: a wrong tap is marked`);
        check(p.coins() === before, "no coin for a wrong tap");
      }
      p.tap(p.all('[data-act="mt-pick"]').find((el) => el.dataset.value === right));
      check(p.q('[data-screen="math-play"]').dataset.phase === "feedback" && (kind === "next" || !!p.q('[data-act="mt-pick"].ok')), `${kind}: the right tap is green`);
    }
    await until(() => !p.q('[data-screen="math-play"]') || p.q('[data-screen="math-play"]').dataset.phase === "done" || p.q('[data-screen="math-play"] .progress').innerHTML !== title);
  }
  return { kinds, counts };
}

(async () => {
  const first = {
    "bobo.profiles.v1": JSON.stringify({ activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.meta.v1.${kid}`]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }),
  };
  let p = phone(first);
  await sleep(300);
  check(p.all(".home-learn > button").map((b) => b.dataset.act).slice(1).join() === "math,explore,zhuyin,english,taigi", "home: 學數學 beside 說話練習, 小小探險家, then 注音, 英文, 台語");
  check(!!p.q('.home-math .ico-math'), "學數學 shows the steps of blocks");
  const coins = p.coins();
  p.click('[data-act="math"]');
  check(!p.q('[data-screen="math"]'), "the home button goes straight into a round");
  const a = await playRound(p);
  check([...new Set(a.kinds)].join() === "touch,count,match", `簡單, first round: ${a.kinds.join(", ")}`);
  check([...a.counts].join() === "2", "簡單 has 2 cards");
  check(p.coins() > coins + 3, `coins ${coins} -> ${p.coins()}`);
  check(p.meta().mathMet.join() === "1,2,3" && p.meta().mathNext === "compare", "1 2 3 are met, 比一比 is next");
  p.click('[data-act="mt-open"]');
  const b = await playRound(p, 2);
  check(p.meta().mathMet.includes("long"), `halfway through 比一比, 長短 is kept already (${b.kinds.join(", ")})`);
  p = phone(p.keep());
  await sleep(300);
  check(p.meta().mathMet.includes("long") && p.meta().mathNext === "compare", "after a refresh the record is there and 比一比 comes again");
  p.click('[data-act="math"]');
  const c = await playRound(p);
  check(c.kinds.filter((kind) => kind === "show").length === 3 && c.kinds.filter((kind) => kind === "compare").length === 6, `比一比: ${c.kinds.join(", ")}`);
  p.click('[data-act="mt-open"]');
  const d = await playRound(p);
  check(["queue", "nth", "train", "next"].every((kind) => d.kinds.includes(kind)), `順序: ${d.kinds.join(", ")}`);
  for (const [name, kinds] of [["積木和拼圖", ["stack", "blocks", "gap", "turn"]], ["動動腦", ["pattern", "odd", "who"]]]) {
    p.click('[data-act="mt-open"]');
    const f = await playRound(p);
    check(kinds.every((kind) => f.kinds.includes(kind)), `${name}: ${f.kinds.join(", ")}`);
    check(p.spoken.includes(`${name}完成了！你好棒！`), `${name} has its own last line`);
  }
  check(p.meta().mathNext === "count", "after the five kinds it starts again");
  const seen = new Set();
  for (const [level, cards] of [[2, "3"], [3, "4"]]) {
    const chip = p.doc.createElement("button");
    chip.dataset.act = "mt-pick-level";
    chip.dataset.id = String(level);
    p.doc.getElementById("app").appendChild(chip);
    p.tap(chip);
    p.click('[data-act="mt-open"]');
    const e = await playRound(p);
    check(e.kinds.length >= 8 && new Set(e.kinds).size >= 5, `level ${level} mixes: ${e.kinds.join(", ")}`);
    e.kinds.forEach((kind) => seen.add(kind));
    check([...e.counts].join() === cards, `level ${level} has ${cards} cards`);
  }
  check(p.spoken.includes("這一輪數學完成了！你好棒！"), "a mixed round has its own last line");
  check(["blocks", "gap", "turn", "pattern", "odd", "who"].filter((kind) => seen.has(kind)).length >= 4, `the logic questions come at the harder levels too: ${[...seen].join(", ")}`);
  check((p.meta().mathRounds || []).length >= 5, "the rounds are scored for 自動");
  const parent = p.doc.createElement("button");
  parent.dataset.act = "parent";
  p.doc.getElementById("app").appendChild(parent);
  p.tap(parent);
  p.click('[data-act="unit-cards"][data-id="math"]');
  check(p.all(".mt-mini").length === 21 && !p.q('[data-screen="math"] [data-act="mt-open"]'), "家長: 10 number cards and 11 idea cards, no 開始");
  for (const key of ["7", "long", "tall", "more", "nth", "next", "blocks", "gap", "turn", "pattern", "odd", "who"]) {
    p.click(`[data-act="mt-look"][data-key="${key}"]`);
    check(!!p.q(".mt-look") && !!p.q(key === "7" ? ".mt-look .en-num-pic" : ".mt-look .mt-still"), `card ${key} opens big`);
    p.click('[data-act="mt-look-close"]');
  }
  p.click('.cards-back');
  check(!!p.q('[data-screen="parent"]'), "回家長 goes back to 家長");
  const card = (p.q("[data-learn-progress]") || { textContent: "" }).textContent.replace(/\s+/g, " ");
  check(/學數學 自己答對過 \d+ \/ 10 個數字・/.test(card), `家長 shows 學數學 (${card.slice(card.indexOf("學數學"), card.indexOf("學數學") + 50)})`);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
