// 每日集章 and 換一個玩 in a simulated phone: a round of every unit brings its stamp, the third stamp the
// gift, and a fourth round of one unit in a row the friend's offer of something else, or a sleeping explorer.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/day-stamps-walk.cjs
// SHOTS=<folder> also writes the screens as html, to look at.
const { phone, ready, check, until, sleep, START } = require("./phone.cjs");
const stamps = require("../js/day-stamps.js");
const { lines } = stamps;
const DAY = new Date(START + 8 * 3600000).toISOString().slice(0, 10);
const kid = (meta) => ({ kids: [["k1", "安安", meta || {}]] });
const NAMES = { math: "學數學", explore: "小小探險家", zhuyin: "認識注音", english: "學英文", taigi: "學台語", say: "說話練習" };
const HOME = { math: ".home-math", explore: ".home-ex", zhuyin: ".home-zy", english: ".home-en", taigi: ".home-tw" };
const NEXT = { math: "mt-next", explore: "ex-next", zhuyin: "zy-next", english: "en-next", taigi: "tw-next" };
const view = (unit) => `${unit}-play`;
const done = (p) => p.q('.zy[data-phase="done"]');

// Goes through the round that is on, to its last page.
async function finish(p, unit) {
  for (let i = 0; i < 90 && !done(p); i += 1) {
    if (unit === "explore") {
      while (p.q('[data-act="ex-place"]')) p.click('[data-act="ex-place"]');
      if (p.q('[data-act="ex-guess"]')) p.click('[data-act="ex-guess"]');
    }
    p.click(`[data-act="${NEXT[unit]}"]`);
    // 下一題 waits while something is still shown (寵物救援隊 with a wrong tool: its ending and then the right one).
    await sleep(p.q(".zy-skip.waits") ? 150 : 2);
  }
  check(Boolean(done(p)), `${unit}: a round to its end`);
}
const home = (p) => p.click('.top [data-act="home"]');
const slots = (p, where) => p.all(`${where} .ds-slot`).map((el) => el.classList.contains("on"));
const flags = (list, day = DAY) => ({ granted: Object.fromEntries(list.map((unit) => [`unit|${day}|${unit}`, true])) });
const withRewards = (rewards, meta) => ({ saved: {
  "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "安安", avatar: "🍊", color: "#F4A261" }] }),
  "bobo.meta.v1.k1": JSON.stringify(Object.assign({ helloSeen: true, petChosen: true, petId: "rabbit" }, meta)),
  "bobo.rewards.v1.k1": JSON.stringify(rewards),
} });

