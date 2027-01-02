// Walk through 走迷宮 of 認識注音 (js/zy-pond.js) in a simulated phone: the finger slides over the stones, two wrong ones, the
// hint, the chest, and the round goes on; then the kinds of 簡單 by turns over a few rounds.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/pond-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const P = require("../js/zy-pond.js");
const K = require("../js/zy-look.js");
require("../js/link.js"); // puts itself in the turns
const art = require("../js/zy-pond-art.js");

const view = (p) => p.q('[data-screen="zhuyin-play"]');
const ends = (p, lines) => p.spoken.join("|").endsWith(lines.join("|"));
const coins = (p) => p.get("rewards").coins || 0;
const words = ["plane", "apple", "cat", "elephant"];
const begin = async (meta) => {
  const p = await ready(phone({ kids: [["k1", "安安", { zhuyinWords: words, zhuyinLevelPick: 1, gamesKnown: ["monster", "road", "house"], ...meta }]] }));
  p.click('.home-learn [data-act="zhuyin"]');
  return p;
};
async function to(p, kind) {
  for (let i = 0; i < 90 && view(p).dataset.step !== kind; i += 1) { p.click(`[data-act="${view(p).dataset.phase === "done" ? "zy-open" : "zy-next"}"]`); if (p.screen() === "swap") p.click('[data-act="swap-stay"]'); await sleep(8); }
  return view(p).dataset.step === kind;
}
// jsdom lays nothing out: one unit of the board is one pixel.
function finger(p, kind, stone, id = 1) {
  const [clientX, clientY] = art.spot(stone);
  const e = new p.w.MouseEvent(kind, { bubbles: true, cancelable: true, clientX, clientY });
  Object.defineProperty(e, "pointerId", { value: id });
  p.q(".pd-stage").dispatchEvent(e);
  return e;
}
const read = (p) => {
  const sym = p.q(".pd-stage").dataset.sym;
  const stones = p.all(".pd-stone").map((el) => el.getAttribute("aria-label"));
  return { sym, stones, way: P.WAYS.find((way) => way.every((at) => stones[at] === sym)) };
};
const done = (p) => p.all(".pd-stone.done").length;

const parts = {
  async play() {
    const p = await begin({ played: { look: { twin: 5 } } });
    check(await to(p, "pond"), "走迷宮 comes");
    const { sym, stones, way } = read(p);
    const had = coins(p);
    check(await until(() => ends(p, ["從旗子出發，走到寶箱。", `跟著旗子上的${sym}。`, P.LINES.how])) && p.q(".pd-hand"), `${p.spoken.slice(-3).join(" ")} and a hand, the first time`);
    finger(p, "pointerdown", way[2]);
    check(done(p) === 0 && p.q(".pd-me.wiggle"), "a stone too far away: nothing happens, the pet shakes itself");
    finger(p, "pointerup", way[2]);
    finger(p, "pointerdown", way[0]);
    finger(p, "pointermove", way[1]);
    check(done(p) === 2 && !p.q(".pd-hand"), "the finger slides from stone to stone");
    const beside = (at) => stones.map((_, i) => i).filter((i) => P.near(at, i) && stones[i] !== sym && !p.q(`.pd-stone[data-stone="${i}"]`).classList.contains("gone"));
    // On to a stone with two wrong ones beside it.
    let here = 1;
    while (beside(way[here]).length < 2 && here < way.length - 2) { here += 1; finger(p, "pointermove", way[here]); }
    const [one, two] = beside(way[here]);
    finger(p, "pointermove", one);
    check(await until(() => p.q(".pd-animal")) && p.q(`.pd-stone[data-stone="${one}"]`).classList.contains("gone"), `${stones[one]} was somebody's back: ${p.q(".pd-animal img").getAttribute("src")}`);
    check(await until(() => ends(p, ["答錯囉，沒關係。"].concat(P.wrongLines(sym, stones[one])))), p.spoken.slice(-3).join(" "));
    finger(p, "pointermove", way[here + 1]);
    check(done(p) === here + 1, "the finger has to come up first after a wrong one");
    finger(p, "pointerup", way[here + 1]);
    await until(() => !p.q(".pd-me.out"));
    if (two !== undefined) {
      finger(p, "pointerdown", two);
      finger(p, "pointerup", two);
      check(await until(() => ends(p, P.wrongLines(sym, stones[two]))) && p.spoken.filter((line) => line === "答錯囉，沒關係。").length === 1, "the second time without 答錯囉");
      check(await until(() => p.q(".pd-stone.hinted")) && Number(p.q(".pd-stone.hinted").dataset.stone) === way[here + 1], "and the next right stone lights up");
      await until(() => !p.q(".pd-me.out"));
    }
    finger(p, "pointerdown", way[here + 1]);
    finger(p, "pointerup", way[here + 1]);
    check(done(p) === here + 2 && !p.q(".pd-stone.hinted"), "a tap does as well");
    p.click('.pd [data-act="zy-again"]');
    check(await until(() => ends(p, ["從旗子出發，走到寶箱。", `跟著旗子上的${sym}。`])), "再聽一次: the question");
    finger(p, "pointerdown", way[here + 1]);
    way.slice(here + 2).forEach((at) => finger(p, "pointermove", at));
    check(await until(() => view(p).dataset.phase === "feedback" && p.q(".pd-chest.open")) && coins(p) === had + 1, "over there: the chest opens, a coin with two slips");
    check(await until(() => ends(p, P.rightLines(sym))) && p.q('.btn-primary[data-act="zy-next"]'), P.rightLines(sym).join(" "));
    check(await until(() => view(p).dataset.step !== "pond", 9000), "the round goes on by itself");
    check(p.get("meta").gamesKnown.includes("pond") && p.get("meta").played.look.pond > 0, "it is known now");
    check(JSON.stringify(p.get("rewards").score || {}).includes("zhuyin"), "it counts for 答題正確率");
    const scroll = new p.w.Event("touchmove", { bubbles: true, cancelable: true });
    check(await to(p, "pond"), "it comes again");
    p.q(".pd-stone").dispatchEvent(scroll);
    check(scroll.defaultPrevented && !p.q(".pd-hand") && !p.spoken.slice(-2).includes(P.LINES.how), "the page does not move under the finger; no rule and no hand any more");
    p.click('[data-act="zy-next"]');
    check(!p.q(".pd"), "下一題 leaves it at any time");
  },

  async turns() {
    const p = await begin({});
    const seen = [];
    for (let round = 0; round < 6; round += 1) {
      const kinds = [];
      for (let i = 0; i < 60 && view(p) && view(p).dataset.phase !== "done"; i += 1) { kinds.push(view(p).dataset.step); p.click('[data-act="zy-next"]'); await sleep(2); }
      if (!kinds.some((kind) => kind.startsWith("house"))) { seen.push(kinds.find((kind) => K.KINDS.includes(kind))); check(kinds.length === 10, `ten questions, the game too: ${kinds.join(" ")}`); }
      p.now += 5000;
      p.click('[data-act="zy-open"]');
      if (p.screen() === "swap") p.click('[data-act="swap-stay"]');
      await sleep(5);
    }
    check(seen.length === 3 && seen.every(Boolean) && seen[0] !== seen[1], `by turns: ${seen.join(", ")}`);
  },
};

(async () => {
  await Promise.all(Object.keys(parts).filter((name) => !process.argv[2] || name === process.argv[2]).map(async (name) => {
    try { await parts[name](); } catch (err) { check(false, `${name}: ${err.stack.split("\n").slice(0, 3).join(" ")}`); }
  }));
  await sleep(20);
  process.exit(process.exitCode || 0);
})();
