// Walk through 變身泡泡機 of 學英文 (js/bubble.js) in a simulated phone (TY, 2027-01-02: 「123」 to the sketches): new words,
// three orders, a wrong tap, a second one, the page put away, mixing, the album, two words said, and whose turn is next.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/bubble-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const bubble = require("../js/bubble.js");
const english = require("../js/english.js");

const view = (p) => p.q('[data-screen="english-play"]');
const step = (p) => (view(p) ? view(p).dataset.step : "");
const stage = (p) => (view(p) ? view(p).dataset.stage : "");
const ends = (p, lines) => p.spoken.join("|").endsWith(lines.join("|"));
const card = (p, word) => p.q(`.bb-card[data-key="${word}"]`);
const next = (p) => p.click('[data-act="en-next"]');
const met = (p) => p.get("meta").englishMet || [];
const open = async (meta) => {
  const p = await ready(phone({ kids: [["k1", "安安", meta]] }));
  p.click('.home-learn [data-act="english"]');
  return p;
};
const words = (p) => p.all(".bb-card").map((el) => el.dataset.key);
// What is asked: the English words of the last order said.
const asked = (p) => { const at = p.spoken.lastIndexOf(bubble.LINES.want); return p.spoken.slice(at + 1).filter((line) => line.startsWith("en:")).map((line) => line.slice(3)).filter((word) => words(p).includes(word)); };
const wanted = async (p, n) => { await until(() => stage(p) === "want" && asked(p).length >= n && !p.q(".bb-ask.talk"), 9000); return asked(p).slice(0, n); };
const other = (p, want) => words(p).find((word) => !want.includes(word));
const all = { englishMet: bubble.WORDS, gamesKnown: [] };
const coins = (p) => p.get("rewards").coins || 0;