const parts = {
  // Every other unit once: which ones are wanted today does not matter for the mark.
  async units() {
    const p = await ready(phone(kid()));
    const wanted = p.all(".ds-pill .ds-slot").map((el) => [...el.classList].find((c) => c.startsWith("u-")).slice(2));
    check(wanted.length === 3 && wanted[0] === "say", `home shows today's three: ${wanted}`);
    p.shot("home-0");
    for (const unit of Object.keys(HOME)) {
      const from = p.spoken.length;
      p.click(HOME[unit]);
      await until(() => p.screen() === view(unit));
      await finish(p, unit);
      const mine = wanted.includes(unit);
      check(Boolean(p.q(".ds-row")) === mine, `${unit}: ${mine ? "its stamp comes down" : "no stamp, it is not one of the three"}`);
      if (mine) check(await until(() => p.spoken.slice(from).includes(lines.stamp)), `${unit}: and it is said`);
      p.shot(`done-${unit}`);
      home(p);
      check(p.get("rewards").granted[`unit|${DAY}|${unit}`], `${unit}: kept`);
    }
    check(slots(p, ".ds-pill").join() === "false,true,true", "home: two of three");
    p.shot("home-2");
    const from = p.spoken.length;
    p.click('[data-act="stamp-card"]');
    p.shot("card-2");
    check(p.all(".ds-sheet .ds-card").length === 3, "a tap shows them big");
    check(await until(() => p.spoken.slice(from).join("") === `${lines.want}說話練習，`), "and says which is still to come");
    p.click('[data-act="stamp-close"]');
    check(!p.q(".ds-sheet") && p.screen() === "home", "✕ closes it");
    const p2 = await ready(phone({ saved: p.keep(), at: p.now }));
    check(slots(p2, ".ds-pill").join() === "false,true,true", "a refresh keeps them");
    p2.click('[data-act="stamp-card"]');
    const at = p2.spoken.length;
    p2.click('.ds-card[data-unit="say"]');
    check(await until(() => p2.screen() === "item"), "a tap on 說話練習 there starts it");
    check(await until(() => p2.spoken[at] === "說話練習，"), "its name is said first");
    home(p2);
    if (p2.q('[data-act="rest-yes"]')) p2.click('[data-act="rest-yes"]');
    check(!p2.q(".ds-sheet"), "and the card is closed afterwards");
    const p3 = await ready(phone({ saved: p.keep(), at: p.now + 86400000 }));
    check(slots(p3, ".ds-pill").join() === "false,false,false", "tomorrow: three empty ones");
  },

  // 說話練習: the stamp comes with the second small task, and with it the gift.
  async say() {
    const three = stamps.wanted({}, DAY);
    const p = await ready(phone(withRewards(flags(three.slice(1)))));
    const plan = () => p.get("daily").tasks.filter((task) => task.done).length;
    p.click(".home-cta");
    await until(() => p.screen() === "item");
    const seen = [];
    for (let i = 0; i < 400 && plan() < 2; i += 1) {
      const before = plan();
      const s = p.screen();
      const act = ['[data-act="next"]', '[data-act="choose"]:not([disabled])', '[data-act="ls-next"]', '[data-act="ls-place"]:not([disabled])', '[data-act="jump-help"]', '[data-act="ls-continue"]', '[data-act="continue-reward"]'].find((sel) => p.q(sel));
      const game = p.q('[data-screen="game"]');
      if (game && game.dataset.game === "listen") p.all('[data-act="hear-pick"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (game && game.dataset.game === "match") {
        const shut = p.all('[data-act="flip"]:not([disabled])').map((el) => el.dataset.i);
        const pairs = shut.flatMap((a, x) => shut.slice(x + 1).map((b) => [a, b]));
        pairs[i % pairs.length].forEach((n) => { const el = p.q(`[data-act="flip"][data-i="${n}"]:not([disabled])`); if (el) p.tap(el); });
        await sleep(720);
      } else if (game && game.dataset.game === "mole") p.all('[data-act="mole-tap"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (act) { const list = p.all(act); p.tap(list[i % list.length]); }
      await sleep(game ? 40 : 6);
      if (plan() > before) seen.push([plan(), Boolean(p.q(".ds-row")), s]);
    }
    check(seen.length === 2 && !seen[0][1] && seen[1][1], `說話練習: the stamp with the second small task (${JSON.stringify(seen)})`);
    p.shot("say-reward");
    check(await until(() => p.spoken.includes(lines.full)), "the three are full: a gift");
    await sleep(1500);
    check(Boolean(p.q('[data-act="stamp-gift"]')), "and the gift stays there: 說話練習 does not go on by itself");
    const coins = p.get("rewards").coins || 0;
    p.click('[data-act="stamp-gift"]');
    check(p.get("rewards").granted[`daygift|${DAY}`], "what is inside is saved before it opens");
    check(await until(() => p.q(".ds-night") && p.screen() === "home"), "it opens at home");
    p.shot("gift-open");
    await until(() => p.spoken.some((line) => /你拿到|送你十個金幣/.test(line)));
    check(p.spoken.some((line) => /你拿到|送你十個金幣/.test(line)), "and is named");
    p.click('[data-act="stamp-gift-ok"]');
    if (p.screen() === "place") { p.shot("gift-place"); p.click('[data-act="home"]'); }
    check(!p.q(".ds-night") && p.q(".ds-pill") && !p.q('[data-act="stamp-gift"]'), "✓: the card again, no second gift");
    p.shot("home-3");
    const thing = p.get("rewards").furniture || [];
    if (thing.length) check(Object.values(p.get("rewards").placed).includes(thing[0]), "the thing stands in the room");
    check((p.get("rewards").coins || 0) >= coins, "no coin is lost");
    p.click('[data-act="stamp-card"]');
    check(await until(() => p.spoken.includes(lines.tomorrow)), "a tap says: tomorrow again");
    p.shot("card-3");
    const p2 = await ready(phone({ saved: p.keep(), at: p.now }));
    check(!p2.q('[data-act="stamp-gift"]'), "a refresh gives no second gift");
  },

  async gift() {
    // Not opened yet: it waits at home. A thing for the home, coins and clothes take turns by day.
    for (const [n, kind] of [[0, "thing"], [1, "coins"], [2, "wear"]]) {
      const at = START + n * 86400000;
      const day = new Date(at + 8 * 3600000).toISOString().slice(0, 10);
      const p = await ready(phone(Object.assign(withRewards(flags(stamps.wanted({}, day), day)), { at })));
      check(Boolean(p.q(".ds-home-gift")) && !p.q(".ds-pill"), `${day}: the gift waits at home`);
      p.shot(`home-gift-${kind}`);
      p.click('[data-act="stamp-gift"]');
      await until(() => p.q(".ds-night"));
      const got = p.get("rewards");
      check({ thing: () => got.furniture.length === 1, coins: () => got.coins === 10 && !!p.q(".ds-coins"), wear: () => got.ownedOutfits.length === 1 && !!p.q(".gift-pic .wear-thumb") }[kind](), `${day}: ${kind}`);
      p.shot(`gift-${kind}`);
      p.pass(40);
      check(Boolean(p.q(".ds-night")), "it stays until ✓");
      if (kind !== "wear") continue;
      check(await until(() => p.spoken.some((line) => /^你拿到.+了！$/.test(line))), "the clothes are named");
      p.click('[data-act="stamp-gift-ok"]');
      check(p.screen() === "home" && Boolean(p.q('.pet-stage .pet-art[data-pet="rabbit"] .pet-body svg')), "✓: the first friend stands on the home page with them on");
      p.shot("home-dressed");
      const p2 = await ready(phone({ saved: p.keep(), at }));
      p2.click('[data-act="collection"]');
      p2.click('[data-act="coll-tab"][data-id="dress"]');
      check(p2.get("rewards").ownedOutfits.length === 1 && Object.values(p2.get("rewards").wear)[0] === got.ownedOutfits[0], "kept after a refresh");
    }
  },

  async swap() {
    const p = await ready(phone(kid({ mathLevelPick: 1 })));
    p.click(HOME.math);
    for (let n = 1; n <= 3; n += 1) {
      await until(() => p.screen() === "math-play" && !done(p));
      await finish(p, "math");
      check(p.get("meta").roundRun.n === n, `${n} in a row`);
      if (n < 3) { p.click('[data-act="mt-open"]'); check(p.screen() === "math-play", "再玩一次 goes on at once"); }
    }
    const saved = p.keep();
    const from = p.spoken.length;
    p.click('[data-act="mt-open"]');
    check(p.screen() === "swap", "the fourth time the friend holds out something else");
    p.shot("swap");
    const two = p.all(".ds-card").map((el) => el.dataset.unit);
    check(two.length === 2 && two[0] === "say" && !two.includes("math"), `two not played today: ${two}`);
    check(p.q('[data-act="swap-stay"]') && p.q(".u-math.ds-stay"), "and the same one, to go on with");
    check(await until(() => p.spoken.slice(from).join("") === `${lines.swap}${two.map((unit) => `${NAMES[unit]}，`).join("")}`), "all said, without the name of the button before it");
    // The second tap of a double tap chooses nothing.
    p.q('[data-act="swap-stay"]').dispatchEvent(new p.w.MouseEvent("click", { bubbles: true }));
    check(p.screen() === "swap", "a double tap does not choose");
    p.click('[data-act="swap-stay"]');
    check(p.screen() === "math-play", "繼續玩: the same unit, nothing is locked");
    await finish(p, "math");
    p.click('[data-act="mt-open"]');
    check(p.screen() === "math-play", "and it is not asked again at the next round");

    // From the home page after a refresh, and the other choice.
    const p2 = await ready(phone({ saved, at: p.now }));
    p2.click(HOME.math);
    check(p2.screen() === "swap", "the count survives a refresh, and home does not go round it");
    const other = p2.all(".ds-card")[1].dataset.unit;
    const at = p2.spoken.length;
    p2.click(`.ds-card[data-unit="${other}"]`);
    check(p2.screen() === view(other), `a tap goes to ${other}`);
    check(await until(() => p2.spoken.slice(at).includes(`${NAMES[other]}，`)), "and says its name");
    home(p2);
    p2.click(HOME.math);
    check(p2.screen() === "math-play", "back to the first one: not asked again");

    // Another unit in the home page is never stopped.
    const p3 = await ready(phone({ saved, at: p.now }));
    p3.click(HOME.taigi);
    check(p3.screen() === "taigi-play", "another unit starts straight away");

    // A page left on the offer: home by its button, and a rest from there.
    const p4 = await ready(phone({ saved, at: p.now }));
    p4.click(HOME.math);
    home(p4);
    check(p4.screen() === "home", "回家 from the offer");
  },

  // 單元睡覺: after three rounds of 小小探險家 in a row, by every way in, until a round of another unit is over.
  async nap() {
    const p = await ready(phone(kid({ exploreLevelPick: 1 })));
    p.click(HOME.explore);
    for (let n = 1; n <= 3; n += 1) {
      await until(() => p.screen() === "explore-play" && !done(p));
      await finish(p, "explore");
      if (n < 3) { p.click('[data-act="ex-open"]'); check(p.screen() === "explore-play", `round ${n + 1} starts at once`); }
    }
    const coins = p.get("rewards").coins;
    const met = p.get("meta").exploreMet.length;
    check(p.q('[data-act="ex-open"]').textContent.includes("玩別的"), "the third round ends as always, and its button does not promise another one");
    const saved = p.keep();
    let from = p.spoken.length;
    p.click('[data-act="ex-open"]');
    check(p.screen() === "nap", "then the explorer sleeps");
    p.shot("nap");
    const three = p.all(".ds-card").map((el) => el.dataset.unit);
    check(three.length === 3 && three.includes("say") && !three.includes("explore"), `three others: ${three}`);
    check(!p.q('[data-act="swap-stay"]') && !p.q('[data-act="explore"]'), "and no way on with the same one");
    check(await until(() => p.spoken.slice(from).join("") === `${lines.nap}${three.map((unit) => `${NAMES[unit]}，`).join("")}`), "all said");
    home(p);
    p.click(HOME.explore);
    p.q(`.ds-card[data-unit="${three[1]}"]`).dispatchEvent(new p.w.MouseEvent("click", { bubbles: true }));
    check(p.screen() === "nap", "a double tap does not choose");
    from = p.spoken.length;
    p.click('[data-act="nap-again"]');
    check(p.screen() === "nap" && await until(() => p.spoken.slice(from).includes(lines.nap)), "a tap on the picture says it again");
    home(p);
    check(Boolean(p.q(".home-ex.asleep .ico-explore-nap")), "the button at home sleeps");
    p.shot("home-asleep");
    p.click(HOME.explore);
    check(p.screen() === "nap", "and leads to the same page");
    check(p.get("rewards").coins === coins && p.get("meta").exploreMet.length === met, "no coin and no question is lost");
    home(p);
    p.click('[data-act="stamp-card"]');
    if (p.q('.ds-sheet [data-unit="explore"]')) { p.click('.ds-sheet [data-unit="explore"]'); check(p.screen() === "nap", "nor does the stamp card go round it"); } else p.click('[data-act="stamp-close"]');

    // The app is closed and opened again.
    const p2 = await ready(phone({ saved, at: p.now }));
    check(Boolean(p2.q(".home-ex.asleep")), "a refresh does not wake it");
    p2.click(HOME.explore);
    const other = p2.all(".ds-card").map((el) => el.dataset.unit).find((unit) => unit !== "say");
    p2.click(`.ds-card[data-unit="${other}"]`);
    check(p2.screen() === view(other), `a tap there starts ${other}`);
    home(p2);
    check(Boolean(p2.q(".home-ex.asleep")), "a round that is left does not wake it");
    p2.click(HOME[other]);
    from = p2.spoken.length;
    await finish(p2, other);
    check(Boolean(p2.q("button.nap-up")), "its round done: the explorer is awake");
    p2.shot("nap-awake");
    check(await until(() => p2.spoken.slice(from).includes(lines.awake)), "and it is said");
    const p3 = await ready(phone({ saved: p2.keep(), at: p2.now }));
    check(!p3.q(".home-ex.asleep"), "awake at home, after a refresh too");
    home(p2);
    check(Boolean(p2.q(".home-ex.woke")), "at home its button jumps once");
    p2.click(HOME.explore);
    check(p2.screen() === "explore-play", "and it goes exploring again");
    home(p2);
    check(!p2.q(".home-ex.woke"), "once only");
    p3.click(HOME[other]);
    check(p3.screen() === view(other), "the other unit is never stopped by it");

    // From the page of the round, the awake explorer is a button.
    const p4 = await ready(phone({ saved, at: p.now }));
    p4.click(HOME.taigi);
    await finish(p4, "taigi");
    p4.click("button.nap-up");
    check(p4.screen() === "explore-play", "a tap on the awake explorer goes exploring");

    // A new day.
    const p5 = await ready(phone({ saved, at: p.now + 86400000 }));
    check(!p5.q(".home-ex.asleep"), "awake the next day");
    p5.click(HOME.explore);
    check(p5.screen() === "explore-play", "and it goes");
  },

  // Any unit that a parent has picked sleeps the same way.
  async napEach() {
    for (const unit of stamps.UNITS) {
      const run = { [`${unit}Nap`]: true, roundRun: { day: DAY, unit, n: 3 } };
      const button = { ...HOME, say: ".home-cta" }[unit];
      const p = await ready(phone(withRewards(flags([unit]), run)));
      check(p.all(".home-learn .asleep").length === 1 && Boolean(p.q(`${button}.asleep .ico-${unit}-nap`)), `${unit}: its button sleeps, and only that`);
      let from = p.spoken.length;
      p.click(button);
      check(p.screen() === "nap", `${unit}: its page`);
      const three = p.all(".ds-card").map((el) => el.dataset.unit);
      check(three.length === 3 && !three.includes(unit), `${unit}: three others (${three})`);
      const said = (unit === "explore" ? [lines.nap] : [`${NAMES[unit]}，`, lines.napAny]).concat(three.map((id) => `${NAMES[id]}，`)).join("");
      check(await until(() => p.spoken.slice(from).join("") === said), `${unit}: said (${p.spoken.slice(from).join("")})`);
      const other = three.find((id) => id !== "say");
      p.click(`.ds-card[data-unit="${other}"]`);
      check(p.screen() === view(other), `${unit}: ${other} starts`);
      from = p.spoken.length;
      await finish(p, other);
      check(Boolean(p.q("button.nap-up")), `${unit}: awake`);
      check(await until(() => p.spoken.slice(from).includes(unit === "explore" ? lines.awake : lines.awakeAny)), `${unit}: and it is said`);
      p.click("button.nap-up");
      check(unit === "say" ? await until(() => p.screen() === "item") : p.screen() === view(unit), `${unit}: a tap on it starts it`);
      // Not picked: as before.
      const p2 = await ready(phone(withRewards(flags([unit]), Object.assign({}, run, { [`${unit}Nap`]: false }))));
      p2.click(button);
      check(p2.screen() === "swap", `${unit}: switched off, 換一個玩`);
    }
  },

  // The third round itself, of another unit than 小小探險家.
  async napThird() {
    const p = await ready(phone(withRewards(flags(stamps.UNITS), { taigiNap: true, roundRun: { day: DAY, unit: "taigi", n: 2 } })));
    p.click(HOME.taigi);
    await finish(p, "taigi");
    check(p.q('[data-act="tw-open"]').textContent.includes("玩別的"), "its button does not promise another round");
    p.click('[data-act="tw-open"]');
    check(p.screen() === "nap" && p.all(".ds-card").length === 3, "it sleeps, and all having been played today there are still three");
  },

  // Two small tasks of 說話練習, which has no short round.
  async napSay() {
    const p = await ready(phone(withRewards(flags(["explore"]), { roundRun: { day: DAY, unit: "explore", n: 3 } })));
    const tasks = () => p.get("daily").tasks.filter((task) => task.done).length;
    p.click(HOME.explore);
    p.click('.ds-card[data-unit="say"]');
    check(await until(() => p.screen() === "item"), "說話練習 from the page of the sleeping explorer");
    const seen = [];
    for (let i = 0; i < 400 && tasks() < 2; i += 1) {
      const before = tasks();
      const act = ['[data-act="next"]', '[data-act="choose"]:not([disabled])', '[data-act="ls-next"]', '[data-act="ls-place"]:not([disabled])', '[data-act="jump-help"]', '[data-act="ls-continue"]', '[data-act="continue-reward"]'].find((sel) => p.q(sel));
      const game = p.q('[data-screen="game"]');
      if (game && game.dataset.game === "listen") p.all('[data-act="hear-pick"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (game && game.dataset.game === "match") {
        const shut = p.all('[data-act="flip"]:not([disabled])').map((el) => el.dataset.i);
        const pairs = shut.flatMap((a, x) => shut.slice(x + 1).map((b) => [a, b]));
        pairs[i % pairs.length].forEach((n) => { const el = p.q(`[data-act="flip"][data-i="${n}"]:not([disabled])`); if (el) p.tap(el); });
        await sleep(720);
      } else if (game && game.dataset.game === "mole") p.all('[data-act="mole-tap"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (act) { const list = p.all(act); p.tap(list[i % list.length]); }
      await sleep(game ? 40 : 6);
      if (tasks() > before) seen.push(Boolean(p.q("span.nap-up")));
    }
    check(seen.join() === "false,true", `awake with the second small task (${seen})`);
    check(await until(() => p.spoken.includes(lines.awake)), "and it is said");
    p.shot("nap-say");
  },

  // The switch in 家長角落, and the rest of the eyes, which comes first.
  async napParent() {
    const run = { roundRun: { day: DAY, unit: "explore", n: 3 } };
    const p = await ready(phone(withRewards({}, run)));
    p.gate(true, ".gear");
    if (!p.q(".time-card")) p.click('[data-act="parent-tab"][data-id="settings"]');
    const row = () => p.q('[data-fold="nap"] .fold-head span').textContent;
    const pick = (unit) => p.q(`[data-act="nap-pick"][data-id="${unit}"]`);
    check(row() === "小小探險家", "the row names the one that is picked");
    p.click('[data-act="fold"][data-id="nap"]');
    check(p.all('[data-act="nap-pick"].on').map((el) => el.dataset.id).join() === "explore" && p.all('[data-act="nap-pick"]').length === 6 && !("exploreNap" in p.get("meta")), "six units, 小小探險家 on, and not written down by itself");
    p.shot("nap-settings");
    p.tap(pick("math"));
    check(pick("math").classList.contains("on") && p.get("meta").mathNap === true && row() === "2 個單元", "another one is picked");
    p.tap(pick("math"));
    p.tap(pick("explore"));
    check(p.get("meta").exploreNap === false && !p.q('[data-act="nap-pick"].on') && row() === "已關閉", "a tap switches it off");
    home(p);
    check(!p.q(".home-ex.asleep"), "the explorer is awake at once");
    p.click(HOME.explore);
    check(p.screen() === "swap" && Boolean(p.q('[data-act="swap-stay"]')), "and 換一個玩 is offered as in the other units");
    p.click('[data-act="swap-stay"]');
    check(p.screen() === "explore-play", "which lets the child go on");

    const p2 = await ready(phone(withRewards({}, run)));
    p2.pass(1800);
    if (p2.screen() !== "rest") { p2.click(HOME.explore); await until(() => p2.screen() === "rest" || p2.q(".brk-soon")); }
    if (p2.q(".brk-soon")) { await until(() => !p2.q(".brk-soon")); p2.pass(140); }
    check(p2.screen() === "rest", `a rest that is due comes first (${p2.screen()})`);
    p2.pass(604);
    p2.click('[data-act="brk-go"]');
    check(["nap", "home"].includes(p2.screen()), `and after it the explorer still sleeps (${p2.screen()})`);
    if (p2.screen() === "home") { check(Boolean(p2.q(".home-ex.asleep")), "on its button"); p2.click(HOME.explore); check(p2.screen() === "nap", "and behind it"); }
  },

  // Everything was played today: nothing to offer.
  async all() {
    const p = await ready(phone(withRewards(flags(stamps.UNITS), { roundRun: { day: DAY, unit: "math", n: 5 } })));
    p.click(HOME.math);
    check(p.screen() === "math-play", "all six played today: no offer");
    const p2 = await ready(phone(withRewards(flags(stamps.UNITS.slice(0, 5)), { roundRun: { day: DAY, unit: "math", n: 5 } })));
    p2.click(HOME.math);
    check(p2.all(".ds-card").length === 1, "one left: one picture");
    p2.shot("swap-1");
  },

  // A rest that is due, or the word before it, comes alone; the offer waits for a later round.
  async rest() {
    const meta = { roundRun: { day: DAY, unit: "math", n: 3 } };
    for (const [sec, what] of [[1700, "notice"], [1800, "rest"]]) {
      const p = await ready(phone(withRewards({}, meta)));
      p.click(HOME.taigi);
      p.pass(sec === 1800 ? 1700 : sec);
      if (what === "rest") { p.click('[data-act="tw-next"]'); await until(() => p.q(".brk-soon")); await until(() => !p.q(".brk-soon")); p.pass(120); }
      home(p);
      p.click(HOME.math);
      check(p.screen() !== "swap", `${what} due: no offer (${p.screen()})`);
      if (what === "notice") {
        check(await until(() => p.q(".brk-soon")), "the word before the rest, alone");
        await until(() => !p.q(".brk-soon"));
        check(p.screen() === "math-play", "then the question");
      } else {
        check(await until(() => p.screen() === "rest"), "the rest, alone");
        p.pass(604);
        p.click('[data-act="brk-go"]');
        check(p.screen() === "math-play", "after it the question, without another page");
      }
      check(p.get("meta").roundRun.n === 3, "and the offer is still to come");
    }
    // The rest falls due while the offer is on the screen and nobody taps.
    const p = await ready(phone(withRewards({}, meta)));
    p.pass(1600);
    p.click(HOME.math);
    check(p.screen() === "swap", "the offer");
    p.pass(100);
    await until(() => p.q(".brk-soon"));
    await until(() => !p.q(".brk-soon"));
    p.pass(140);
    check(p.screen() === "rest", "left alone, the rest comes from there");
    p.pass(604);
    p.click('[data-act="brk-go"]');
    check(p.screen() === "home", "and leads home");
    // A parent looks at the cards: 開始 there is not stopped.
    const p5 = await ready(phone(withRewards({}, meta)));
    p5.gate(true, ".gear");
    p5.click('[data-act="parent-tab"][data-id="report"]');
    p5.click('[data-act="fold"][data-id="cards"]');
    p5.click('[data-act="unit-cards"][data-id="math"]');
    if (p5.q('[data-act="mt-open"]')) { p5.click('[data-act="mt-open"]'); check(p5.screen() === "math-play", "開始 on the parents' cards"); }
  },
};

(async () => {
  const only = process.argv[2];
  for (const name of Object.keys(parts)) if (!only || only === name) await parts[name]();
  process.exit();
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
