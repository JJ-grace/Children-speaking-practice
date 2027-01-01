// 每一科的正確率 (TY, 2026-12-26: 「表現我想知道的是 答題正確率」) in a simulated phone: questions of every subject are
// answered, and 家長角落 → 孩子的表現 says how many were right at the first answer, for the right child.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/score-walk.cjs
// SHOTS=<folder> also writes the screens as html, to look at.
const { phone, ready, check, until, sleep, START } = require("./phone.cjs");
const answerGate = require("./parent-gate.cjs");
const score = require("../js/score.js");
const explore = require("../js/explore.js");
const DAY_MS = 86400000;
const day = (p) => new Date(p.now + 8 * 3600000).toISOString().slice(0, 10);
const box = (p, id) => p.get("rewards", id).score || {};
const report = (p, id) => score.report(box(p, id), {}, day(p));
const row = (p, subject, id) => report(p, id).now.subjects[subject];
const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
const parent = async (p) => { p.click(".gear"); answerGate(p.doc); await until(() => p.screen() === "parent"); if (p.q('[data-parent-tab="settings"]')) p.click('[data-act="parent-tab"][data-id="report"]'); };
const line = (p, subject) => text(p.q(`[data-fold="score-${subject}"] .fold-head`));
const coins = (p, id) => p.get("rewards", id).coins || 0;

// One question of 小小探險家, answered right or not.
async function guess(p, own) {
  const view = () => p.q('[data-screen="explore-play"]');
  await until(() => view() && p.q('[data-act="ex-guess"], [data-act="ex-place"]'));
  const { id } = view().dataset;
  const one = explore.byId(id);
  const before = coins(p, p.kid);
  if (one.order) (own ? one.order : one.order.slice().reverse()).filter((name) => p.q(`[data-act="ex-place"][data-value="${name}"]`)).forEach((name) => p.click(`[data-act="ex-place"][data-value="${name}"]`));
  else p.tap(p.all('[data-act="ex-guess"]').find((el) => (el.dataset.value === one.right) === own));
  await until(() => view().dataset.phase === "reveal");
  const right = coins(p, p.kid) > before; // 換過位置的題目 can have another answer: the coin tells
  p.now += 2000;
  await until(() => !p.q(".zy-skip.waits"));
  p.click('[data-act="ex-next"]');
  p.now += 2000;
  return right;
}

