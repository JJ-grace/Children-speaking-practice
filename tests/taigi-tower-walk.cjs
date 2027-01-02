// Walk through 動物疊羅漢 in 學台語 (js/taigi-tower.js) in a simulated phone (TY, 2027-01-02: 「疊羅漢也做台語版」): new animals
// met first, ten wishes, a wrong tap, a second miss, the page closed in the middle, the fall, two words said, the usual round.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/taigi-tower-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const tower = require("../js/taigi-tower.js");
const taigi = require("../js/taigi.js");

const view = (p) => p.q('[data-screen="taigi-play"]');
const step = (p) => (view(p) ? view(p).dataset.step : "");
const stage = (p) => (view(p) ? view(p).dataset.stage : "");
const ends = (p, lines) => p.spoken.join("|").endsWith(lines.join("|"));
const box = (p) => p.get("meta").taigiStack || {};
const now = (p) => box(p).round.steps[box(p).round.at];
const card = (p, id) => p.q(`.stk-card[data-value="${id}"]`);
const other = (one) => one.cards.find((id) => !one.want.includes(id));
const next = (p) => p.click('[data-act="tw-next"]');
const open = async (meta) => {
  const p = await ready(phone({ kids: [["k1", "安安", meta]] }));
  p.click('.home-learn [data-act="taigi"]');
  return p;
};
const all = tower.IDS.reduce((progress, id) => taigi.meetCard(progress, tower.entryOf(id).deck, tower.entryOf(id).key), null);

