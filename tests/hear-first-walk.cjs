// After a wrong answer 下一題 waits until the explanation was said (TY, 2026-12-28: 「答錯要說明完才能按」):
// 學數學, 小小探險家 and 蓋房子 in a simulated phone (jsdom). Also with sound that never ends, that fails, and
// a phone that was in the background: the button must always open.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/hear-first-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const LONG = 15000; // HOLD_MOST in js/app.js

const NEXT = '.zy-skip[data-act$="-next"]';
const units = {
  math: { home: ".home-math", meta: { mathLevelPick: 1 }, answered: ".mt-explain" },
  explore: { home: ".home-ex", meta: { exploreLevelPick: 2 }, answered: ".ex-reveal" },
  house: { home: '.home-zy[data-act="zhuyin"]', meta: { zhuyinLevelPick: 2 }, answered: ".hs-window.lit" },
};

// how: said (each recording is over after p.line ms), stuck (none ever ends), fails (none can be played).
async function open(unit) {
  const p = await ready(phone({ kids: [["k1", "安安", units[unit].meta]] }));
  const { w } = p;
  p.how = "said";
  p.line = 60;
  const real = w.setTimeout.bind(w);
  w.setTimeout = (fn, ms, ...rest) => real(fn, ms === LONG ? 700 : ms, ...rest);
  w.HTMLMediaElement.prototype.play = function play() {
    if (p.how === "fails") return Promise.reject(new Error("no sound"));
    const one = {};
    this.now = one;
    if (p.how === "said") setTimeout(() => { if (this.now === one) this.dispatchEvent(new w.Event("ended")); }, p.line);
    return Promise.resolve();
  };
  await until(() => p.q(units[unit].home));
  p.click(units[unit].home);
  if (unit === "house") for (let i = 0; i < 6 && !p.q(".hs"); i += 1) { p.click(NEXT); await sleep(10); }
  p.waits = () => Boolean(p.q(`${NEXT}.waits`));
  p.at = () => p.q("[data-screen]").innerHTML.replace(/ style="[^"]*"/g, "").length;
  return p;
}

// Answers the question on the page. Comes back once it is explained.
async function answer(p, unit, own) {
  const { w } = p;
  if (unit === "math") {
    while (!p.q('[data-act="mt-pick"]')) { p.click(NEXT); await sleep(10); }
    // Which one is right shows on the page that explains it: tried until it is as asked.
    for (let i = 0; i < 40; i += 1) {
      const cards = p.all('[data-act="mt-pick"]');
      const values = cards.map((el) => el.dataset.value);
      p.tap(cards[i % cards.length]);
      if ((p.q(".mt-explain").dataset.right === values[i % cards.length]) === own) return;
      await until(() => !p.waits(), 20000);
      p.click(NEXT);
      await until(() => p.q('[data-act="mt-pick"], [data-act="mt-touch"], [data-act="mt-open"]'));
      while (!p.q('[data-act="mt-pick"]')) { p.click(p.q('[data-act="mt-open"]') ? '[data-act="mt-open"]' : NEXT); await sleep(10); }
    }
  } else if (unit === "explore") {
    // 寵物救援隊 explains on two pages, the tool that was picked and then the right one: tests/rescue-walk.cjs.
    const game = () => w.BOBO.explore.isRescue(p.q('[data-screen="explore-play"]').dataset.id);
    while (!p.q('[data-act="ex-guess"]') || game()) { p.click(NEXT); await sleep(10); }
    const { id } = p.q('[data-screen="explore-play"]').dataset;
    const coins = p.get("rewards").coins || 0;
    const row = w.BOBO.explore.byId(id);
    p.tap(p.all('[data-act="ex-guess"]').find((el) => (el.dataset.value === row.right) === own));
    if (((p.get("rewards").coins || 0) > coins) !== own) { // a question whose answer changes place
      await until(() => !p.waits());
      p.click(NEXT);
      await answer(p, unit, own);
    }
  } else {
    for (let miss = 0; miss < (own ? 1 : 2); miss += 1) {
      const row = w.BOBO.zyHouse.asked(p.q(".hs-ask").getAttribute("aria-label").split("，")[0], Number((p.q(".hs-word") || { dataset: {} }).dataset.at));
      if (miss) check(!p.waits(), "house: after the first miss 下一題 stays as it was");
      ["ini", "fin"].forEach((slot) => {
        const free = p.all(`.hs-card[data-slot="${slot}"]`).filter((el) => !el.disabled);
        if (free.length) p.tap(free.find((el) => (el.dataset.sym === row[slot]) === own));
      });
      await sleep(5);
    }
  }
}

