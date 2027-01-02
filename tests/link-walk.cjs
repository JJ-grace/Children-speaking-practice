// Walk through 連連看 of 認識注音 (js/link.js) in a simulated phone: lines drawn and tapped, a wrong one twice, the hint, the end.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/link-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const L = require("../js/link.js");
const Z = require("../js/zhuyin.js");
const art = require("../js/link-art.js");

const view = (p) => p.q('[data-screen="zhuyin-play"]');
const ends = (p, lines) => p.spoken.join("|").endsWith(lines.join("|"));
const coins = (p) => p.get("rewards").coins || 0;
const words = ["plane", "apple", "cat", "elephant"];
const begin = async (meta) => {
  const p = await ready(phone({ kids: [["k1", "安安", { zhuyinWords: words, zhuyinLevelPick: 1, gamesKnown: ["monster", "road", "house", "pond"], ...meta }]] }));
  p.click('.home-learn [data-act="zhuyin"]');
  return p;
};
async function to(p, kind) {
  for (let i = 0; i < 120 && view(p).dataset.step !== kind; i += 1) { p.click(`[data-act="${view(p).dataset.phase === "done" ? "zy-open" : "zy-next"}"]`); if (p.screen() === "swap") p.click('[data-act="swap-stay"]'); await sleep(8); }
  return view(p).dataset.step === kind;
}
// jsdom lays nothing out: one unit of the board is one pixel.
function finger(p, kind, [clientX, clientY]) {
  const e = new p.w.MouseEvent(kind, { bubbles: true, cancelable: true, clientX, clientY });
  Object.defineProperty(e, "pointerId", { value: 1 });
  p.q(".lk-stage").dispatchEvent(e);
}
const tops = (p) => p.all(".lk-top").map((el) => el.dataset.top);
const lows = (p) => p.all(".lk-low").map((el) => el.dataset.low);
const top = (p, sym) => art.topSpot(tops(p).indexOf(sym), tops(p).length);
const low = (p, sym) => art.lowSpot(lows(p).indexOf(sym), lows(p).length);
const draw = (p, from, to) => { finger(p, "pointerdown", from); finger(p, "pointermove", [170, 210]); finger(p, "pointermove", to); finger(p, "pointerup", to); };
const tap = (p, at) => { finger(p, "pointerdown", at); finger(p, "pointerup", at); };
const done = (p) => p.all(".lk-low.done").map((el) => el.dataset.low).join("");