const parts = {
  async first() {
    const p = await open({ petId: "penguin", englishLevelPick: 1, englishMet: ["banana"] });
    check(await until(() => step(p) === "meet"), "new words first");
    const fresh = [];
    while (step(p) === "meet") { await sleep(30); next(p); fresh.push(met(p)[met(p).length - 1]); await sleep(10); }
    check(step(p) === "bubble" && fresh.length === 4 && fresh.every((word) => bubble.kindOf(word)), `met: ${fresh}`);
    let [want] = await wanted(p, 1);
    check(p.spoken.includes(bubble.LINES.rule) && words(p).length === 3 && p.all(".bb-hand").length === 1 && p.all(".bb-ask svg").length === 1, "我要, the word, the rule once; 3 pictures, a hand shows the first time what to do");
    const wrong = other(p, [want]);
    p.tap(card(p, wrong));
    check(stage(p) === "no" && p.q(".bb-tag b").textContent === wrong, `a wrong tap: the pet turns into ${wrong}`);
    check(await until(() => ends(p, ["答錯囉，沒關係。"].concat(bubble.wrongLines(wrong))) || ends(p, bubble.askLines([want]))), `and hears ${bubble.wrongLines(wrong).join(" ")}`);
    check(await until(() => stage(p) === "want") && await until(() => ends(p, bubble.askLines([want]))) && !p.q(".hinted"), "then the wish again");
    p.tap(card(p, other(p, [want])));
    check(await until(() => stage(p) === "want", 4000) && card(p, want).classList.contains("hinted") && await until(() => ends(p, bubble.hintLines(want))), `a second one: ${bubble.hintLines(want).join(" ")}`);
    check(p.spoken.filter((line) => line === "答錯囉，沒關係。").length === 1, "答錯囉，沒關係 only once");
    p.tap(card(p, want));
    check(stage(p) === "blow" && await until(() => stage(p) === "pop"), "the right one: a bubble, and the pet has changed");
    for (let order = 0; order < 3; order += 1) {
      for (let i = order ? 0 : 1; i < 2; i += 1) { await until(() => stage(p) === "want", 9000); [want] = await wanted(p, 1); p.tap(card(p, want)); await until(() => stage(p) === "pop"); }
    }
    check(coins(p) === 2 && p.get("meta").bubbleSeen.length === 3, "three pets in the album, a coin for each order right at once");
    check(await until(() => stage(p) === "want" && p.spoken.includes(bubble.LINES.free), 9000) && words(p).length === 6, "then the child mixes itself: 6 pictures");
    const [part, fur] = ["part", "fur"].map((kind) => words(p).find((word) => bubble.kindOf(word) === kind));
    p.tap(card(p, part));
    check(await until(() => ends(p, bubble.wrongLines(part))) && stage(p) === "want", "each says what it is");
    p.tap(card(p, fur));
    check(await until(() => stage(p) === "end", 9000) && p.q(".bb-cell.new").dataset.key === `${part}+${fur}` && coins(p) === 2, "one of each: it changes, and the album shows it; no coin");
    const cell = p.q(".bb-cell.on");
    p.tap(cell);
    check(await until(() => ends(p, bubble.popLines(cell.dataset.key.split("+")))), "a pet in the album says its words");
    p.click('[data-act="bb-more"]');
    check(await until(() => stage(p) === "want") && words(p).length === 6, "再配一個");
    next(p);
    check(step(p) === "say", "下一題: a word is said, as in the usual rounds");
    next(p); next(p);
    check(view(p).dataset.phase === "done" && p.all(".en-done-word").length === 2, "the end of the round");
    const box = p.get("meta").englishStack;
    check(box.last === "stack" && box.bubble.at === 0 && !box.count && p.get("meta").gamesKnown.includes("bubble"), "the count of the other games stays as it was");
    check(p.get("meta").englishRounds[0].total === 8, `its answers count for the level: ${JSON.stringify(p.get("meta").englishRounds)}`);
    check(JSON.stringify(p.get("rewards").score || {}).includes("english"), "and for 答題正確率");
    p.click('[data-act="en-open"]');
    check(step(p) !== "bubble" && !p.q(".stk"), "the next round is a usual one");
  },

  async three() {
    const p = await open({ petId: "frog", englishLevelPick: 3, ...all, gamesKnown: ["bubble"] });
    const want = await wanted(p, 3);
    check(want.length === 3 && words(p).length === 6 && !p.q(".bb-hand") && !p.spoken.includes(bubble.LINES.rule), `困難: ${want} among 6, no rule again`);
    check(!words(p).includes("frog"), "a frog does not turn into a frog");
    p.tap(card(p, want[2]));
    check(stage(p) === "want" && p.all(".bb-in.on").length === 1 && p.all(".bb-ask svg").length === 2 && await until(() => ends(p, bubble.rightLines(want[2], want.slice(0, 2)))), "any one first; the others are said again");
    p.away(1);
    check(await until(() => ends(p, bubble.askLines(want.slice(0, 2)))), "put away and taken out: what is still missing");
    p.click('[data-act="en-again"]');
    check(await until(() => ends(p, bubble.askLines(want.slice(0, 2)))), "再聽一次 too");
    p.tap(card(p, want[0])); p.tap(card(p, want[1]));
    check(stage(p) === "blow" && await until(() => stage(p) === "pop") && p.q(".bb-pet").className.includes(`mv-${want[2]}`), "all three: the pet moves too");
    next(p);
    check(step(p) === "say", "下一題 leaves the game at any time");
    next(p); next(p);
    check(view(p).dataset.phase === "done" && !p.get("meta").englishStack.bubble, "and then it is still its turn");
  },

  async turns() {
    const p = await open({ englishLevelPick: 1, englishMet: english.WORD_SYMS, englishStack: { last: "", count: 4, bubble: { at: 1 } } });
    check(!!p.q(".stk"), "three other games since: it is not its turn yet");
    for (let i = 0; i < 40 && view(p).dataset.phase !== "done"; i += 1) next(p);
    check(p.get("meta").englishStack.bubble.at === 1 && p.get("meta").englishStack.count === 5, "another game keeps when it was");
    const q = await open({ englishLevelPick: 1, ...all, englishStack: { last: "", count: 5, bubble: { at: 1 } } });
    check(step(q) === "bubble", "after four it is");
  },
};

(async () => {
  await Promise.all(Object.keys(parts).filter((name) => !process.argv[2] || name === process.argv[2]).map(async (name) => {
    try { await parts[name](); } catch (err) { check(false, `${name}: ${err.stack.split("\n").slice(0, 3).join(" ")}`); }
  }));
  await sleep(20);
  process.exit(process.exitCode || 0);
})();