async function walk(unit) {
  const { answered } = units[unit];
  // A right answer: as before.
  let p = await open(unit);
  await answer(p, unit, true);
  check(!!p.q(answered) && !p.waits() && !p.q(NEXT).hasAttribute("aria-disabled"), `${unit}: right, and 下一題 can be tapped at once`);
  p.click(NEXT);
  check(!p.q(answered), `${unit}: and goes on`);

  // A wrong one: tapped again and again while it is explained.
  p = await open(unit);
  await answer(p, unit, false);
  p.line = 150;
  const next = p.q(NEXT);
  check(p.waits() && next.getAttribute("aria-disabled") === "true", `${unit}: wrong, and 下一題 waits`);
  const filled = [];
  const from = Date.now();
  let taps = 0;
  while (p.waits() && Date.now() - from < 20000) {
    const now = Number(p.q(NEXT).style.getPropertyValue("--heard"));
    if (now !== filled[filled.length - 1]) filled.push(now);
    p.click(NEXT);
    taps += 1;
    if (!p.q(answered)) break;
    await sleep(20);
  }
  check(!!p.q(answered) && taps > 5, `${unit}: ${taps} taps meanwhile do nothing`);
  check(filled.length > 2 && filled.every((one, i) => !i || one > filled[i - 1]) && filled[filled.length - 1] === 1, `${unit}: it fills up (${filled.join(", ")})`);
  check(!p.waits() && !!p.q(`${NEXT}.told`) && !p.q(NEXT).hasAttribute("aria-disabled"), `${unit}: then it is the usual button and bounces`);
  if (unit === "house") {
    check(await until(() => !p.q(answered), 4000), "house: it still goes on by itself");
  } else {
    p.click('[data-act$="-again"]');
    check(!!p.q(answered) && !p.waits(), `${unit}: 再看一次 does not lock it again`);
    p.click(NEXT);
    check(!p.q(answered) && !p.waits(), `${unit}: and it goes on`);
  }

  // 再看一次 before the end starts over, and the button waits for that.
  p = await open(unit);
  p.line = 150;
  await answer(p, unit, false);
  await sleep(200);
  p.click('[data-act$="-again"]');
  check(p.waits() && Number(p.q(NEXT).style.getPropertyValue("--heard")) < 0.7, `${unit}: 再看一次 while it waits: it waits on, from the start`);
  check(await until(() => !p.waits(), 20000) && !!p.q(answered), `${unit}: and opens at the end`);

  for (const how of ["stuck", "fails"]) {
    p = await open(unit);
    p.how = how;
    await answer(p, unit, false);
    check(await until(() => !p.waits(), 20000), `${unit}: sound that ${how === "stuck" ? "never ends" : "cannot be played"}: 下一題 opens`);
    if (p.q(answered)) p.click(NEXT);
    check(!p.q(answered), `${unit}: and goes on`);
  }

  // Another app for a while, and nothing sounds any more afterwards.
  p = await open(unit);
  await answer(p, unit, false);
  p.how = "stuck";
  p.away(3);
  check(await until(() => !p.waits(), 20000), `${unit}: back from another app: 下一題 opens`);

  // 回家 is never locked, and the next round starts with a free button.
  p = await open(unit);
  p.how = "stuck";
  await answer(p, unit, false);
  check(p.waits(), `${unit}: waits`);
  p.click('[data-act="home"]');
  check(await until(() => p.screen() === "home"), `${unit}: 回家 works meanwhile`);
  p.how = "said";
  p.click(units[unit].home);
  await sleep(30);
  check(!p.waits() && !!p.q(NEXT), `${unit}: the next round is free`);
  await sleep(900);
  check(!p.q(`${NEXT}.told`), `${unit}: and what is left of the old one does not touch it`);
}

(async () => {
  await Promise.all(Object.keys(units).map((unit) => walk(unit).catch((err) => check(false, `${unit}: ${err.stack}`))));
  process.exit(process.exitCode || 0);
})();