const parts = {
  async play() {
    const p = await begin({ played: { look: { twin: 5, pond: 6 } } });
    check(await to(p, "link"), "連連看 comes");
    const had = coins(p);
    check(await until(() => ends(p, [L.LINES.zhuyin, L.LINES.how])) && p.q(".lk-hand"), `${p.spoken.slice(-2).join(" ")} and a hand, the first time`);
    const [a, b, c] = tops(p);
    draw(p, top(p, a), [170, 210]);
    check(!done(p) && !p.q(".held") && p.q(".lk-line").getAttribute("d") === "", "a line let go in the air is gone");
    const quiet = p.spoken.length;
    draw(p, top(p, a), low(p, a));
    check(done(p) === a && Math.abs(parseFloat(p.q(`.lk-low[data-low="${a}"]`).style.top) - (art.hungSpot(0, tops(p).length)[1] / art.HIGH * 100 - art.THING[1] * art.size(tops(p).length) / art.HIGH * 50)) < 0.2, "a line from a balloon to its picture: it hangs on the balloon");
    check(await until(() => p.spoken.slice(quiet).join() === Z.keyLine(a)), `only now the symbol is said: ${p.spoken.slice(quiet)}`);
    draw(p, top(p, b), low(p, c));
    check(p.q(".lk-snap") && p.q(`.lk-top.bad[data-top="${b}"]`) && !p.q(".hinted"), "a wrong one: the line falls off and the balloon flies up");
    check(await until(() => ends(p, ["答錯囉，沒關係。", L.LINES.again])), p.spoken.slice(-2).join(" "));
    draw(p, top(p, b), low(p, b));
    check(done(p) === a, "nothing while the balloon is away");
    check(await until(() => !p.q(".bad")), "it comes back");
    tap(p, top(p, b));
    check(p.q(`.lk-top.held[data-top="${b}"]`), "a tap holds a balloon");
    tap(p, low(p, c));
    check(await until(() => !p.q(".bad") && p.all(".hinted").length === 2) && p.q(`.lk-low.hinted[data-low="${b}"]`) && p.spoken.filter((line) => line === "答錯囉，沒關係。").length === 1, "the second miss with it: both ends light up");
    p.click('.lk [data-act="zy-again"]');
    check(await until(() => p.spoken[p.spoken.length - 1] === L.LINES.zhuyin), "再聽一次: the question, without a symbol");
    tap(p, low(p, b));
    tap(p, top(p, b));
    check(done(p).length === 2 && !p.q(".hinted"), "two taps do as well, from below too");
    tops(p).slice(2).forEach((sym) => draw(p, low(p, sym), top(p, sym)));
    const last = tops(p)[tops(p).length - 1];
    check(await until(() => view(p).dataset.phase === "feedback" && p.q(".lk-stage.all")) && coins(p) === had + 1, "all linked: the pet jumps, a coin with two misses");
    check(await until(() => ends(p, ["你答對了！", Z.keyLine(last)])) && p.q('.btn-primary[data-act="zy-next"]'), p.spoken.slice(-2).join(" "));
    check(await until(() => view(p).dataset.step !== "link", 9000), "the round goes on by itself");
    check(p.get("meta").gamesKnown.includes("link") && p.get("meta").played.look.link > 0, "it is known now");
    check(await to(p, "link"), "it comes again");
    const scroll = new p.w.Event("touchmove", { bubbles: true, cancelable: true });
    p.q(".lk-top").dispatchEvent(scroll);
    check(await until(() => p.spoken[p.spoken.length - 1] === L.LINES.zhuyin) && scroll.defaultPrevented && !p.q(".lk-hand"), "the page does not move under the finger; no rule and no hand any more");
    p.click('[data-act="zy-next"]');
    check(!p.q(".lk"), "下一題 leaves it at any time");
  },

  // 學英文: the same board with capitals and small letters.
  async letters() {
    const met = ["apple", "banana", "orange"].concat(Array.from("ABCDEFGHIJKLM"));
    const p = await ready(phone({ kids: [["k1", "安安", { englishMet: met, englishWords: false, englishLevelPick: 1, gamesKnown: ["link"] }]] }));
    p.w.BOBO.stack.turn = () => false;
    p.click('.home-learn [data-act="english"]');
    const page = () => p.q('[data-screen="english-play"]');
    for (let i = 0; i < 30 && page() && page().dataset.step !== "link"; i += 1) { p.click('[data-act="en-next"]'); await sleep(8); }
    check(page().dataset.step === "link" && tops(p).length === 3 && !p.q(".lk-hand"), `大小寫連連看 comes in the first round that can have it (${tops(p).join("")})`);
    check(await until(() => p.spoken[p.spoken.length - 1] === L.LINES.letters), L.LINES.letters);
    const had = coins(p);
    const [a, b, c] = tops(p);
    draw(p, top(p, a), low(p, b));
    check(await until(() => ends(p, ["答錯囉，沒關係。", L.LINES.again])) && await until(() => !p.q(".bad")), "a wrong one: 再看一看, no letter is said");
    draw(p, top(p, a), low(p, a));
    check(await until(() => ends(p, ["這是", `en:${a}`])), `linked: 這是 ${a}`);
    draw(p, top(p, b), low(p, b));
    draw(p, top(p, c), low(p, c));
    check(await until(() => page().dataset.phase === "feedback") && coins(p) === had + 1, "all linked, a coin");
    check(await until(() => ends(p, ["你答對了！", `en:${c}`])) && p.q('.btn-primary[data-act="en-next"]'), "你答對了！ and the last letter");
    p.click('.lk [data-act="en-again"]');
    check(await until(() => ends(p, [`en:${c}`, `en:${c}`])), "再聽一次: the letter again");
    check(await until(() => page().dataset.step !== "link", 9000), "the round goes on by itself");
    const meta = p.get("meta");
    check(meta.gamesKnown.includes("link-letters") && tops.length && meta.played.english[L.key(a)] > 0, "the pairs wait their turn now");
    check(JSON.stringify(p.get("rewards").score || {}).includes("english"), "it counts for 答題正確率");
  },
};

(async () => {
  await Promise.all(Object.keys(parts).filter((name) => !process.argv[2] || name === process.argv[2]).map(async (name) => {
    try { await parts[name](); } catch (err) { check(false, `${name}: ${err.stack.split("\n").slice(0, 3).join(" ")}`); }
  }));
  await sleep(20);
  process.exit(process.exitCode || 0);
})();
