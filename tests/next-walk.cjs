// 下一題 in every unit, in a simulated phone (TY, 2027-01-03: 「這邊下一題很容易誤按」): in a game and in every question of several taps
// the first tap lights up what to play with and a second one skips; a question of one tap is skipped at once (js/skip-guard.js).
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/next-walk.cjs [unit,unit]
const { phone, ready, check, sleep } = require("./phone.cjs");
const guard = require("../js/skip-guard.js");
const english = require("../js/english.js");
const zhuyin = require("../js/zhuyin.js");
const taigi = require("../js/taigi.js");

const met = Object.fromEntries(taigi.DECK_ORDER.map((deck) => [deck, taigi.DECKS[deck].items.map((one) => one.key)]));
const KNOWN = ["house", "house-tone", "tone", "monster", "road", "pond", "link", "link-letters", "market", "stack", "stack-zoo", "stack-monster", "bubble", "tower"];
const UNITS = {
  zhuyin: { next: "zy-next", open: "zy-open", meta: { zhuyinWords: zhuyin.WORDS ? zhuyin.WORDS.slice(0, 40).map((one) => one.key) : ["plane", "apple", "cat", "elephant"] }, level: "zhuyinLevelPick" },
  english: { next: "en-next", open: "en-open", meta: { englishMet: Object.keys(english.BY_SYM) }, level: "englishLevelPick", later: { englishStack: { last: "", count: 1, bubble: { at: 1 } } } }, // then the games that are stacked
  taigi: { next: "tw-next", open: "tw-open", meta: { taigi: { next: "fruits", ...met } }, level: "taigiLevelPick" },
  math: { next: "mt-next", open: "mt-open", meta: {}, level: "mathLevelPick" },
  explore: { next: "ex-next", open: "ex-open", meta: {}, level: "exploreLevelPick" },
};
const HOME = { zhuyin: ".home-zy", english: ".home-en", taigi: ".home-tw", math: ".home-math", explore: ".home-ex" };
const view = (p) => p.q('[data-screen$="-play"]');
const kindOf = (p, unit) => (unit !== "explore" ? view(p).dataset.step : p.q(".ex-slots") ? "order" : p.q(".ex-rescue") ? "rescue" : "one");

async function walk(unit) {
  const U = UNITS[unit];
  const seen = { held: new Set(), passed: new Set(), wrong: [] };
  const want = guard.SEVERAL[unit].filter((kind) => !["stack", "join", "eat", "touch", "queue", "train"].includes(kind)); // 學數學: these come only the first time
  for (let level = 1; level <= 3; level += 1) {
    const p = await ready(phone({ kids: [["k1", "安安", { ...U.meta, ...(level > 1 ? U.later : {}), [U.level]: level, gamesKnown: KNOWN, dayLimit: 0, restEvery: 0, unitRest: 0 }]] }));
    p.click(HOME[unit]);
    for (let i = 0; i < 700; i += 1) {
      await sleep(1);
      if (p.screen() === "swap") { p.click('[data-act="swap-stay"]'); continue; }
      if (!view(p)) throw new Error(`${unit}: ${p.screen()}`);
      if (view(p).dataset.phase === "done") {
        if (want.every((kind) => seen.held.has(kind))) break;
        p.click(`[data-act="${U.open}"]`);
        continue;
      }
      const kind = kindOf(p, unit);
      const several = guard.SEVERAL[unit].includes(kind);
      const el = view(p);
      const sel = `[data-act="${U.next}"]`;
      if (!p.q(sel)) throw new Error(`${unit} ${kind}: no 下一題`);
      if (several && el.dataset.taps !== "many") seen.wrong.push(`${kind}: data-taps`);
      p.click(sel);
      const held = Boolean(p.q(".look-here"));
      if (held !== several) { seen.wrong.push(kind); }
      (held ? seen.held : seen.passed).add(kind);
      if (!held) continue;
      const lit = p.all(".look-here");
      if (kind === "road" && lit.length !== p.all(".rd-sign").length) seen.wrong.push("road: not every sign");
      p.click(sel);
      if (p.q(".look-here") && lit.some((one) => one.isConnected)) seen.wrong.push(`${kind}: a second tap does not skip`);
    }
  }
  check(!seen.wrong.length, `${unit}: right for every question ${[...new Set(seen.wrong)].join(", ")}`);
  check(want.every((kind) => seen.held.has(kind)), `${unit}: the first tap skips nothing in ${[...seen.held].join(", ")}${want.filter((kind) => !seen.held.has(kind)).map((kind) => `; never met: ${kind}`)}`);
  check(seen.passed.size > 0, `${unit}: skipped at once: ${[...seen.passed].join(", ")}`);
}

(async () => {
  for (const unit of (process.argv[2] || Object.keys(UNITS).join()).split(",")) {
    try { await walk(unit); } catch (err) { check(false, `${unit}: ${err.stack}`); }
  }
  process.exit(process.exitCode || 0);
})();
