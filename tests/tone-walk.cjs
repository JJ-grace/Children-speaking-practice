// Walk through 選聲調 of 認識注音 (js/zy-tone.js) in a simulated phone (TY, 2027-01-02: 「獅子的獅 ㄕˉㄕˊㄕˇㄕˋ4個選項」): the very first
// one, a right answer, one miss, two misses, the page put away, how many a round has, and rounds with a house.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/tone-walk.cjs
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const T = require("../js/zy-tone.js");

const view = (p) => p.q('[data-screen="zhuyin-play"]');
const stage = (p) => (p.q(".view.tn") ? p.q(".view.tn").dataset.stage : "");
const ends = (p, lines) => p.spoken.join("|").endsWith(lines.join("|"));
const row = (p) => { const word = p.q(".tn-pic").getAttribute("aria-label").split("的")[0]; return T.WORDS[word]; };
const right = (p) => T.TONES.indexOf(row(p).tone);
const card = (p, i) => p.tap(p.all(".tn-card")[i]);
// The second of two quick taps: the clock stands still.
const quick = (p, el) => el.dispatchEvent(new p.w.MouseEvent("click", { bubbles: true }));
const say = (p, i) => T.toneLine(row(p).base, T.TONES[i]);
const coins = (p) => p.get("rewards").coins || 0;
const words = ["plane", "apple", "cat", "elephant"];
const begin = async (meta) => {
  const p = await ready(phone({ kids: [["k1", "安安", { zhuyinWords: words, petId: "dog", ...meta }]] }));
  p.click('.home-learn [data-act="zhuyin"]');
  return p;
};
const KNOWN = ["house", "monster", "road", "tone"];
// The kinds of questions up to the next tone question, or of the whole round.
async function walk(p, whole) {
  const kinds = [];
  while (kinds.length < 40 && view(p).dataset.phase !== "done" && (whole || view(p).dataset.step !== "tone")) {
    kinds.push(view(p).dataset.step);
    p.click('[data-act="zy-next"]');
    await sleep(6);
  }
  return kinds;
}