const parts = {
  async explore() {
    const p = await ready(phone({ kids: [["k1", "安安", { exploreLevelPick: 2 }], ["k2", "樂樂", {}]] }));
    const start = async (id) => { p.kid = id; p.click(`[data-act="use-profile"][data-id="${id}"]`); p.click(".home-ex"); await until(() => p.screen() === "explore-play"); };
    await start("k1");
    const got = [];
    for (const own of [true, false, true]) got.push(await guess(p, own));
    const now = row(p, "explore", "k1");
    check(now.n === 3 && now.r === got.filter(Boolean).length && now.levels[2].n === 3, `three questions at 中等: ${now.n}, right ${now.r}`);
    check(report(p, "k1").missed.explore.length === got.filter((one) => !one).length && now.fresh.length === now.r, "the missed one and the new ones by name");
    // The child is changed in the middle of a round.
    p.click('.top [data-act="home"]');
    p.click('[data-act="who"]');
    await start("k2");
    await guess(p, true);
    check(row(p, "explore", "k1").n === 3 && row(p, "explore", "k2").n === 1 && row(p, "explore", "k2").levels[1].n === 1, "another child: only that child's numbers grow, at that child's level");
    p.click('.top [data-act="home"]');
    await parent(p);
    check(/樂樂本週/.test(text(p.q(".score-top"))) && /[01] \/ 1 ?題數不足/.test(line(p, "explore")), `孩子的表現 is about the child who plays: ${line(p, "explore")}`);
    check(/未作答 ?未作答/.test(line(p, "math")) && !/%/.test(text(p.q("[data-scores]"))), "no percentage from one question");
  },

  // What the phone hears: a miss counts, a silence does not, and the second try changes nothing.
  async say() {
    for (const hears of ["", "嗚嗚嗚"]) await parts.sayOnce(hears);
  },
  async sayOnce(hears) {
    if (hears === undefined) return;
    const p = await ready(phone({ kids: [["k1", "安安", {}]] }));
    let turns = 0;
    p.w.BOBO.speech.recognitionSupported = () => true;
    p.w.BOBO.speech.listen = () => new Promise((resolve) => { turns += 1; setTimeout(() => resolve(hears ? { ok: true, transcript: hears, alternatives: [] } : { ok: false, reason: "no-speech" }), 5); });
    p.click(".home-cta");
    await until(() => p.screen() === "item");
    if (!hears) {
      await until(() => turns >= 1);
      await sleep(200);
      check(turns >= 1 && row(p, "say").n === 0 && !box(p)[`${day(p)}|spoke`], "a silence: no question counted, nothing said");
      return;
    }
    await until(() => row(p, "say").n === 1, 15000);
    check(row(p, "say").n === 1 && row(p, "say").r === 0, `a wrong word: one question, not right (${JSON.stringify(row(p, "say").levels)})`);
    const said = box(p)[`${day(p)}|spoke`];
    await until(() => box(p)[`${day(p)}|spoke`] > said, 15000);
    check(box(p)[`${day(p)}|spoke`] === said + 1 && row(p, "say").n === 1, `the next try counts as 開口, not as another question (${box(p)[`${day(p)}|spoke`]})`);
  },

  // A step of every unit that is answered by a tap.
  async taps() {
    for (const [unit, sel, meta] of [["math", ".home-math", { mathLevelPick: 2, mathMet: ["1", "2", "3", "4", "5"] }], ["zhuyin", ".home-zy", { zhuyinLevelPick: 3 }], ["english", ".home-en", { englishLevelPick: 2, englishStack: { last: "stack" } }], ["taigi", ".home-tw", { taigiLevelPick: 3 }]]) {
      const p = await ready(phone({ kids: [["k1", "安安", meta]] }));
      p.click(sel);
      await until(() => p.screen() === `${unit}-play`);
      const level = Object.values(meta)[0];
      const PICK = '[data-act="mt-pick"], [data-act="zy-card"], [data-act="hs-card"], [data-act="en-card"], [data-act="tw-card"]';
      const SKIP = '[data-act="mt-next"], [data-act="zy-next"], [data-act="en-next"], [data-act="tw-next"]';
      for (let i = 0; i < 60 && row(p, unit).n < 2; i += 1) {
        const card = p.all(PICK).filter((el) => !el.disabled)[i % 2];
        const next = p.q(SKIP);
        if (card) p.tap(card); else if (next) p.tap(next);
        await sleep(30);
        p.now += 1500;
      }
      const now = row(p, unit);
      // The next one can be a card to say aloud, which no tap answers.
      check(now.n >= (unit === "math" ? 2 : 1) && now.r <= now.n && now.levels[level].n === now.n, `${unit}: ${now.n} answered at level ${level}, ${now.r} right`);
    }
  },

  // The first week, the week after, and two months later (TY, 2026-12-28: 「我想知道這週和累積」).
  async weeks() {
    const at = START; // a Saturday
    const full = {};
    const put = (key, n) => { full[`2026-12-26|${key}`] = n; };
    put("math|1|n", 20); put("math|1|r", 16); put("say|1|n", 6); put("say|1|r", 4); put("spoke", 9); put("math|x|fold", 3); put("taigi|1|n", 12); put("taigi|1|r", 9);
    const saved = (rewards, meta) => ({
      "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "安安", avatar: "🍊", color: "#F4A261" }] }),
      "bobo.meta.v1.k1": JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "dog", parentTab: "report", gamesKnown: [] }, meta)),
      "bobo.rewards.v1.k1": JSON.stringify(Object.assign({ score: full, playTime: { "2026-12-26": 600 } }, rewards)),
    });
    let p = await ready(phone({ saved: saved(), at }));
    await parent(p);
    check(p.all("[data-scores] .score-name b").map((el) => el.textContent).join() === "說話練習,學數學,小小探險家,認識注音,學英文,學台語", "in the order of the home buttons");
    check(/80% ?16 \/ 20 ?80% ?16 \/ 20/.test(line(p, "math")) && /4 \/ 6 ?題數不足/.test(line(p, "say")) && /75%/.test(line(p, "taigi")), `${line(p, "math")} / ${line(p, "say")} / ${line(p, "taigi")}`);
    check(/9 次開口 ?累積 9 次/.test(text(p.q(".score-top"))) && !/上週/.test(text(p.q(".score-top"))), "the first week compares nothing");
    check(/以第一次作答計算，12\/26 起/.test(text(p.q("#app"))), "it says since when it counts");
    p.click('[data-act="fold"][data-id="score-math"]');
    const open = text(p.q('[data-fold="score-math"] .fold-body'));
    check(/簡單 ?80% ?16 \/ 20 ?80% ?16 \/ 20 ?中等 ?未作答 ?未作答/.test(open), open);
    p.shot("score-first");
    // The next week, and math has gone up to 中等.
    p = await ready(phone({ saved: saved({}, { mathAuto: 2 }), at: at + 4 * DAY_MS }));
    await parent(p);
    check(/升中等 ?未作答 ?80% ?16 \/ 20/.test(line(p, "math")) && /未作答 ?4 \/ 6/.test(line(p, "say")), `the week after: ${line(p, "math")}`);
    check(/0 次開口 ?累積 9 次/.test(text(p.q(".score-top"))) && /上週 1 天，10 分鐘/.test(text(p.q(".score-top"))), text(p.q(".score-top")));
    p = await ready(phone({ saved: saved(), at: at + 60 * DAY_MS }));
    await parent(p);
    check(/未作答 ?80% ?16 \/ 20/.test(line(p, "math")) && /累積 9 次/.test(text(p.q(".score-top"))) && /12\/26 起/.test(text(p.q("#app"))), `two months later: ${line(p, "math")}`);
  },

  // 沒答對的題目 (TY, 2026-12-28: 「沒答對的題目只有說話練習」): every subject, and 看 opens the card and comes back.
  async missed() {
    const p = await ready(phone({ kids: [["k1", "安安", { parentTab: "report" }]] }));
    const DAY = day(p);
    const data = p.w.BOBO.data;
    const keys = { math: ["fold", "view", "gap", "odd", "3", "cup"], explore: ["puffer"], zhuyin: ["ㄅ", "狗"], english: ["apple"], taigi: ["弓蕉"] };
    let full = {};
    Object.keys(keys).forEach((unit) => keys[unit].forEach((id) => { full = score.answered(full, DAY, unit, 1, false, id); }));
    full = score.answered(full, score.plus(DAY, -7), "math", 1, false, "sizes");
    const word = data.words.find((one) => one.text === "獅子");
    const said = { id: "h1", at: START, date: DAY, area: "articulation", itemId: word.id, target: word.text, recognized: "書子", level: "got-it", attempts: 2 };
    const q = await ready(phone({ saved: {
      "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "安安", avatar: "🍊", color: "#F4A261" }] }),
      "bobo.meta.v1.k1": JSON.stringify({ helloSeen: true, petChosen: true, petId: "dog", parentTab: "report", gamesKnown: [] }),
      "bobo.history.v1.k1": JSON.stringify([said, Object.assign({}, said, { id: "h2", date: score.plus(DAY, -7) })]),
      "bobo.rewards.v1.k1": JSON.stringify({ score: full }) } }));
    await parent(q);
    q.click('[data-act="fold"][data-id="missed"]');
    const list = () => q.q('[data-fold="missed"]');
    check(/答錯的題目 ?12 題/.test(text(list().querySelector(".fold-head"))), `the heading: ${text(list().querySelector(".fold-head"))}`);
    check(q.all(".miss-of").map(text).join() === "說話練習1 題,學數學6 種題型,小小探險家1 題,認識注音2 題,學英文1 題,學台語1 題", q.all(".miss-of").map(text).join());
    check(/獅子 ?聽到「書子」/.test(text(list())) && /會變成怎麼樣？ ?答案：/.test(text(list())) && /聽台語，找香蕉/.test(text(list())), text(list()));
    check(q.all(".score-miss").length === 11, "five of a subject at first");
    q.click('[data-act="fold"][data-id="miss-math"]');
    check(q.all(".score-miss").length === 12, "and all after a tap");
    for (const unit of ["math", "explore", "english", "taigi"]) {
      q.click(`[data-act="miss-look"][data-unit="${unit}"]`);
      const close = q.q(`[data-act="${{ math: "mt", explore: "ex", english: "en", taigi: "tw" }[unit]}-look-close"]`);
      check(Boolean(close) && q.screen() !== "parent", `看: the card of ${unit}`);
      q.tap(close);
      check(q.screen() === "parent" && Boolean(q.q(".miss-of")), "closed, it is the list again");
    }
    // Left through home with the card open, the next card closed there does not open 家長角落 for a child.
    q.click('[data-act="miss-look"][data-unit="math"]');
    q.click('.top [data-act="home"]');
    await until(() => q.screen() === "home");
    q.click(".home-math");
    await until(() => q.screen() === "math-play");
    check(q.screen() !== "parent" && !q.q(".miss-of"), "left through home, the way back is forgotten");
  },
};

(async () => {
  const pick = process.argv.slice(2);
  for (const name of Object.keys(parts)) if (!pick.length || pick.includes(name)) await parts[name]();
  process.exit(process.exitCode || 0);
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
