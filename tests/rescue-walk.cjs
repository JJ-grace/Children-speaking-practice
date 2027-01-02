// Walk through 寵物救援隊 of 小小探險家 (js/explore-parts/rescue.js) in a simulated phone (TY, 2027-01-02: 「123」 to the sketches):
// another tool and its ending, the right one after it, the small buttons of the tools, and how often a scene comes.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/rescue-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const explore = require("../js/explore.js");

const view = (p) => p.q('[data-screen="explore-play"]');
const id = (p) => view(p) && view(p).dataset.id;
const phase = (p) => view(p).dataset.phase;
const ends = (p, lines) => p.spoken.join("|").endsWith(lines.join("|"));
const card = (p, name) => p.tap(p.q(`.ex-card[data-value="${name}"]`));
const tool = (p, name) => p.tap(p.q(`.ex-tool[data-value="${name}"]`));
const next = () => '[data-act="ex-next"]';
const coins = (p) => p.get("rewards").coins || 0;
const begin = async (meta) => {
  const p = await ready(phone({ kids: [["k1", "安安", { petId: "dog", ...meta }]] }));
  p.click('.home-learn [data-act="ex-open"], .home-learn [data-act="explore"]');
  return p;
};

const parts = {
  async wrong() {
    const p = await begin({ exploreLevelPick: 1 });
    const row = explore.byId(id(p));
    check(row.theme === "救援隊" && p.all(".ex-card").length === 3, `new: a scene first, all three tools (${row.say})`);
    check(await until(() => p.spoken.includes(row.say)) && !p.spoken.slice(0, p.spoken.indexOf(row.say)).some((line) => /救援/.test(line)), "asked at once");
    const other = Object.keys(row.ends)[0];
    card(p, other);
    check(phase(p) === "reveal" && p.q(".ex-why p").textContent === row.ends[other] && p.q(".ex-tool.on").dataset.value === other, `its ending first: ${row.ends[other]}`);
    check(await until(() => ends(p, ["答錯囉，沒關係。", row.ends[other]])), "said with 答錯囉，沒關係");
    check(p.q(next()).classList.contains("waits") && p.q(".ex-tools.waits"), "下一題 and the tools wait");
    const heard = [];
    const look = setInterval(() => { if (p.q(".zy-skip.waits")) heard.push(Number(p.q(next()).style.getPropertyValue("--heard"))); }, 20);
    p.click(next());
    tool(p, row.right);
    check(id(p) === row.id && p.q(".ex-why p").textContent === row.ends[other], "a tap on them does nothing yet");
    check(await until(() => p.q(".ex-why p").textContent === row.why, 6000) && await until(() => ends(p, [row.now, row.why])), `then the right one: ${row.now}`);
    check(await until(() => !p.q(next()).classList.contains("waits")) && !p.q(".ex-tools.waits") && coins(p) === 0, "all was heard: 下一題 is free");
    clearInterval(look);
    check(heard.length > 3 && heard.every((one, i) => !i || one >= heard[i - 1]), `it fills up over both pages (${[...new Set(heard)].join(", ")})`);
    const third = Object.keys(row.ends)[1];
    tool(p, third);
    check(p.q(".ex-why p").textContent === row.ends[third] && await until(() => ends(p, [row.ends[third]])), `a small button: ${row.ends[third]}`);
    await sleep(3200);
    check(p.q(".ex-why p").textContent === row.ends[third] && !p.q(next()).classList.contains("waits"), "it stays until the next tap");
    p.click('[data-act="ex-again"]');
    check(p.q(".ex-why p").textContent === row.ends[third], "再看一次 plays the same ending");
    tool(p, row.right);
    check(p.q(".ex-why p").textContent === row.why && p.q(".ex-tool.on").dataset.value === row.right, "and back to the right one");
    p.now += 2000;
    p.click(next());
    check(id(p) !== row.id && p.get("meta").exploreMet.includes(row.id) && !(p.get("meta").exploreKnown || []).includes(row.id), "the next question; it was not right");
  },

  async right() {
    const p = await begin({ exploreLevelPick: 3 });
    const row = explore.byId(id(p));
    check(row.theme === "救援隊" && row.level > 1, `困難: ${row.say}`);
    card(p, row.right);
    check(await until(() => ends(p, [row.now, "你答對了！", row.why])) && coins(p) === 1 && !p.q(".ex-tools.waits") && !p.q(next()).classList.contains("waits"), "right at once: a coin, and no waiting");
    p.all(".ex-tool").forEach((el) => check(/^看.+會怎麼樣$/.test(el.getAttribute("aria-label")), el.getAttribute("aria-label")));
  },

  async leaves() {
    const p = await begin({ exploreLevelPick: 1 });
    const row = explore.byId(id(p));
    card(p, Object.keys(row.ends)[0]);
    p.click('[data-act="home"]');
    await sleep(3200);
    check(p.screen() === "home", "home in the middle of an ending: nothing comes after it");
  },

  async turns() {
    const p = await begin({ exploreLevelPick: 2 });
    const seen = [];
    for (let round = 0; round < 6; round += 1) {
      let games = 0;
      for (let i = 0; i < 9 && view(p) && phase(p) !== "done"; i += 1) {
        if (explore.isRescue(id(p))) games += 1;
        p.now += 2000;
        p.click(next());
        await sleep(2);
      }
      seen.push(games);
      p.now += 5000;
      p.click('[data-act="ex-open"]');
      if (p.screen() === "swap") p.click('[data-act="swap-stay"]');
      await sleep(5);
    }
    check(seen.join() === "1,0,1,0,1,0", `every second round: ${seen}`);
  },
};

(async () => {
  await Promise.all(Object.keys(parts).filter((name) => !process.argv[2] || name === process.argv[2]).map(async (name) => {
    try { await parts[name](); } catch (err) { check(false, `${name}: ${err.stack.split("\n").slice(0, 3).join(" ")}`); }
  }));
  await sleep(20);
  process.exit(process.exitCode || 0);
})();
