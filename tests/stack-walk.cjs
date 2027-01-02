// Walk through the games of 學英文, 疊漢堡, 疊冰淇淋, 動物疊羅漢 and 做小怪獸 (js/stack.js) in a simulated phone (TY, 2027-01-01: 「英文是不是能也有像是注音蓋大樓的
// 單元 像是蓋漢堡 或是 疊冰淇淋」): the words met first, ten wishes answered by tapping, a wrong tap, a second miss,
// 下一題 without an answer, the page closed in the middle, the customer's meal, and the usual round after it.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/stack-walk.cjs
const { phone, ready, check, until, sleep, START } = require("./phone.cjs");
const stack = require("../js/stack.js");

const view = (p) => p.q('[data-screen="english-play"]');
const step = (p) => (view(p) ? view(p).dataset.step : "");
const stage = (p) => (view(p) ? view(p).dataset.stage : "");
const last = (p, n) => p.spoken.slice(-n).join("|");
const box = (p) => p.get("meta").englishStack || {};
const now = (p) => box(p).round.steps[box(p).round.at];
const card = (p, id) => p.q(`.stk-card[data-value="${id}"]`);
// 變身泡泡機 (tests/bubble-walk.cjs), which takes turns with these games, was there just now.
const open = async (meta) => {
  const old = meta.englishStack || {};
  const p = await ready(phone({ kids: [["k1", "安安", { ...meta, englishStack: { ...old, bubble: { at: old.count || 0 } } }]] }));
  p.click('.home-learn [data-act="english"]');
  return p;
};
// The words before the game, each by 下一題.
async function meetAll(p) {
  let n = 0;
  while (step(p) === "st-meet") {
    const { id } = now(p);
    const ask = stack.meetLines(id).join("|");
    check(await until(() => last(p, 4) === ask) && p.q(".stk-meet .en-word").textContent === stack.wordOf(id) && p.all(".stk-row .past").length === n, `met: ${ask}`);
    n += 1;
    p.click('[data-act="en-next"]');
  }
  return n;
}

