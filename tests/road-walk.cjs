// Walk through 走到哪算哪 of 認識注音 (js/zy-road.js) in a simulated phone (TY, 2027-01-02: 「123」 to the sketches): a wrong road, a
// second one, the right ones, the page put away, the child's own road, the map and its chest, and whose turn is next.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/road-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const R = require("../js/zy-road.js");

const view = (p) => p.q('[data-screen="zhuyin-play"]');
const stage = (p) => (p.q(".view.rd") ? p.q(".view.rd").dataset.stage : "");
const ends = (p, lines) => p.spoken.join("|").endsWith(lines.join("|"));
const signs = (p) => p.all(".rd-sign").map((el) => el.dataset.key);
const go = (p, word) => p.tap(p.q(`.rd-sign[data-key="${word}"]`));
const asked = (p) => { const line = p.spoken.filter((one) => /^想去看/.test(one)).pop() || ""; return R.STOPS.map((one) => one.word).find((word) => line === R.askLine(word)); };
const coins = (p) => p.get("rewards").coins || 0;
const words = ["plane", "apple", "cat", "elephant"];
const begin = async (meta) => {
  const p = await ready(phone({ kids: [["k1", "安安", { zhuyinWords: words, ...meta }]] }));
  p.click('.home-learn [data-act="zhuyin"]');
  return p;
};
// The steps up to the game, in the next round if this one has a house.
async function toRoad(p) {
  const kinds = [];
  while (view(p).dataset.step !== "road" && kinds.length < 60) {
    const over = view(p).dataset.phase === "done";
    if (!over) kinds.push(view(p).dataset.step);
    p.click(`[data-act="${over ? "zy-open" : "zy-next"}"]`);
    await sleep(10);
  }
  return kinds;
}
const word = async (p, old) => { await until(() => stage(p) === "pick" && asked(p) && asked(p) !== old && !p.q(".rd-ask.talk"), 9000); return asked(p); };

