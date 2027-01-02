// 困難 of 描注音, 描字母 and 描數字 in a simulated phone (jsdom): the order is not shown, a wrong one is told, shown by the hand
// and written once more along the dots, a right one is done at once; what is said, what counts, when 下一題 works.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/trace-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio/manifest.json"), "utf8"));
const textOf = Object.fromEntries(Object.keys(manifest.byText).map((text) => [manifest.byText[text], text]));
const kid = "k1abc-tra001";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
async function until(fn, ms = 6000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(10); }
  return false;
}

const UNITS = {
  zhuyin: { next: "zy-next", again: "zy-again", ask: (sym) => [`這是${sym}。`, "自己寫寫看。"], name: (w, sym) => w.BOBO.zhuyin.keyLine(sym), tally: (sym) => `${sym}/trace` },
  english: { next: "en-next", again: "en-again", ask: (sym) => ["這是小寫的", `en:${sym.toUpperCase()}`, "自己寫寫看。"], name: (w, sym) => `en:${sym.toUpperCase()}`, tally: (sym) => `${sym.toUpperCase()}/trace` },
  math: { next: "mt-next", again: "mt-again", ask: (sym) => [`這是${require("../js/math.js").digitName(sym)}。`, "自己寫寫看。"], name: (w, sym) => w.BOBO.math.digitName(sym), tally: (sym) => `${sym}/trace` },
};