const parts = {
  // A new child at 簡單: what the usual rounds taught is not taught again.
  async first() {
    let p = await open({ petId: "penguin", taigiLevelPick: 1, taigi: { animals: ["狗", "貓"] } });
    check(await until(() => step(p) === "st-meet") && view(p).dataset.game === "zoo", "動物疊羅漢 in 學台語");
    const fresh = [];
    while (step(p) === "st-meet") {
      const { id } = now(p);
      const entry = tower.entryOf(id);
      check(await until(() => ends(p, [`tw:${entry.key}`, `tw:${entry.key}`])) && p.q(".stk-meet .tw-word").textContent.includes(entry.zh), `met, twice: ${entry.key}`);
      check(taigi.cleanProgress(p.get("meta").taigi)[entry.deck].includes(entry.key), "and it counts as met in 學台語");
      fresh.push(id);
      next(p);
    }
    check(fresh.length > 0 && fresh.length <= 5 && !fresh.includes("dog") && !fresh.includes("cat"), `${fresh.length} new ones, 狗 and 貓 are known`);
    let wish = now(p);
    check(await until(() => ends(p, tower.askLines(wish.want).concat(tower.LINES.ruleZoo))), `我要找, the word, and the rule once: ${tower.askLines(wish.want).join(" ")}`);
    check(p.all(".stk-card").length === 2 && p.all(".stk-ask .stk-speaker").length === 1 && !p.q(".stk-ask img") && box(p).round.who[0] === "penguin", "2 pictures, a loudspeaker only, the child's own pet asks");
    const coins = () => p.get("rewards").coins || 0;
    const score = () => JSON.stringify(p.get("rewards").score || {});
    p.tap(card(p, other(wish)));
    check(await until(() => ends(p, tower.missLines(other(wish), wish.want))), `a wrong tap: ${tower.missLines(other(wish), wish.want).join(" ")}`);
    check(score().includes("taigi"), "the first tap counts for 答題正確率");
    p.tap(card(p, wish.want[0]));
    check(stage(p) === "built" && p.all(".stk-pile [data-layer]").length === 1 && !coins(), "then the right one: it is on top, no coin");
    check(await until(() => stage(p) === "ask" && now(p) !== wish), "the next wish comes by itself");
    p.click('[data-act="tw-again"]');
    check(await until(() => ends(p, tower.askLines(now(p).want))), "再聽一次");
    for (let n = 0; n < 2; n += 1) { p.tap(card(p, now(p).want[0])); next(p); }
    check(coins() === 2 && p.all(".stk-pile [data-layer]").length === 3, "right at once: a coin each");
    p.w.BOBO.stack.TRIES = 1;
    wish = now(p);
    p.tap(card(p, other(wish)));
    check(stage(p) === "shown" && card(p, wish.want[0]).classList.contains("told") && !!p.q(".zy-skip.waits"), "the last miss: the right one shines, 下一題 waits");
    check(await until(() => ends(p, tower.showLines(wish.want))) && await until(() => !p.q(".zy-skip.waits")), `and opens after ${tower.showLines(wish.want).join(" ")}`);
    next(p);
    const at = box(p).round.at;
    p = await ready(phone({ saved: p.keep(), at: p.now }));
    p.click('.home-learn [data-act="taigi"]');
    check(step(p) === "st-order" && box(p).round.at === at && p.all(".stk-pile [data-layer]").length === 3, "after a refresh the same tower");
    while (step(p) === "st-order") { p.tap(card(p, now(p).want[0])); next(p); }
    check(step(p) === "st-end" && view(p).dataset.n === "9" && !p.q(".zoo-star"), "the end: nine, no star");
    check(await until(() => p.spoken.includes(tower.endLine(9, "zoo")) && p.spoken.includes(tower.LINES.fall)), `${tower.endLine(9, "zoo")} ${tower.LINES.fall}`);
    next(p);
    check(step(p) === "say" && !p.q(".stk") && await until(() => p.spoken.includes("換你說！")), "then a word is said, as in the usual rounds");
    next(p);
    next(p);
    check(view(p).dataset.phase === "done" && p.all(".tw-done-cards .tw-card").length === 2 && p.all(".ls-stars i").length === 2, "the end of the round shows the two");
    check(!box(p).round && p.get("meta").taigiRounds.length === 1 && p.get("meta").taigiRounds[0].total === 10, "nothing is left over; ten answers for the level");
    check(fresh.every((id) => p.get("meta").played.taigi[tower.entryOf(id).key] > 0), "the usual rounds know what was just asked");
    p.click('[data-act="tw-open"]');
    check(!p.q(".stk") && step(p) === "meet" && p.get("meta").gamesKnown.includes("tower"), "the next round is a usual one");
  },

  // 困難, all met: two at once, ten right.
  async two() {
    const p = await open({ petId: "dog", taigiLevelPick: 3, taigi: all, gamesKnown: ["tower"] });
    check(await until(() => step(p) === "st-order") && p.all(".stk-card").length === 4 && p.all(".stk-ask .stk-speaker").length === 2, "nothing new: two wishes at once, 4 pictures");
    const { want } = now(p);
    check(await until(() => ends(p, tower.askLines(want))) && !p.spoken.includes(tower.LINES.ruleZoo), `no rule again: ${tower.askLines(want).join(" ")}`);
    p.tap(card(p, want[1]));
    check(await until(() => ends(p, tower.rightLines(want[1], [want[0]]))) && stage(p) === "ask", "either one first");
    check(!box(p).round.words.includes("dog"), "the pet is not in its own tower");
    while (step(p) === "st-order") { now(p).want.forEach((id) => { if (!card(p, id).disabled) p.tap(card(p, id)); }); next(p); }
    check(view(p).dataset.n === "10" && !!p.q(".zoo-star") && p.all(".stk-pile [data-head]").length === 10 && !/NaN|undefined/.test(view(p).innerHTML), "ten: a star");
    check(await until(() => p.spoken.includes(tower.endLine(10, "zoo"))), tower.endLine(10, "zoo"));
    p.click('[data-act="st-eat"]');
    check(await until(() => p.spoken.filter((line) => line === tower.endLine(10, "zoo")).length === 2), "再看一次");
  },

  // With 夜市小老闆: one that is new comes at once, then every second round has a game, by turns. Somebody quite new: first a usual round.
  async turns() {
    const food = ["弓蕉", "蘋果", "西瓜", "王梨", "葡萄", "檨仔"].reduce((progress, key) => taigi.meetCard(progress, "fruits", key), all);
    const p = await open({ taigiLevelPick: 1, taigi: food });
    const round = async () => {
      let kind = "usual";
      for (let i = 0; i < 40 && view(p).dataset.phase !== "done"; i += 1) {
        if (p.q(".stk-scene")) kind = "tower";
        else if (!["meet", "find", "say"].includes(step(p))) kind = step(p) || "market";
        next(p);
      }
      p.click('[data-act="tw-open"]');
      if (p.screen() === "swap") p.click('[data-act="swap-stay"]');
      return kind;
    };
    const seen = [await round(), await round()];
    check(seen.includes("tower") && new Set(seen).size === 2 && !seen.includes("usual"), `two games it never played, one after the other: ${seen}`);
    const meta = p.get("meta");
    check(meta.taigiGames.tower > 0 && meta.taigiGames.market > 0, "and when each was there is kept");
    const q = await open({ taigiLevelPick: 1 });
    check(step(q) === "meet" && !q.q(".stk"), "the very first round is a usual one");
  },
};

(async () => {
  await Promise.all(Object.keys(parts).filter((name) => !process.argv[2] || name === process.argv[2]).map(async (name) => {
    try { await parts[name](); } catch (err) { check(false, `${name}: ${err.stack.split("\n").slice(0, 3).join(" ")}`); }
  }));
  await sleep(20);
  process.exit(process.exitCode || 0);
})();
