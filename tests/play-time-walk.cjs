// 眼睛休息 and 每天玩多久 in a simulated phone (jsdom) with a clock that is moved on by hand: a rest that
// falls due in every unit, a refresh in the middle, time in the background, midnight, a changed clock,
// two children, and what a parent can do.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/play-time-walk.cjs
// SHOTS=<folder> also writes the screens as html, to look at.
const { phone, ready, check, until, sleep, START } = require("./phone.cjs");
const answerGate = require("./parent-gate.cjs");
const { lines } = require("../js/play-time.js");

// Every unit: the rest falls due while a question is on, which stays; the next one waits for the rest.
async function unit(name, meta, open, next, view) {
  const p = await ready(phone({ kids: [["k1", "安安", meta]] }));
  p.click(open);
  await until(() => p.screen() === view);
  p.pass(1720);
  check(p.screen() === view && !p.q(".brk-soon"), `${name}: with a minute left the question stays, without a word`);
  await next(p);
  check(await until(() => p.q(".brk-soon")) && p.spoken.includes(lines.soonRest), `${name}: before the next question the pet says it is near`);
  if (name === "學數學") p.shot("soon");
  check(await until(() => !p.q(".brk-soon")) && p.screen() === view, `${name}: then the question comes`);
  p.pass(100);
  check(p.screen() === view, `${name}: due in the middle of a question, nothing happens yet`);
  const coins = p.get("rewards").coins || 0;
  await next(p);
  check(await until(() => p.screen() === "rest" && p.spoken.includes(lines.rest)), `${name}: the pet sleeps, and says to look far away`);
  check((p.get("rewards").coins || 0) >= coins, `${name}: no coin is lost`);
  p.pass(590);
  check(p.screen() === "rest", `${name}: still resting after nearly 10 minutes`);
  p.pass(14);
  check(p.screen() === "wake" && await until(() => p.spoken.includes(lines.wake)), `${name}: the pet wakes up and waits for the child`);
  const from = p.spoken.length;
  p.click('[data-act="brk-go"]');
  check(await until(() => p.screen() === view && p.spoken.length > from), `${name}: ▶ goes on with the next question`);
}
const press = (act) => async (p) => { p.click(`[data-act="${act}"]`); };