// One question, the first of a round at 困難. how: "right", "order" (the strokes the other way round) or "way" (the last one from its end).
async function one(unit, sym, how) {
  const U = UNITS[unit];
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const spoken = [];
  w.fetch = async (url) => (String(url).includes("manifest.json") ? { ok: true, status: 200, json: async () => manifest } : { ok: false, status: 404, json: async () => ({}), text: async () => "" });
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
  const say = `${unit} ${sym}, ${how}`;
  w.console.error = (...a) => check(false, `${say}: [page error] ${a.join(" ")}`);
  const put = (name, value) => w.localStorage.setItem(name, JSON.stringify(value));
  put("bobo.profiles.v1", { activeId: kid, profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] });
  put(`bobo.meta.v1.${kid}`, { helloSeen: true, petChosen: true, petId: "bobo", mathLevelPick: 3, englishLevelPick: 3, zhuyinLevelPick: 3, englishMet: ["A", "B", "C"], mathMet: ["1", "2", "3", "4", "5"], soundSeen: true });
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  const B = w.BOBO;
  B.stack.turn = () => false;
  B.zyMonster.ready = () => false;
  B.zyHouse.turn = () => false;
  // The round as it is made, with the step to write first.
  const first = (steps, step) => [step].concat(steps.filter((row) => row.type !== "trace").slice(0, 3));
  const seen = { free: 0 };
  const keep = (steps, step) => { if (steps.some((row) => row.type === "trace" && row.free)) seen.free += 1; return first(steps, step); };
  const own = { zhuyin: B.zhuyin.randomSteps, english: B.english.steps, math: B.math.playRound };
  B.zhuyin.randomSteps = (...a) => keep(own.zhuyin(...a), { type: "trace", sym, free: true });
  B.english.steps = (...a) => keep(own.english(...a), { type: "trace", sym: sym.toUpperCase(), glyph: sym, free: true });
  B.math.playRound = (...a) => { const round = own.math(...a); round.steps = keep(round.steps, { type: "trace", key: `trace-${sym}`, digit: sym, free: true }); return round; };
  const q = (sel) => w.document.querySelector(sel);
  const get = (name) => JSON.parse(w.localStorage.getItem(`bobo.${name}.v1.${kid}`) || "{}");
  const tap = (act) => q(`[data-act="${act}"]`).dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  const coins = () => get("rewards").coins || 0;
  const finger = (type, [x, y]) => {
    const e = new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
    Object.defineProperty(e, "pointerId", { value: 1 });
    (q(".tr-spot") || w.document.body).dispatchEvent(e);
  };
  const line = (pts) => { finger("pointerdown", pts[0]); for (let i = 6; i < pts.length; i += 6) finger("pointermove", pts[i]); finger("pointermove", pts[pts.length - 1]); finger("pointerup", pts[pts.length - 1]); };
  const strokes = B.trace.strokesOf(sym).map((row) => row.pts);

  await sleep(30);
  tap(unit);
  check(seen.free === 1, `${say}: a round at 困難 has one to write alone`);
  check(await until(() => spoken.slice(-U.ask(sym).length).join() === U.ask(sym).join()), `${say}: ${spoken.join("")}`);
  check(q(".tr-board") && !q(".tr-hand") && !q(".tr-start") && !q(".tr-marks"), `${say}: no hand, no number, no dots`);
  check(new Set([...w.document.querySelectorAll(".tr-board path")].map((el) => el.getAttribute("stroke"))).size <= 5 && !B.trace.COLOURS.some((colour) => q(".tr-board").innerHTML.includes(colour)), `${say}: no colour of a stroke shows`);
  const before = coins();
  const score = () => Object.entries(get("rewards").score || {}).filter(([key]) => /\|3\|[nr]$/.test(key)).map(([key, n]) => `${key.slice(-1)}${n}`).sort().join();
  if (how === "right") {
    strokes.forEach(line);
    check(!!q(".tr-done .tr-board") && coins() === before + 1, `${say}: done at once, one coin`);
    check(score() === "n1,r1", `${say}: counts as right (${score()})`);
    check(await until(() => spoken.slice(-2).join() === ["你寫得好棒！", U.name(w, sym)].join()), `${say}: ${spoken.slice(-2).join("")}`);
    return;
  }
  const wrong = how === "order" ? strokes.slice().reverse() : strokes.map((pts, i) => (i === strokes.length - 1 ? pts.slice().reverse() : pts));
  const from = spoken.length;
  wrong.forEach(line);
  check(!q(".tr-done") && coins() === before && score() === "n1", `${say}: judged when all is written, counted as not right (${score()})`);
  check(!!q(`[data-act="${U.next}"].waits`), `${say}: 下一題 waits`);
  tap(U.next);
  check(!!q(".tr-spot"), `${say}: and does nothing yet`);
  check(!/我聽到/.test(w.document.getElementById("app").textContent), `${say}: nothing odd on the page`);
  check(await until(() => q(".tr-hand") && q(".tr-hand").getAttribute("visibility") === "visible"), `${say}: then the hand writes it`);
  if (strokes.length > 1) {
    await until(() => spoken.includes("再寫這一筆。") || spoken.includes("最後寫這一筆。"), 9000);
    tap(U.again);
    check(await until(() => spoken.filter((text) => text === "看看小手怎麼寫。").length === 2), `${say}: 再聽一次 shows it again from the start`);
  }
  check(await until(() => !q(".zy-skip.waits"), 30000), `${say}: 下一題 works after the last stroke`);
  const n = strokes.length;
  const told = n === 1 ? ["從這裡開始，一筆寫完。"] : ["先寫這一筆。"].concat(Array(n - 2).fill("再寫這一筆。"), "最後寫這一筆。");
  check(spoken.slice(from, from + 2).join("") === "答錯囉，沒關係。看看小手怎麼寫。", `${say}: ${spoken.slice(from, from + 2).join("")}`);
  check(await until(() => spoken.slice(-n - 1).join("") === told.join("") + "用手指描描看。"), `${say}: ${spoken.slice(-n - 1).join("")}`);
  check(!!q(".tr-start") && q(".tr-marks").children.length > 0, `${say}: now with the dots`);
  strokes.forEach(line);
  check(!!q(".tr-done") && coins() === before + 1, `${say}: written along the dots, one coin`);
  check(score() === "n1", `${say}: still counted once`);
  check(await until(() => spoken.slice(-2).join() === ["你寫得好棒！", U.name(w, sym)].join()), `${say}: ${spoken.slice(-2).join("")}`);
}

(async () => {
  await Promise.all([
    one("zhuyin", "ㄕ", "right"), one("zhuyin", "ㄅ", "way"), one("zhuyin", "ㄓ", "order"),
    one("english", "a", "right"), one("english", "k", "order"), one("english", "i", "right"),
    one("math", "8", "right"), one("math", "5", "order"), one("math", "0", "way"), one("math", "7", "right"),
  ]);
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