const parts = {
  async first() {
    const p = await begin({ zhuyinLevelPick: 1, gamesKnown: ["house", "monster", "road"], zhuyinHouse: { last: "house" } });
    const before = await walk(p);
    check(before.length === 4 && before.every((kind) => kind === "meet"), "new: the first question after the symbols are met");
    const one = row(p);
    const ask = T.askLines(one).lines;
    check(one.at === 0 && one.base.length <= 2 && p.all(".tn-card").length === 4 && p.q(".tn-pic img") && p.q(".tn-word b").textContent === one.ch, `簡單: ${one.word}, its first character, a picture, four cards`);
    const lit = new Set();
    // Watched, not looked at now and then: the lines pass quickly here, and a busy computer would miss one.
    const note = () => p.all(".tn-card.say").forEach((el) => lit.add(el.dataset.value));
    const eye = new p.w.MutationObserver(note);
    eye.observe(p.w.document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    note();
    check(await until(() => ends(p, ask)), ask.join(" "));
    eye.disconnect();
    check(lit.size === 4, `each card lights up as it is said (${[...lit].join("")})`);
    check(!p.q(".tn-ok"), "no ✓");
    const had = coins(p);
    card(p, right(p));
    check(stage(p) === "right" && p.q(".tn-card.ok").dataset.value === String(right(p)) && coins(p) === had + 1, "one tap answers: right, a coin");
    quick(p, p.q(".zy-skip"));
    check(stage(p) === "right", "the same tap once more on 下一題 does nothing");
    const lines = T.rightLines(row(p));
    check(await until(() => p.spoken.join("|").includes(lines.join("|"))), lines.join(" "));
    check(await until(() => view(p).dataset.step !== "tone", 4000) && p.get("meta").gamesKnown.includes("tone"), "and it goes on by itself");
    const rest = await walk(p, true);
    check(4 + 1 + rest.length === 10 && !rest.includes("tone"), `簡單: ten in all, one of them a tone (${rest.join(" ")})`);
    const score = JSON.stringify(p.get("rewards").score || {});
    check(/zhuyin/.test(score), "counted for 答題正確率");
  },
  async misses() {
    const p = await begin({ zhuyinLevelPick: 3, gamesKnown: KNOWN, zhuyinHouse: { last: "house" } });
    await walk(p);
    const one = row(p);
    check((one.base.length === 3 || one.at > 0) && await until(() => ends(p, T.askLines(one).lines)), `困難: ${T.askLines(one).lines.join(" ")}`);
    const wrong = [0, 1, 2, 3].filter((i) => i !== right(p));
    const had = coins(p);
    // While they are still being said.
    p.click('[data-act="zy-again"]');
    await until(() => p.q(".tn-card.say"));
    card(p, wrong[0]);
    const left = T.askLines(one, [wrong[0]]).lines;
    check(stage(p) === "ask" && p.all(".tn-card.off").length === 1 && p.all(".tn-card")[wrong[0]].disabled, "a miss, in the middle of the four: that card is gone");
    quick(p, p.all(".tn-card")[wrong[1]]);
    check(stage(p) === "ask" && p.all(".tn-card.off").length === 1, "a second quick tap is not a second answer");
    check(await until(() => ends(p, [say(p, wrong[0]), "答錯囉，沒關係。"].concat(left))) && left.length === 4, "what was tapped is heard, then the whole question with the three that are left");
    p.click('[data-act="zy-next"]');
    check(stage(p) === "ask" && !!p.q(".tn-cards.look-here"), "after a miss a tap on 下一題 only lights up the cards");
    // Put away while it is thought about.
    const n = p.spoken.length;
    p.away(1);
    check(await until(() => p.spoken.length > n && ends(p, left)) && p.all(".tn-card.off").length === 1, "put away and back: the question again, the card stays gone");
    card(p, wrong[1]);
    check(stage(p) === "show" && p.q(".tn-card.ok").dataset.value === String(right(p)) && p.q(".zy-skip").classList.contains("waits"), "a second miss: the right card, 下一題 waits");
    p.click(".zy-skip");
    check(stage(p) === "show", "下一題 does nothing yet");
    const lines = [say(p, wrong[1])].concat(T.showLines(one));
    check(await until(() => p.spoken.join("|").includes(lines.join("|"))) && await until(() => !p.q(".zy-skip.waits")), `${lines.join(" ")}, then 下一題 opens`);
    check(coins(p) === had && p.spoken.filter((line) => line === "答錯囉，沒關係。").length === 1, "no coin");
    check(await until(() => view(p).dataset.step !== "tone" || row(p).word !== one.word, 4000), "and on");
  },
  async rounds() {
    for (const level of [2, 3]) {
      const p = await begin({ zhuyinLevelPick: level, gamesKnown: KNOWN, zhuyinHouse: { last: "house" } });
      const kinds = await walk(p, true);
      const count = (kind) => kinds.filter((one) => one === kind).length;
      check(kinds.length === 10 && count("tone") === 2 && count("trace") === 1 && count("say") === 2 && count("monster") + count("road") === 1 && !/tone tone/.test(kinds.join(" ")), `${level === 2 ? "中等" : "困難"}: ${kinds.join(" ")}`);
    }
    const p = await begin({ zhuyinLevelPick: 2, gamesKnown: KNOWN });
    const kinds = await walk(p, true);
    check(kinds.slice(0, 2).includes("tone") && kinds.filter((one) => one === "house").length === 10 && kinds.length <= 15, `with a house: ${kinds.filter((one, i) => one !== kinds[i - 1]).join(" ")}`);
    const q = await begin({ zhuyinLevelPick: 1, gamesKnown: ["house", "monster", "road"] });
    const own = await walk(q, true);
    check(own.slice(0, 3).join(" ") === "meet meet tone", "簡單 with a house: only when it is new");
    const fresh = await begin({ zhuyinLevelPick: 2, gamesKnown: [], zhuyinWords: [] });
    check(!(await walk(fresh, true)).includes("tone"), "who is new to 認識注音 has the plain questions first");
  },
};
(async () => { for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(parts)) await parts[name](); process.exit(); })();