const parts = {
  async burger() {
    let p = await open({ englishLevelPick: 1 });
    check(await until(() => step(p) === "st-meet") && view(p).dataset.game === "burger", "the first round is a burger");
    check(await meetAll(p) === 5, "five new words are met");
    check(["apple", "cheese", "banana", "tomato", "orange"].every((id) => p.get("meta").englishMet.includes(id)), "fruit and usual ones, and kept as met");
    let wish = now(p);
    check(await until(() => p.spoken.includes(stack.LINES.rule)) && p.spoken.join("|").includes(stack.askLines(wish.want).join("|")), "the customer orders, and the rule is said once");
    check(p.all(".stk-card").length === 2 && p.all(".stk-ask .stk-speaker").length === 1 && !p.q(".stk-ask img"), "2 pictures, and the bubble shows a loudspeaker only");
    // A wrong tap, then the right one: one layer and no coin.
    const other = (one) => one.cards.find((id) => !one.want.includes(id));
    const coins = () => p.get("rewards").coins || 0;
    p.tap(card(p, other(wish)));
    check(await until(() => last(p, 4) === stack.missLines(other(wish), wish.want).join("|")) && card(p, other(wish)).disabled, "a wrong tap: what it was, and the wish again");
    p.tap(card(p, wish.want[0]));
    check(stage(p) === "built" && p.all(".stk-pile [data-layer]").length === 1 && p.q(`[data-layer="${wish.want[0]}"]`) && !coins(), "then the right one: it falls on the burger, no coin");
    check(await until(() => p.spoken[p.spoken.length - 1] === stack.line(wish.want[0])), "Jenny says it once more");
    check(await until(() => now(p) !== wish && stage(p) === "ask" && box(p).round.at === 6), "the next wish comes by itself");
    // Right at once.
    wish = now(p);
    p.tap(card(p, wish.want[0]));
    check(p.all(".stk-pile [data-layer]").length === 2 && coins() === 1, "right at once: a layer and a coin");
    // Two misses.
    p.click('[data-act="en-next"]');
    wish = now(p);
    p.tap(card(p, other(wish)));
    p.tap(card(p, other(wish)));
    check(stage(p) === "ask", "the same wrong one again changes nothing");
    p.w.BOBO.stack.TRIES = 1;
    p.click('[data-act="en-next"]');
    wish = now(p);
    p.spoken.length = 0;
    p.tap(card(p, other(wish)));
    check(stage(p) === "shown" && card(p, wish.want[0]).classList.contains("told") && p.all(".stk-pile [data-layer]").length === 2, "the last miss: the right one shines, no layer");
    check(!!p.q(".zy-skip.waits"), "下一題 waits for the explanation");
    check(await until(() => p.spoken.join("|").endsWith(stack.showLines(wish.want).join("|"))) && await until(() => !p.q(".zy-skip.waits")), "and opens when it was said");
    p.click('[data-act="en-next"]');
    // Closed and opened again.
    const at = box(p).round.at;
    p = await ready(phone({ saved: p.keep(), at: p.now }));
    p.click('.home-learn [data-act="english"]');
    check(step(p) === "st-order" && box(p).round.at === at && p.all(".stk-pile [data-layer]").length === 2, "after a refresh the same wish and the same burger");
    while (step(p) === "st-order") {
      for (const id of now(p).want) p.tap(card(p, id));
      p.click('[data-act="en-next"]');
    }
    check(step(p) === "st-end" && view(p).dataset.n === "8" && p.all("#stk-bites circle").length === 3 && !p.q(".stk-friend"), "the end: 8 layers, a lid, and the customer bites");
    check(await until(() => p.spoken.includes(stack.endLine(8, "burger"))), stack.endLine(8, "burger"));
    p.click('[data-act="st-eat"]');
    check(await until(() => p.spoken.filter((line) => line === stack.endLine(8, "burger")).length === 2), "再看一次 shows it once more");
    p.click('[data-act="en-next"]');
    check(step(p) === "say", "then two of the words are said");
    p.click('[data-act="en-next"]');
    p.click('[data-act="en-next"]');
    check(view(p).dataset.phase === "done" && p.all(".en-done-word").length === 2 && p.all(".ls-stars i").length === 2, "the end of the round shows the two");
    check(box(p).last === "stack" && box(p).count === 1 && box(p).had.burger.length === 5 && !box(p).round && p.get("meta").gamesKnown.includes("stack"), "kept: a game was played");
    check(Object.keys(p.get("rewards").score).some((key) => key.split("|").includes("english")), "the first taps count for 答題正確率");
    p.click('[data-act="en-open"]');
    check(step(p) === "meet" && !p.q(".stk"), "the next round is a usual one");
  },

  // 困難, all met: no meeting, two things at once, ten right.
  async ice() {
    const met = stack.IDS.filter(stack.isCard);
    const p = await open({ englishLevelPick: 3, englishMet: met, englishStack: { last: "", count: 2 }, gamesKnown: ["stack"] });
    check(await until(() => step(p) === "st-order") && view(p).dataset.game === "ice" && p.all(".stk-card").length === 4, "nothing new: the first wish at once, 4 pictures");
    const { want } = now(p);
    check(await until(() => p.spoken.join("|").endsWith(stack.askLines(want).join("|"))) && p.all(".stk-ask .stk-speaker").length === 2, `two things: ${stack.askLines(want).join(" ")}`);
    check(!p.spoken.includes(stack.LINES.rule), "the rule is not said again");
    p.tap(card(p, want[1]));
    check(await until(() => last(p, 3) === stack.rightLines(want[1], [want[0]]).join("|")) && p.all(".stk-ask .got").length === 1 && stage(p) === "ask", "either one first; the other is asked for once more");
    while (step(p) === "st-order") {
      for (const id of now(p).want) if (!card(p, id).disabled) p.tap(card(p, id));
      p.click('[data-act="en-next"]');
    }
    check(view(p).dataset.n === "10" && p.all(".stk-friend").length === 3 && !!p.q(".stk-rainbow"), "ten balls: friends and a rainbow");
    check(await until(() => p.spoken.includes(stack.endLine(10, "ice"))), stack.endLine(10, "ice"));
  },

  // 簡單, all met: ten different layers on the burger and on the ice cream.
  async different() {
    for (const [count, game] of [[0, "burger"], [2, "ice"], [6, "ice"]]) {
      const p = await open({ englishLevelPick: 1, englishMet: stack.IDS.filter(stack.isCard), played: { english: { "stack-orange-color": 5 } }, englishStack: { last: "", count }, gamesKnown: ["stack"] });
      check(await until(() => step(p) === "st-order") && view(p).dataset.game === game && p.all(".stk-card").length === 2, `${game}: 2 pictures`);
      const wants = [];
      while (step(p) === "st-order") { for (const id of now(p).want) { wants.push(id); p.tap(card(p, id)); } p.click('[data-act="en-next"]'); }
      check(view(p).dataset.n === "10" && new Set(wants).size === 10, `ten different ones: ${wants.join(" ")}`);
    }
  },

  // 動物疊羅漢: the child's own pet asks; ten lie on each other, then they fall over and laugh.
  async zoo() {
    const met = stack.IDS.filter(stack.isCard);
    let p = await open({ petId: "dog0", englishLevelPick: 1, englishMet: met, englishStack: { last: "", count: 1 }, gamesKnown: ["stack"] });
    check(await until(() => step(p) === "st-order") && view(p).dataset.game === "zoo" && p.all(".stk-card").length === 2, "the second game: animals");
    check(box(p).round.who[0] === "dog0" && !!p.q(".stk-who img"), "the child's own pet asks");
    check(await until(() => p.spoken.join("|").endsWith(stack.askLines(now(p).want, "zoo").concat(stack.LINES.ruleZoo).join("|"))), "我要找 and the animal first, then the rule, once");
    const wrong = now(p).cards.find((id) => !now(p).want.includes(id));
    const wish = now(p).want;
    p.tap(card(p, wrong));
    check(await until(() => p.spoken.join("|").endsWith(stack.missLines(wrong, wish, "zoo").join("|"))), "a wrong tap says 我要找 again");
    for (let n = 0; n < 3; n += 1) { for (const id of now(p).want) p.tap(card(p, id)); p.click('[data-act="en-next"]'); }
    check(p.all(".stk-pile [data-layer]").length === 3 && p.all(".stk-pile [data-head]").length === 3, "three animals, each with its head in front");
    p = await ready(phone({ saved: p.keep(), at: p.now }));
    p.click('.home-learn [data-act="english"]');
    check(step(p) === "st-order" && p.all(".stk-pile [data-layer]").length === 3 && box(p).round.who[0] === "dog0", "after a refresh the same tower");
    while (step(p) === "st-order") { for (const id of now(p).want) p.tap(card(p, id)); p.click('[data-act="en-next"]'); }
    check(step(p) === "st-end" && view(p).dataset.n === "10" && p.all(".stk-pile [data-layer]").length === 10 && !!p.q(".zoo-star"), "ten: the pet is on top with a star");
    check(new Set(p.all(".stk-pile [data-layer]").map((el) => el.dataset.layer)).size === 10, "ten different animals at 簡單 too");
    check(await until(() => p.spoken.includes(stack.endLine(10, "zoo")) && p.spoken.includes(stack.LINES.fall)), `${stack.endLine(10, "zoo")} ${stack.LINES.fall}`);
    check(!p.q('.stk-pile [style*="NaN"]') && p.get("meta").gamesKnown.includes("stack-zoo"), "they fell on the mat; the rule is known");
    p.click('[data-act="en-next"]');
    check(step(p) === "say", "then two of the words are said");
  },

  // 做小怪獸: what was missed is put on as well; a finished one is kept and dances along the next time.
  async monster() {
    let p = await open({ englishLevelPick: 3, englishMet: stack.IDS.filter(stack.isCard), englishStack: { last: "", count: 3 }, gamesKnown: ["stack", "stack-monster"] });
    check(await until(() => step(p) === "st-order") && view(p).dataset.game === "monster" && p.all(".stk-card").length === 4, "a monster, 4 pictures");
    p.tap(card(p, now(p).want[0]));
    p.click('[data-act="en-next"]');
    const missed = now(p).want[0];
    p.click('[data-act="en-next"]');
    while (step(p) === "st-order" && now(p).want[0].split(" ").length === 1) { p.tap(card(p, now(p).want[0])); p.click('[data-act="en-next"]'); }
    const [want] = now(p).want;
    check(await until(() => last(p, 2) === `我要|${stack.line(want)}`), `a colour and a part in one breath: ${want}`);
    const other = now(p).cards.find((id) => id !== want);
    p.tap(card(p, other));
    check(await until(() => p.spoken.join("|").endsWith(stack.missLines(other, [want], "monster").join("|"))), `a wrong tap: ${stack.missLines(other, [want], "monster").join(" ")}`);
    while (step(p) === "st-order") { p.tap(card(p, now(p).want[0])); p.click('[data-act="en-next"]'); }
    check(step(p) === "st-end" && await until(() => p.spoken.includes(stack.endLine(9, "monster"))), `missed ${missed}: ${stack.endLine(9, "monster")}`);
    p.click('[data-act="en-next"]');
    p.click('[data-act="en-next"]');
    p.click('[data-act="en-next"]');
    const kept = box(p).album;
    check(view(p).dataset.phase === "done" && kept.length === 1 && kept[0].parts.eyes && kept[0].parts.mouth && kept[0].body, "one whole monster is kept");

    p = await open({ englishLevelPick: 1, englishStack: { last: "", count: 3, album: kept } });
    check(await meetAll(p) === 5, "two small ones: five new words");
    check(await until(() => p.spoken.includes(stack.LINES.ruleMonster)), stack.LINES.ruleMonster);
    while (step(p) === "st-order") { p.tap(card(p, now(p).want[0])); p.click('[data-act="en-next"]'); }
    check(step(p) === "st-end" && await until(() => p.spoken.includes(stack.LINES.danceTwo)), stack.LINES.danceTwo);
    check(!/undefined|NaN/.test(view(p).innerHTML), "nothing undrawn");
    for (let n = 0; n < 3; n += 1) p.click('[data-act="en-next"]');
    check(box(p).album.length === 3, "and both join the other");
  },

  // Nothing tapped: nothing stands there, and no fireworks.
  async none() {
    const p = await open({ englishLevelPick: 2, englishMet: ["red", "blue", "yellow", "green"], englishStack: { last: "", count: 6 } });
    await meetAll(p);
    while (step(p) === "st-order") p.click('[data-act="en-next"]');
    check(step(p) === "st-end" && view(p).dataset.n === "0" && !p.q('[data-act="st-eat"]') && !p.q('.stk-pile [transform*="NaN"]'), "no ball: an empty cone");
    check(await until(() => p.spoken.includes(stack.LINES.none)), stack.LINES.none);
    check(p.get("meta").played.english["stack-orange-color"] > 0, "the colour orange is kept as met");
    p.click('[data-act="home"]');
    // The next day it does not go on.
    const q = await ready(phone({ saved: p.keep(), at: START + 86400000 }));
    q.click('.home-learn [data-act="english"]');
    check(step(q) !== "st-end", "the next day a new one starts");
  },
};

(async () => {
  for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(parts)) {
    try { await parts[name](); } catch (err) { check(false, `${name}: ${err.stack.split("\n").slice(0, 3).join(" ")}`); }
  }
  await sleep(20);
  process.exit(process.exitCode || 0);
})();