const parts = {
  async first() {
    const p = await begin({ petId: "dog", zhuyinLevelPick: 1, gamesKnown: ["tone", "monster", "house"] });
    const before = await toRoad(p);
    check(before.every((kind) => kind === "meet"), `new: it is the first question of the next round (${before.length} symbols met before)`);
    let aim = await word(p);
    check(ends(p, R.askLines(aim, true)) && signs(p).length === 2 && p.q(".rd-ask img") && p.all(".rd-hand").length === 1, `${R.askLines(aim, true).join(" ")}, two signs, a hand`);
    check(p.all(".rd-sign").every((el) => el.textContent.trim().length === 1), "簡單: one symbol on a sign");
    const wrong = signs(p).find((one) => one !== aim);
    go(p, wrong);
    check(stage(p) === "go" && await until(() => stage(p) === "there") && p.q(".rd-label").textContent.includes(wrong[0]), `the wrong road leads to ${wrong}`);
    check(await until(() => ends(p, ["答錯囉，沒關係。"].concat(R.wrongLines(wrong)))), R.wrongLines(wrong).join(" "));
    check(await until(() => stage(p) === "pick" && ends(p, R.askLines(aim)), 9000) && signs(p).length === 2 && !signs(p).includes(wrong), "from there it is asked once more, without that sign and without the rule");
    go(p, signs(p).find((one) => one !== aim));
    check(await until(() => p.q(".rd-sign.hinted")) && p.q(".rd-sign.hinted").dataset.key === aim && await until(() => ends(p, R.hintLines(aim))), `a second one: ${R.hintLines(aim).join(" ")}`);
    check(p.spoken.filter((line) => line === "答錯囉，沒關係。").length === 1, "答錯囉，沒關係 only once");
    for (let fork = 0; fork < 3; fork += 1) {
      go(p, aim);
      check(await until(() => stage(p) === "there" && ends(p, R.rightLines(aim)), 9000), R.rightLines(aim).join(" "));
      if (fork < 2) aim = await word(p, aim);
    }
    check(await until(() => stage(p) === "pick" && ends(p, [R.LINES.free]), 9000) && p.all(".rd-sign.gold").length === 3 && p.all(".rd-fog").length === 3, "the last fork: three golden signs, nobody knows where they lead");
    const own = signs(p)[1];
    go(p, own);
    check(await until(() => ends(p, [R.seeLine(own)]), 9000) && !p.spoken.slice(-1)[0].includes("答"), `and nothing is judged: ${R.seeLine(own)}`);
    check(coins(p) === 0 && await until(() => stage(p) === "map", 9000) && p.all(".rd-stop").length === 5, "the map has all five places, the wrong one too");
    check(await until(() => p.q(".rd-chest.open") && ends(p, [R.LINES.map]), 9000) && coins(p) === 2, "the chest: a coin for each word found at once");
    p.tap(p.all(".rd-stop")[0]);
    check(await until(() => ends(p, [wrong])), "a place on the map says its word");
    p.click('[data-act="zy-next"]');
    check(!p.q(".rd") && p.get("meta").gamesKnown.includes("road") && coins(p) === 2, "the round goes on");
    while (view(p).dataset.phase !== "done") { p.click('[data-act="zy-next"]'); await sleep(5); }
    check(JSON.stringify(p.get("rewards").score || {}).includes("zhuyin"), "its answers count for 答題正確率");
  },

  async hard() {
    const p = await begin({ petId: "cat", zhuyinLevelPick: 3, gamesKnown: ["tone", "monster", "monster-two", "road", "house"], played: { monster: { "#": 9 }, road: { "#": 5 } } });
    await toRoad(p);
    const had = coins(p);
    let aim = await word(p);
    check(signs(p).length === 3 && new Set(signs(p).map((one) => R.stopOf(one).sym)).size === 1 && !p.q(".rd-ask img") && !p.q(".rd-hand") && !p.spoken.includes(R.LINES.how), `困難: ${signs(p)}, all begin with ${R.stopOf(aim).sym}; no picture, no rule again`);
    p.away(1);
    check(await until(() => ends(p, R.askLines(aim))), "put away and taken out: asked again");
    p.click('[data-act="zy-again"]');
    check(await until(() => ends(p, R.askLines(aim))), "再聽一次");
    const wrong = signs(p).find((one) => one !== aim);
    go(p, wrong);
    check(await until(() => ends(p, R.wrongLines(wrong, true)), 9000) && p.q(".rd-label").textContent.includes("ˊ") === R.stopOf(wrong).spell.join("").includes("ˊ"), "a wrong road, its word with its zhuyin");
    check(await until(() => stage(p) === "pick", 9000) && signs(p).length === 2, "the two that are left");
    go(p, aim);
    await until(() => stage(p) === "there");
    p.away(1);
    aim = await word(p, aim);
    check(Boolean(aim), "put away in the middle of a walk: the next fork");
    p.click('[data-act="zy-next"]');
    check(!p.q(".rd") && coins(p) === had, "下一題 leaves it at any time, without the chest");
  },

  // Houses and rounds with a game take turns, and the two games too.
  async turns() {
    const p = await begin({ zhuyinLevelPick: 1, gamesKnown: ["tone", "monster", "road", "house"] });
    const seen = [];
    for (let round = 0; round < 6; round += 1) {
      const kinds = new Set();
      for (let i = 0; i < 60 && view(p) && view(p).dataset.phase !== "done"; i += 1) { kinds.add(view(p).dataset.step); p.click('[data-act="zy-next"]'); await sleep(2); }
      seen.push(["house", "monster", "road"].filter((one) => kinds.has(one)).join("+"));
      p.now += 5000;
      p.click('[data-act="zy-open"]');
      if (p.screen() === "swap") p.click('[data-act="swap-stay"]');
      await sleep(5);
    }
    const games = seen.filter((one) => one !== "house");
    check(games.length === 3 && games[0] !== games[1] && games[0] === games[2] && games.every((one) => ["monster", "road"].includes(one)), `by turns: ${seen.join(", ")}`);
  },
};

(async () => {
  await Promise.all(Object.keys(parts).filter((name) => !process.argv[2] || name === process.argv[2]).map(async (name) => {
    try { await parts[name](); } catch (err) { check(false, `${name}: ${err.stack.split("\n").slice(0, 3).join(" ")}`); }
  }));
  await sleep(20);
  process.exit(process.exitCode || 0);
})();