const parts = {
  // 60 minutes a day unless a parent chose something else (TY, 2026-12-29: 「每天最多玩多久 預設60分鐘」), also for
  // a phone that got this version when more than that was played today.
  async sixty() {
    const day = new Date(START + 8 * 3600000).toISOString().slice(0, 10);
    const open = async (meta, sec) => {
      const kept = phone({ kids: [["k1", "安安", meta]] }).keep();
      return ready(phone({ saved: Object.assign(kept, { "bobo.rewards.v1.k1": JSON.stringify({ coins: 5, playTime: { [day]: sec } }) }) }));
    };
    let p = await open({ dayLimit: 0 }, 4200);
    p.pass(60);
    check(p.screen() === "home" && !p.q(".brk-soon"), "不限制 that a parent chose stays: 70 minutes, and play goes on");
    p = await open({}, 3000);
    p.click(".home-math");
    p.pass(60);
    check(p.screen() === "math-play", "50 minutes, nobody chose: play goes on");
    p.pass(440);
    p.click('[data-act="mt-next"]');
    check(await until(() => p.spoken.includes(lines.soonBye)), "near the hour: the day's notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(140);
    p.click('[data-act="mt-next"]');
    check(await until(() => p.screen() === "bye" && p.spoken.includes(lines.bye)), "at an hour: goodbye");
    p = await open({}, 4200);
    const end = async (q) => { q.pass(4); if (q.q(".brk-soon")) await until(() => !q.q(".brk-soon")); q.pass(4); };
    await end(p);
    check(await until(() => p.screen() === "bye") && p.q('[data-act="brk-gate"]') && p.q('[data-act="brk-home"]'), `more than an hour before this version came: the usual goodbye page (${p.screen()})`);
    p.shot("sixty-bye");
    p.gate();
    check(/今日已使用 70 分鐘，上限 60 分鐘/.test(p.doc.body.textContent) && p.q('.time-card .chip.on[data-act="day-limit"]').dataset.id === "60", "家長角落 says 70 of 60 minutes");
    p.click('[data-act="play-on"]');
    p.pass(60);
    check(p.screen() === "home" && p.get("meta").dayExtra.min >= 10, `延長 10 分鐘 lets the child play (${JSON.stringify(p.get("meta").dayExtra)}, ${p.screen()})`);
    p = await open({}, 4200);
    await end(p);
    p.gate();
    p.click('[data-act="day-limit"][data-id="0"]');
    p.click('[data-act="home"]');
    p.pass(60);
    check(p.screen() === "home" && p.get("meta").dayLimit === 0, "and so does 不限制");
  },

  async units() {
    await unit("認識注音", { zhuyinLevelPick: 1 }, ".home-zy", press("zy-next"), "zhuyin-play");
    await unit("學英文", {}, ".home-en", press("en-next"), "english-play");
    await unit("學台語", {}, ".home-tw", press("tw-next"), "taigi-play");
    await unit("學數學", {}, ".home-math", press("mt-next"), "math-play");
    await unit("小小探險家", { exploreLevelPick: 1 }, ".home-ex", async (p) => {
      while (p.q('[data-act="ex-place"]')) p.click('[data-act="ex-place"]');
      if (p.q('[data-act="ex-guess"]')) p.click('[data-act="ex-guess"]');
      await until(() => !p.q(".zy-skip.waits"));
      p.click('[data-act="ex-next"]');
    }, "explore-play");
  },

  // 說話練習: words, then a story and a small game, which are never stopped halfway.
  async daily() {
    const p = await ready(phone({ kids: [["k1", "安安", { dayLimit: 0 }]] }));
    p.click(".home-cta");
    await until(() => p.screen() === "item");
    p.pass(1690);
    p.click('[data-act="next"]');
    check(await until(() => p.q(".brk-soon")), "說話練習: the notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(120);
    p.click('[data-act="next"]');
    // The next word, or the reward of the finished small task first and then the rest.
    check(await until(() => p.screen() === "rest"), "說話練習: the rest");
    p.pass(604);
    p.click('[data-act="brk-go"]');
    const met = new Set();
    let rests = 0;
    for (let i = 0; i < 400 && p.screen() !== "say-done"; i += 1) {
      const s = p.screen();
      const inside = s === "game" || s === "listen-story" ? s : "";
      if (inside && !met.has(inside)) {
        met.add(inside);
        // Longer than a rest away from the last one, so it falls due in here.
        p.pass(1900);
        check(p.screen() === s && !p.q(".brk-soon"), `${inside}: due inside it, it is played to the end`);
        p.want = true;
      }
      if (s === "rest") { rests += 1; p.want = false; p.pass(604); p.click('[data-act="brk-go"]'); await sleep(5); continue; }
      const act = ['[data-act="next"]', '[data-act="choose"]:not([disabled])', '[data-act="ls-next"]', '[data-act="ls-place"]:not([disabled])', '[data-act="jump-help"]', '[data-act="continue-reward"]'].find((sel) => p.q(sel));
      const game = p.q('[data-screen="game"]');
      if (game && game.dataset.game === "listen") p.all('[data-act="hear-pick"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (game && game.dataset.game === "match") {
        // Every pair of the closed cards in turn, until all are found.
        const shut = p.all('[data-act="flip"]:not([disabled])').map((el) => el.dataset.i);
        const pairs = shut.flatMap((a, x) => shut.slice(x + 1).map((b) => [a, b]));
        pairs[i % pairs.length].forEach((n) => { const el = p.q(`[data-act="flip"][data-i="${n}"]:not([disabled])`); if (el) p.tap(el); });
        await sleep(720);
      }
      else if (game && game.dataset.game === "mole") p.all('[data-act="mole-tap"]').forEach((el) => p.doc.contains(el) && p.tap(el));
      else if (game && game.dataset.game === "silly") {
        // Its plays take their time: the waits are made shorter here. No microphone: 開演.
        if (!p.quick) { p.quick = p.w.setTimeout.bind(p.w); p.w.setTimeout = (fn, ms) => p.quick(fn, ms > 50 ? ms / 25 : ms); }
        const go = p.q('[data-act="silly-spin"], [data-act="silly-go"], [data-act="silly-next"]');
        if (go) p.tap(go);
      }
      else if (act) { const list = p.all(act); p.tap(list[i % list.length]); }
      await sleep(game ? 60 : 12);
    }
    if (p.screen() !== "say-done") console.log(`stopped at ${p.screen()} ${p.q("[data-game]") ? p.q("[data-game]").dataset.game : ""}: ${p.doc.getElementById("app").textContent.replace(/\s+/g, " ").slice(0, 160)}`);
    check(met.size === 2, `說話練習: met ${[...met].join(" and ")}`);
    check(rests >= 1, `說話練習: after them the rest came (${rests})`);
    },

  async rest() {
    let p = await ready(phone({ kids: [["k1", "安安", { dayLimit: 0 }]] })); // only the rests
    p.pass(1500);
    check(p.played() > 1485 && p.played() <= 1500, `counted ${p.played()} s of 1500 on the home page`);
    p.gate(true, ".gear");
    p.pass(200);
    check(p.played() > 1485 && p.played() <= 1500 && p.screen() === "parent", "家長角落 does not count");
    p.click('[data-act="home"]');
    p.away(5);
    p.pass(20);
    check(p.played() > 1500 && p.played() <= 1522, "the background does not count");
    p.pass(180);
    check(await until(() => p.q(".brk-soon")) && p.screen() === "home", "on the home page: the notice first");
    await until(() => !p.q(".brk-soon"));
    p.pass(140);
    check(p.screen() === "rest", "then the rest, also without a question");
    p.shot("rest-10");
    p.pass(240);
    p.shot("rest-6");
    check(/還要休息 6 分鐘/.test(p.q("[data-brk-clock]").getAttribute("aria-label")), "the picture shows what is left");
    check(!p.q(".top") && !p.q('[data-act="home"]') && !p.q('[data-act="shop"]') && !p.q('.brk [data-act="parent"]'), "nothing leads back to play but the house (see home)");
    // A child tries: the friend, the gear, any numbers.
    p.click('[data-act="brk-again"]');
    check(await until(() => p.spoken.includes(lines.asleep)), "a tap on the picture: I am still asleep");
    p.gate(false);
    check(p.screen() === "rest" && !p.q(".gate-sheet"), "a wrong answer closes the grown-ups' question");
    p.click('[data-act="brk-gate"]');
    p.shot("gate");
    p.click('[data-act="gate-close"]');
    // Refresh in the middle.
    const p2 = await ready(phone({ saved: p.keep(), at: p.now }));
    check(p2.screen() === "rest", "a refresh does not end the rest");
    p2.pass(200);
    check(p2.screen() === "rest", "and the time already rested counts");
    p2.pass(200);
    check(p2.screen() === "wake", "it ends on time");
    p2.shot("wake");
    p2.click('[data-act="brk-go"]');
    check(p2.screen() === "home", "▶ goes home when no question was waiting");
    // Closed during the rest, opened when it is over.
    const p3 = await ready(phone({ saved: p.keep(), at: p.now + 11 * 60000 }));
    check(p3.screen() === "home", "opened after the rest is over: straight home");
    // The clock is set back during the rest.
    const p4 = await ready(phone({ saved: p.keep(), at: p.now - 5 * 3600000 }));
    p4.pass(604);
    check(p4.screen() === "wake", "a clock that was set back: at most one whole rest");
    // The parent ends it.
    p.gate();
    check(p.screen() === "parent" && p.q('[data-act="play-on"]') && /休息中/.test(p.doc.body.textContent), "the right answer opens 家長角落");
    p.shot("parent-rest");
    p.click('[data-act="home"]');
    check(p.screen() === "rest", "going back without a change: still resting");
    p.gate();
    p.click('[data-act="play-on"]');
    check(p.screen() === "home" && !p.q(".resting"), "讓小朋友繼續玩: home, and play goes on");
    p.pass(1500);
    check(p.screen() === "home", "and a whole 30 minutes start again");
    p.away(10);
    p.pass(1500);
    check(p.screen() === "home" && !p.q(".brk-soon"), "ten minutes in the background are a rest too");
  },

  // 🏠 on the pages of the rest and of the day's end (TY, 2026-12-26: 「休息後 要可以到首頁 不然無法切換小朋友」):
  // another child can be chosen; the one who has to stop still has to.
  async home() {
    const kids = [["k1", "安安", {}], ["k2", "小寶", {}]];
    const pick = (p, id) => { p.click('[data-act="who"]'); p.click(`[data-act="use-profile"][data-id="${id}"]`); };
    const until0 = (p) => p.get("pause").until;
    const tired = async (p, day) => {
      p.pass(day ? 1090 : 1690);
      await until(() => p.q(".brk-soon"));
      await until(() => !p.q(".brk-soon"));
      p.pass(150);
    };
    let p = await ready(phone({ kids }));
    p.click('[data-act="use-profile"][data-id="k1"]');
    await tired(p);
    check(p.screen() === "rest" && p.q('[data-act="brk-home"] svg'), "resting, with a house to press");
    await until(() => p.spoken.includes(lines.rest));
    const end = until0(p);
    const run = p.played();
    p.shot("home-rest");
    p.click('[data-act="brk-home"]');
    check(p.screen() === "home" && p.q(".home-screen.resting"), "🏠: the home page, resting");
    p.shot("home-peek");
    p.pass(60);
    check(p.screen() === "home" && p.played() === run && until0(p) === end, "no play is counted there, and the rest is not longer or shorter");

    // Everything there but 換人 and ⚙️ leads back.
    const acts = p.all('#app [data-act]').map((el) => el.dataset.act);
    for (const [i, act] of acts.entries()) {
      if (act === "who" || act === "parent-hold") continue;
      const from = p.spoken.length;
      p.tap(p.all('#app [data-act]')[i]);
      await sleep(480);
      check(p.screen() === "rest" && until0(p) === end, `${act}: the rest again`);
      check(p.spoken.slice(from).join() === lines.rest, `${act}: and only that is said (${p.spoken.slice(from).join("|")})`);
      p.click('[data-act="brk-home"]');
    }
    p.gate(false, ".gear");
    check(p.screen() === "home" && !p.q(".gate-sum"), "⚙️ and a wrong answer: still the home page");
    p.gate(true, ".gear");
    check(p.screen() === "parent", "⚙️ and the right answer: 家長角落");
    p.click('[data-act="home"]');
    check(p.screen() === "rest", "and back: the rest");

    // The other child plays, on a clock of their own.
    p.click('[data-act="brk-home"]');
    pick(p, "k2");
    check(p.screen() === "home" && !p.q(".resting"), "the other child's home page");
    p.click(".home-math");
    check(await until(() => p.screen() === "math-play"), "who can play");
    p.click('[data-act="home"]');
    p.pass(60);
    check(p.played("k2") >= 58 && p.played("k1") === run, "the time goes to the one who plays");
    pick(p, "k1");
    check(p.screen() === "rest" && until0(p) === end, "the first child again: still resting, until the same time");
    // The rest ends while home is shown.
    p.click('[data-act="brk-home"]');
    p.now = end - 1000;
    p.pass(2);
    check(p.screen() === "home" && !p.q(".resting"), "the rest is over: the home page wakes up by itself");
    p.click(".home-math");
    check(await until(() => p.screen() === "math-play"), "and play goes on");

    // From the middle of a round, and from the page after the rest.
    p = await ready(phone({ kids }));
    p.click('[data-act="use-profile"][data-id="k1"]');
    p.click(".home-cta");
    await until(() => p.screen() === "item");
    p.pass(1690);
    p.click('[data-act="next"]');
    await until(() => p.q(".brk-soon"));
    await until(() => !p.q(".brk-soon"));
    p.pass(130);
    p.click('[data-act="next"]');
    check(await until(() => p.screen() === "rest"), "the rest in the middle of 說話練習");
    p.click('[data-act="brk-home"]');
    check(p.screen() === "home", "🏠 from there");
    p.click(".home-cta");
    check(p.screen() === "rest", "說話練習: the rest again");
    p.pass(604);
    check(p.screen() === "wake" && p.q('[data-act="brk-home"]'), "after the rest there is a house too");
    p.shot("home-wake");
    p.click('[data-act="brk-home"]');
    check(p.screen() === "home" && !p.q(".resting"), "which leads home");
    p.click(".home-cta");
    check(await until(() => p.screen() === "item" || p.screen() === "session" || p.q("[data-act='next']")), "and 說話練習 goes on");

    // The day's end.
    p = await ready(phone({ kids: [["k1", "安安", { dayLimit: 20, restEvery: 0 }], ["k2", "小寶", { dayLimit: 20, restEvery: 0 }]] }));
    p.click('[data-act="use-profile"][data-id="k1"]');
    await tired(p, true);
    check(p.screen() === "bye", "the day is over");
    p.shot("home-bye");
    p.click('[data-act="brk-home"]');
    check(p.screen() === "home" && p.q(".resting"), "🏠: the home page");
    p.click('[data-act="shop"]');
    check(p.screen() === "bye", "the shop: 明天見");
    p.click('[data-act="brk-home"]');
    pick(p, "k2");
    p.click('[data-act="shop"]');
    check(p.screen() === "shop", "the other child has a day of their own");
    p.click('[data-act="home"]');
    pick(p, "k1");
    check(p.screen() === "bye", "the first child again: 明天見");
    p.click('[data-act="brk-home"]');
    const p2 = await ready(phone({ saved: p.keep(), at: p.now + 1000 }));
    p2.click('[data-act="use-profile"][data-id="k1"]');
    check(p2.screen() === "bye", "opened again: still 明天見");
    p2.click('[data-act="brk-home"]');
    p2.now += 24 * 3600000;
    p2.pass(4);
    check(p2.screen() === "home" && !p2.q(".resting"), "the next morning the home page is as always");
  },

  // The phone goes to a grown-up, who can change the time so that the child plays on (TY, 2026-12-26: 「把手機
  // 拿給大人，免得小朋友一直看著倒數計時」, 「大人可以到設定修改時間 小朋友繼續玩」).
  async adult() {
    const tired = async (p, sec) => {
      p.pass(sec);
      await until(() => p.q(".brk-soon"));
      await until(() => !p.q(".brk-soon"));
      p.pass(150);
    };
    const plays = async (p) => { p.click(".home-math"); const ok = await until(() => p.screen() === "math-play"); p.pass(60); const still = p.screen() === "math-play"; p.click('[data-act="home"]'); p.pass(60); return ok && still && p.screen() === "home"; };
    const resting = async (meta) => { const p = await ready(phone({ kids: [["k1", "安安", Object.assign({ parentTab: "report" }, meta)]] })); p.click(".gear"); p.click('[data-act="gate-close"]'); await tired(p, ((meta && meta.restEvery) || 30) * 60 - 80); return p; };

    let p = await resting();
    check(p.screen() === "rest" && /把手機拿給大人/.test(p.q(".brk-text").textContent) && p.q(".brk-hand"), "the rest: hand the phone over, in words and in a picture");
    check(await until(() => p.spoken.includes(lines.rest)) && /把手機拿給大人/.test(lines.rest), "and said");
    p.click('[data-act="brk-again"]');
    check(await until(() => p.spoken.includes(lines.asleep)) && /把手機拿給大人/.test(lines.asleep), "a tap on the picture says it again");
    check(/大人可以按這裡改時間/.test(p.q('[data-act="brk-gate"]').textContent), "a line for the grown-up, on the gear itself");
    p.shot("hand-rest");
    p.pass(60);
    const clock = p.q("[data-brk-clock]").firstElementChild;
    p.pass(20);
    check(p.q("[data-brk-clock]").firstElementChild === clock, "the clock stands still");
    p.pass(60);
    check(p.q("[data-brk-clock]").firstElementChild !== clock, "and changes once a minute");

    p.gate();
    check(p.screen() === "parent" && p.q(".seg-btn.on").dataset.id === "settings" && p.shownCard === "使用時間" && p.all(".time-card .fold.open").length === 3, "gear and sum: the page opens at 使用時間");
    p.shot("hand-settings");
    p.click('[data-act="play-on"]');
    check(p.screen() === "home" && await plays(p), "讓小朋友繼續玩: the child plays at once");
    check(p.played() > 60 && !p.get("pause").until, "and the rest is gone");

    // Another time to play.
    p = await resting({ restEvery: 10 });
    p.gate();
    p.click('[data-act="rest-every"][data-id="10"]');
    check(/休息中/.test(p.doc.body.textContent), "the same time again changes nothing");
    p.click('[data-act="rest-every"][data-id="30"]');
    check(/休息時間已結束/.test(p.doc.body.textContent) && p.q('[data-act="play-on"]'), "10 minutes to 30: play can go on");
    p.shot("hand-changed");
    p.click('[data-act="play-on"]');
    check(await plays(p), "the button");
    p = await resting({ restEvery: 10 });
    p.gate();
    p.click('[data-act="rest-every"][data-id="0"]');
    p.click('[data-act="home"]');
    check(p.screen() === "home" && await plays(p), "and with 回家 too");

    // Another length of the rest.
    p = await resting();
    const end = p.get("pause").until;
    p.gate();
    p.click('[data-act="rest-for"][data-id="5"]');
    check(p.get("pause").until === end - 5 * 60000, "10 minutes of rest to 5: this one ends 5 minutes sooner");
    p.click('[data-act="home"]');
    check(p.screen() === "rest", "until then it is a rest");
    p.pass(304);
    check(p.screen() === "wake", "and then it is over");

    // From the home page of a child who rests.
    p = await resting();
    p.click('[data-act="brk-home"]');
    p.gate(true, ".gear");
    check(p.q(".seg-btn.on").dataset.id === "settings", "⚙️ on the home page during a rest: 使用時間 as well");
    p.click('[data-act="play-on"]');
    check(await plays(p), "and play goes on");

    // The day's end.
    const over = async () => { const q = await ready(phone({ kids: [["k1", "安安", { dayLimit: 20, restEvery: 20 }]] })); await tired(q, 1090); return q; };
    p = await over();
    check(p.screen() === "bye" && /大人可以按這裡改時間/.test(p.q('[data-act="brk-gate"]').textContent), "明天見 has the line for the grown-up too");
    p.shot("hand-bye");
    p.gate();
    check(/今日使用時間已達上限/.test(p.doc.body.textContent) && /延長 10 分鐘/.test(p.q('[data-act="play-on"]').textContent), "使用時間 offers 10 more minutes");
    p.shot("hand-bye-settings");
    p.click('[data-act="play-on"]');
    check(p.screen() === "home" && await plays(p), "10 more: the child plays at once, and no rest is due either");
    p = await over();
    p.gate();
    p.click('[data-act="day-limit"][data-id="60"]');
    check(/休息時間已結束/.test(p.doc.body.textContent), "20 minutes a day to 60: play can go on");
    p.click('[data-act="home"]');
    check(p.screen() === "home" && await plays(p), "and it does");
    // A limit that is still used up says so.
    p = await ready(phone({ kids: [["k1", "安安", { dayLimit: 30, restEvery: 0 }]] }));
    await tired(p, 1690);
    p.gate();
    p.click('[data-act="day-limit"][data-id="20"]');
    check(/今日使用時間已達上限/.test(p.doc.body.textContent), "a shorter limit: still over");
    p.click('[data-act="play-on"]');
    check(await plays(p), "10 more from there");
    // In 家長角落 on an ordinary day there is no such button.
    p = await ready(phone({ kids: [["k1", "安安", { parentTab: "settings", dayLimit: 30 }]] }));
    p.gate(true, ".gear");
    p.click('[data-act="fold"][data-id="limit"]');
    check(!p.q('[data-act="play-on"]') && p.q('[data-act="time-more"]'), "no stop: only 今天多玩 10 分鐘");
    p.click('[data-act="time-more"]');
    check(p.screen() === "parent" && p.get("meta").dayExtra.min === 10, "which stays on the page");
  },

  // Every way into 家長角落 asks the multiplication (TY, 2026-12-26: 「要，先答乘法」), once.
  async door() {
    const p = await ready(phone({ kids: [["k1", "安安", { parentTab: "report" }]] }));
    const asked = () => Boolean(p.q(".gate-sum"));
    const inside = () => p.screen() === "parent" && !asked();
    p.click(".gear");
    check(asked() && p.screen() === "home" && !p.q('[data-act="day-limit"]') && !p.q('.overlay [data-act="parent"]'), "⚙️ on the home page: the question, over the page");
    p.shot("door");
    const before = p.played();
    p.pass(20);
    check(p.played() === before, "the time does not count while it is asked");
    p.click('[data-act="gate-close"]');
    check(p.screen() === "home" && !asked(), "返回: the home page again");
    p.gate(false, ".gear");
    check(p.screen() === "home" && !asked(), "a wrong answer: the home page again");
    // Press and hold, the way in there was before.
    p.q(".gear").dispatchEvent(new p.w.MouseEvent("pointerdown", { bubbles: true }));
    await sleep(750);
    check(asked() && p.screen() === "home", "holding ⚙️ asks as well");
    const sum = p.q(".gate-sum").textContent;
    p.doc.dispatchEvent(new p.w.MouseEvent("pointerup", { bubbles: true }));
    check(p.q(".gate-sum").textContent === sum, "and letting go changes nothing");
    answerGate(p.doc);
    check(inside() && p.get("meta").parentTab === "report" && p.q('.seg-btn.on').dataset.id === "report", "the right answer opens it, where it was left");

    // Inside, it is not asked again.
    p.click('[data-act="fold"][data-id="cards"]');
    p.click('[data-act="unit-cards"][data-id="math"]');
    p.click('.cards-back');
    check(inside(), "back from a unit's cards: not asked again");
    p.click('[data-act="parent-tab"][data-id="settings"]');
    p.click('[data-act="fold"][data-id="levels"]');
    p.click('[data-act="listen-level"][data-id="1"]');
    check(inside() && p.get("meta").listenLevel === 1, "a setting changes without another question");
    p.click('[data-act="add-profile"]');
    p.click('.view [data-act="parent"]');
    check(inside(), "back from a new child: not asked again");
    p.away(2);
    check(inside(), "two minutes in another app: still open");
    p.away(6);
    check(p.screen() === "home" && !asked(), "six minutes away: the home page");
    p.click(".gear");
    check(asked(), "and then it is asked again");
    answerGate(p.doc);
    p.click('[data-act="home"]');
    p.click(".gear");
    check(asked(), "after the home page it is asked again");
    p.click('[data-act="gate-close"]');

    // A parent opens the cards and hands the phone over: once the child has played, 回家長 asks.
    p.gate(true, ".gear");
    p.click('[data-act="parent-tab"][data-id="report"]');
    p.click('[data-act="fold"][data-id="cards"]');
    p.click('[data-act="unit-cards"][data-id="zhuyin"]');
    check(p.screen() === "zhuyin", "the cards of 認識注音");
    p.click('[data-act="home"]');
    p.click(".home-zy");
    await until(() => p.screen() === "zhuyin-play");
    const shown = p.q("[data-screen]").textContent;
    check(shown && !p.q('[data-act="parent-hold"]'), "no 家長 button over a question: 家長角落 is opened from the home page");
    p.click('[data-act="home"]');
    check(p.screen() === "home", "and home from there");

    // The strip that says the voice did not play is a way in too, on every page a child sees.
    for (const route of ["home", "shop", "nest", "stories"]) {
      if (route !== "home") { if (!p.q(`[data-act="${route}"]`)) continue; p.click(`[data-act="${route}"]`); }
      const strip = p.doc.createElement("button");
      strip.dataset.act = "parent";
      p.doc.getElementById("app").appendChild(strip);
      p.tap(strip);
      check(asked() && p.screen() !== "parent", `the strip on ${route} asks`);
      p.click('[data-act="gate-close"]');
      if (p.q('[data-act="home"]')) p.click('[data-act="home"]');
    }

    // Opened again: asked again. From the rest: once.
    p.gate(true, ".gear");
    const p2 = await ready(phone({ saved: p.keep(), at: p.now + 1000 }));
    p2.click(".gear");
    check(p2.screen() === "home" && Boolean(p2.q(".gate-sum")), "a refresh in 家長角落: home, and asked again");
    p2.click('[data-act="gate-close"]');
    p2.pass(1790);
    await until(() => p2.q(".brk-soon"));
    await until(() => !p2.q(".brk-soon"));
    p2.pass(140);
    check(p2.screen() === "rest", "the rest");
    p2.gate();
    check(p2.screen() === "parent", "from the rest, one question");
    p2.click('[data-act="parent-tab"][data-id="report"]');
    p2.click('[data-act="fold"][data-id="cards"]');
    p2.click('[data-act="unit-cards"][data-id="english"]');
    p2.click(".cards-back");
    check(p2.screen() === "parent" && !p2.q(".gate-sum"), "and no second one inside");
  },

  // 10 minutes of play, and a phone that still has the 15 of the first version.
  async short() {
    const p = await ready(phone({ kids: [["k1", "安安", { restEvery: 15 }]] }));
    p.pass(500);
    check(!p.q(".brk-soon"), "8 minutes: nothing yet");
    p.pass(20);
    check(await until(() => p.q(".brk-soon")), "8 and a half: the notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(70);
    check(p.screen() === "home", "a minute more to play");
    p.pass(30);
    check(p.screen() === "rest", "10 minutes: the rest");
    p.gate();
    check(p.q('[data-act="rest-every"].on').dataset.id === "10", "家長角落 shows 10");
  },

  async day() {
    let p = await ready(phone({ kids: [["k1", "安安", {}], ["k2", "小寶", {}]] }));
    check(p.screen() === "who", "two children: who plays?");
    p.pass(100);
    p.click('[data-act="use-profile"][data-id="k1"]');
    check(p.played() === 0, "choosing does not count");
    p.gate(true, ".gear");
    p.click('[data-act="parent-tab"][data-id="settings"]');
    p.shot("parent");
    check(p.all(".time-card .fold-head span").map((el) => el.textContent).join() === "30 分,10 分,60 分,小小探險家" && !p.q(".time-card .fold.open"), "使用時間: four rows that say how it is set");
    for (const id of ["every", "rest", "limit"]) p.click(`[data-act="fold"][data-id="${id}"]`);
    p.click('[data-act="day-limit"][data-id="20"]');
    p.click('[data-act="rest-every"][data-id="20"]');
    p.click('[data-act="rest-for"][data-id="5"]');
    const meta = p.get("meta");
    check(meta.dayLimit === 20 && meta.restEvery === 20 && meta.restFor === 5, "the parent's picks are saved");
    check(p.all('[data-act="rest-every"]').map((el) => el.dataset.id).join() === "10,20,30,0", "10, 20, 30 or no rest");
    p.click('[data-act="rest-every"][data-id="0"]');
    check(!p.q('[data-act="rest-for"]'), "no rest: its length is not asked");
    p.click('[data-act="home"]');
    p.click(".home-math");
    p.pass(1120);
    p.click('[data-act="mt-next"]');
    check(await until(() => p.spoken.includes(lines.soonBye)), "the day's notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(100);
    check(p.screen() === "math-play", "the limit in the middle of a question: it stays");
    p.click('[data-act="mt-next"]');
    check(await until(() => p.screen() === "bye" && p.spoken.includes(lines.bye)), "the pet says goodbye");
    p.shot("bye");
    p.away(30);
    check(p.screen() === "bye", "half an hour later: still goodbye");
    const kept = p.keep();
    const p2 = await ready(phone({ saved: kept, at: p.now }));
    p2.click('[data-act="use-profile"][data-id="k1"]');
    check(p2.screen() === "bye", "a refresh does not give the time again");
    const p3 = await ready(phone({ saved: kept, at: p.now }));
    p3.click('[data-act="use-profile"][data-id="k2"]');
    check(p3.screen() === "home", "the other child has a time of its own");
    p.gate();
    check(/今日已使用 20 分鐘/.test(p.doc.body.textContent), "家長角落 shows today's minutes");
    p.shot("parent-bye");
    p.click('[data-act="play-on"]');
    check(p.screen() === "home" && !p.q(".resting"), "讓小朋友再玩 10 分鐘: home, and the day is open again");
    p.pass(540);
    check(await until(() => p.q(".brk-soon")), "with its own notice");
    await until(() => !p.q(".brk-soon"));
    p.pass(200);
    check(p.screen() === "bye", "until those are over");
    // Midnight, with the page left open.
    p.now = Date.UTC(2026, 11, 26, 15, 59, 50);
    p.pass(8);
    check(p.screen() === "bye", "ten seconds to midnight");
    p.pass(4);
    check(p.screen() === "home" && p.played() < 5, "a new day begins at midnight");
    p.pass(600);
    check(p.played() >= 588 && p.played() <= 604, "and is counted from zero");
    // The clock is set back to yesterday: yesterday's time is still used up.
    const p4 = await ready(phone({ saved: p.keep(), at: START + 6 * 3600000 }));
    p4.click('[data-act="use-profile"][data-id="k1"]');
    check(p4.screen() === "bye", "a clock set back to yesterday gives no more time");
  },
};

(async () => {
  const only = process.argv[2];
  for (const name of Object.keys(parts)) if (!only || only === name) await parts[name]();
  process.exit();
})().catch((err) => { console.log("FAIL", err.stack); process.exit(1); });
