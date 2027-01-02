// The clocks of 學數學 (js/math-clock.js; TY, 2027-01-02: 「數學 出一下時鐘相關的題目」, 「困難的就是給時鐘圖，讓小朋友輸入幾點」,
// 「或是給兩個時鐘 問差多久時間」, 「排多個時鐘的順序」).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const math = require("../js/math.js");
const clock = require("../js/math-clock.js");
const art = require("../js/math-clock-art.js");
const show = require("../js/math-show.js");

function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const id = (step) => JSON.stringify(step);
// A child for whom the harder ones of every kind are open.
const GROWN = Object.fromEntries(clock.CLOCK_KEYS.flatMap((key) => ["a", "b", "c", "d"].map((name) => [`${key}:${name}`, 5])));
function many(key, fn, times = 300) {
  const { from = 1, to = 3 } = clock.CLOCKS.find((idea) => idea.key === key);
  const rng = seeded(12);
  math.LEVELS.filter((level) => level.id >= from && level.id <= to).forEach((level) => [false, true].forEach((grown) => {
    for (let i = 0; i < times; i += 1) {
      const m = math.maker(rng, grown ? GROWN : {});
      m.known = grown ? clock.CLOCK_KEYS : [];
      const teach = i % 8 === 0;
      fn(clock.make(key, m, level, teach), { level: level.id, teach, grown, count: teach ? 2 : level.cards });
    }
  }));
}
const right = (step) => step.options[Number(step.right)];
// Where the hands are drawn, [short, long] in degrees, read out of the picture.
function drawn(svg) {
  const turn = (color) => { const m = svg.match(new RegExp(`M0 0 L(-?[\\d.]+) (-?[\\d.]+)" stroke="${color}"`)); return ((Math.atan2(Number(m[1]), -Number(m[2])) * 180) / Math.PI + 360) % 360; };
  return [turn("#c9364f"), turn("#3f7fb0")];
}
const near = (a, b) => clock.handsApart(a, b) < 2.5;
const shows = (svg, h, min) => { const [short, long] = drawn(svg); return near(short, (h % 12) * 30 + min / 2) && near(long, min * 6); };

test("nothing of js/math-moves.js is taken away by a name that is there twice", () => {
  const base = require("../js/math-moves.js");
  const more = ["IDEAS", "KEYS", "make", "ask", "askText", "prompt", "answer", "miss", "show", "sayParts", "lines", "pics"];
  assert.deepEqual(Object.keys(base).filter((name) => base[name] !== clock[name]).sort(), more.sort());
  const drawnBefore = require("../js/math-moves-art.js");
  assert.deepEqual(Object.keys(drawnBefore).filter((name) => drawnBefore[name] !== art[name]).sort(), ["KINDS", "board", "idea", "scene", "spec"]);
  assert.equal(new Set(math.KEYS).size, math.KEYS.length);
  assert.equal(new Set(art.KINDS).size, art.KINDS.length);
});

test("長針短針: both hands are in one colour, one is plainly longer, and the card that is asked for is it", () => {
  const long = (svg) => Number(svg.match(/M0 0 V-([\d.]+)/)[1]);
  const asked = new Set();
  many("pointer", (step) => {
    asked.add(step.long);
    assert.equal(step.options.length, 2);
    const sizes = step.options.map((one) => long(art.spec(one)));
    assert.equal(sizes.indexOf(Math[step.long ? "max" : "min"](...sizes)), Number(step.right), id(step));
    assert.ok(Math.max(...sizes) > Math.min(...sizes) * 1.6);
    const pictures = art.board(step) + step.options.map(art.spec).join("");
    assert.ok(!/#c9364f|#3f7fb0/.test(pictures), "the colours of the other clocks would tell");
    assert.ok(clock.handsApart(...clock.handsAt({ h: step.h, min: 0 })) >= 60);
  });
  assert.equal(asked.size, 2);
});

test("找鬧鐘: one alarm clock shows it; on every other one a hand is at least two numbers away", () => {
  const seen = { 2: new Set(), 3: new Set() };
  many("alarm", (step, { level, teach, grown, count }) => {
    assert.equal(step.options.length, count, id(step));
    assert.deepEqual(step.options.map((one) => shows(art.spec(one), step.h, step.min)), step.options.map((_, i) => String(i) === step.right), id(step));
    step.options.forEach((a, i) => step.options.slice(i + 1).forEach((b) => assert.ok(Math.max(...clock.handsAt(a).map((turn, k) => clock.handsApart(turn, clock.handsAt(b)[k]))) >= 60, id([a, b]))));
    assert.ok(step.options.every((one) => one.h >= 1 && one.h <= 12 && clock.MINUTES.includes(one.min)), id(step));
    if (teach) return;
    assert.ok(step.h > step.options.length, "四點 while a card carries a 4 would mislead");
    if (!grown) assert.ok(level === 2 ? step.min % 30 === 0 : step.min === 30);
    seen[level].add(step.min);
  });
  assert.deepEqual([...seen[2]].sort((a, b) => a - b), [0, 30]);
  assert.deepEqual([...seen[3]].sort((a, b) => a - b), [5, 10, 15, 20, 25, 30, 35, 40, 45]);
  // TY's own example.
  assert.deepEqual(clock.ask({ key: "alarm", h: 5, min: 30 }), ["五點半的鬧鐘是哪一個？"]);
});

test("times with minutes: the hands stand well apart, and never five or ten to", () => {
  assert.equal(clock.FINE.length, 24);
  clock.FINE.forEach(([h, min]) => {
    assert.ok(clock.handsApart(...clock.handsAt({ h, min })) >= 45, `${h}:${min}`);
    assert.ok(min % 5 === 0 && min % 30 && min < 50, `${h}:${min}`);
  });
  clock.WHOLE.forEach(([h]) => assert.equal(clock.FINE.filter((time) => time[0] === h).length, 2));
});

test("輸入時間: the picture shows the time, the harder ones come later, and what is put in can be changed until it counts", () => {
  const minutes = { false: new Set(), true: new Set() };
  const hours = new Set();
  many("dial", (step, { teach, grown }) => {
    assert.ok(shows(art.board(step), step.h, step.min), id(step));
    assert.equal(step.right, `${step.h}:${String(step.min).padStart(2, "0")}`);
    if (!teach) { minutes[grown].add(step.min); hours.add(step.h); }
  });
  assert.deepEqual([...minutes.false].sort((a, b) => a - b), [0, 30]);
  assert.equal(minutes.true.size, 10);
  assert.equal(hours.size, 12);

  const { ENTRY } = clock;
  const step = { type: "dial", key: "dial", h: 5, min: 30, right: "5:30" };
  const put = (...values) => values.reduce((state, value) => ENTRY.put(step, state, value), ENTRY.start(step));
  assert.ok(!ENTRY.ready(step, put()) && !ENTRY.ready(step, put(5)));
  assert.equal(put(5).at, "min", "after the hour come the minutes");
  assert.ok(ENTRY.ready(step, put(5, 0)), "00 is something put in");
  assert.equal(ENTRY.valueOf(step, put(5, 30)), step.right);
  assert.equal(ENTRY.valueOf(step, put(5, 0)), "5:00");
  assert.equal(ENTRY.valueOf(step, put(6, 30, "h", 5)), step.right, "the hour changed afterwards");
  assert.equal(ENTRY.valueOf(step, put("min", 25, 5, "min", 30)), step.right, "the minutes first, then changed");
  assert.equal(put(6, 30, "h", 5).at, "h", "it stays where the child is changing something");
  // Said back: what was just put in, by the box it went into.
  assert.equal(ENTRY.echo(put(), 5), "五點。");
  assert.equal(ENTRY.echo(put(5), 5), "五分。");
  assert.equal(ENTRY.echo(put(5), 0), "整點。");
  // Every time that is asked can be put in, and nothing on the pad says which.
  const pad = (state) => [...art.entry(step, state).matchAll(/class="clk-key([^"]*)" data-act="mt-put" data-value="(\d+)"/g)];
  assert.deepEqual(pad(put()).map((m) => Number(m[2])), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(pad(put(5)).map((m) => Number(m[2])), clock.MINUTES);
  assert.ok(pad(put()).concat(pad(put(5))).every((m) => !m[1]));
});

test("排時鐘: all in one morning or one afternoon, no hour twice, one order, and not in order from the start", () => {
  const days = new Set();
  many("clocks", (step, { level, teach }) => {
    days.add(step.day);
    assert.equal(step.clocks.length, teach ? 2 : level + 1);
    const at = step.clocks.map(([h, min]) => h * 60 + min);
    assert.equal(new Set(step.clocks.map(([h]) => h)).size, step.clocks.length);
    assert.ok(step.clocks.every(([h]) => (step.day === "am" ? h >= 6 && h <= 11 : h >= 1 && h <= 5)), "none is at twelve, where the numbers begin again");
    const sorted = clock.orderOf(step).map((i) => at[i]);
    assert.ok(sorted.every((time, i) => !i || time > sorted[i - 1]), id(step));
    assert.ok(at.some((time, i) => i && time < at[i - 1]), id(step));
    if (!teach) assert.equal(step.clocks.filter(([, min]) => min === 30).length, level === 3 ? 2 : 0);
    assert.ok(clock.ask(step)[0].startsWith(step.day === "am" ? "早上的時鐘，從最早" : "下午的時鐘，從最早"), "it says what to go by");
    const cards = [...art.entry(step, { on: [] }).matchAll(/<button[^>]*clk-card[^]*?<\/button>/g)].map((m) => m[0]);
    cards.forEach((card, i) => assert.ok(shows(card, ...step.clocks[i])));
    // In the explanation they stand in their order.
    const row = art.scene(step, show.last(step, { answer: math.answerLines(step), show: [] }));
    const places = [...row.matchAll(/translate\(([\d.]+) 74\)"><circle[^]*?stroke="#c9364f"/g)].map((m) => [Number(m[1]), m[0]]).sort((a, b) => a[0] - b[0]);
    assert.equal(places.length, step.clocks.length);
  });
  assert.equal(days.size, 2);
  const { ENTRY } = clock;
  const step = { type: "clocks", key: "clocks", day: "am", clocks: [[9, 0], [7, 0], [11, 0]], right: "1,0,2" };
  const put = (...values) => values.reduce((state, value) => ENTRY.put(step, state, value), ENTRY.start(step));
  assert.deepEqual(put(0, 1, 0).on, [1], "a second tap takes it out again");
  assert.ok(!ENTRY.ready(step, put(1, 0)) && ENTRY.ready(step, put(1, 0, 2)));
  assert.equal(ENTRY.valueOf(step, put(0, 1, 0, 0, 2)), step.right);
  // TY, 2027-01-02: 「按完就送出 不然很容易誤按下一題的鈕」
  assert.deepEqual(ENTRY.ITSELF, ["clocks"]);
  assert.ok(!art.entry(step, put(1, 0, 2)).includes("mt-put-go") && art.entry({ type: "dial", key: "dial", h: 5, min: 0, right: "5:00" }, { h: 5, min: null, at: "min" }).includes("mt-put-go"));
});

test("過了多久: the first clock is where the story begins, and one card is the time between them", () => {
  const units = { false: new Set(), true: new Set() };
  many("lasts", (step, { teach, grown, count }) => {
    const minutes = ([h, min]) => (h % 12) * 60 + min;
    const between = (minutes(step.to) - minutes(step.from) + 720) % 720;
    assert.equal(between, step.unit === "min" ? step.n : step.n * 60, id(step));
    assert.equal(new Set(step.cards).size, count);
    assert.equal(step.cards.filter((card) => card === step.right).length, 1);
    assert.equal(step.right, String(step.n));
    // No clock with both hands in one place.
    assert.ok(step.from[0] !== 12 && step.to[0] !== 12);
    const [who, what, first, then, ask] = clock.TALES[step.story];
    assert.ok(step.unit === "min" ? /幾分鐘？$/.test(ask) : /幾個小時？$/.test(ask));
    assert.deepEqual(clock.ask(step), [first, then, ask]);
    assert.deepEqual(clock.sayParts(step), ["from", "to", "ask"]);
    // The clock that lights up first is the first one, and over it the story begins: who, then with what.
    const [one, two] = art.board(step).split('data-say="to"');
    assert.ok(one.includes('data-say="from"') && shows(one, ...step.from) && shows(two, ...step.to), id(step));
    assert.ok(one.indexOf(`/${who}.webp`) < one.indexOf(`/${what}.webp`) && two.indexOf(`/${what}.webp`) < two.indexOf(`/${who}.webp`));
    // The explanation goes from one to the other.
    assert.ok(shows(art.scene(step, { go: 0 }).split("<g transform=\"translate(160 103)\">")[1], ...step.from), id(step));
    assert.ok(shows(art.scene(step, { go: step.unit === "min" ? step.n / 5 : step.n }).split("<g transform=\"translate(160 103)\">")[1], ...step.to), id(step));
    units[grown].add(`${step.unit}${step.from[1] ? " half" : ""}${step.to[0] < step.from[0] ? " past twelve" : ""}`);
    if (teach) assert.equal(step.n, 2);
  });
  assert.deepEqual([...units.false], ["hour"]);
  assert.deepEqual([...units.true].sort(), ["hour", "hour half", "hour past twelve", "min"]);
});

test("the explanations end on the right time and say it", () => {
  ["alarm", "dial"].forEach((key) => many(key, (step) => {
    const says = { answer: math.answerLines(step), show: math.showLines(step) };
    const scene = art.scene(step, show.last(step, says));
    assert.ok(shows(scene, step.h, step.min), id(step));
    if (key === "dial") assert.ok(scene.includes(`>${step.h}</text></svg>`) || [...scene.matchAll(/>(\d+)<\/text>/g)].slice(-2).map((m) => m[1]).join(":") === step.right, id(step));
    const said = says.answer.join("");
    assert.ok(said.includes(clock.timeOf(step.h, step.min)), said);
  }, 80));
  assert.deepEqual(clock.answer({ key: "dial", h: 12, min: 25 }), ["短針過了十二，還沒到一，是十二點多。", "長針指著五，是二十五分。", "十二點二十五分。"]);
  assert.deepEqual(clock.answer({ key: "dial", h: 2, min: 30 }), ["短針過了二，還沒到三，是兩點多。", "長針指著六，是三十分。", "兩點三十分，就是兩點半。"]);
});

test("every line is recorded, every picture is there, the files are in order, and the kinds come at their levels", () => {
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  const known = new Set(clock.lines());
  clock.CLOCK_KEYS.forEach((key) => many(key, (step) => {
    [math.stepPrompt(step), math.answerLines(step), math.showLines(step), clock.miss(step), clock.ENTRY.HOW[step.type] || []].flat().forEach((line) => assert.ok(known.has(line) && clips[line], line));
  }));
  clock.WHOLE.forEach(([h]) => assert.ok(clips[clock.ENTRY.echo({ at: "h" }, h)]));
  clock.MINUTES.forEach((min) => assert.ok(clips[clock.ENTRY.echo({ at: "min" }, min)]));
  clock.pics().forEach((name) => assert.ok(fs.existsSync(path.join(__dirname, "../img/zhuyin", `${name}.webp`)), name));
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  ["js/math-moves.js", "js/math-clock.js", "js/math-games.js", "js/math.js", "js/math-moves-art.js", "js/math-clock-art.js", "js/math-show.js", "js/math-games-art.js"].reduce((before, file) => { assert.ok(html.indexOf(file) > html.indexOf(before), file); return file; });

  // 簡單: a round of its own, the two kinds shown and asked. Above it, only the kinds of that level.
  const first = math.makeRound(1, { deck: "time" }, seeded(3));
  assert.deepEqual(first.keys.filter((key) => !["wake", "follow", "shop"].includes(key)).sort(), ["clock", "pointer"]);
  assert.equal(math.doneLine(first), clock.CLOCK_LINES.doneTime);
  [2, 3].forEach((level) => {
    const rng = seeded(4);
    const seen = new Set();
    for (let i = 0; i < 400; i += 1) math.makeRound(level, { met: math.KEYS, known: math.KEYS }, rng).keys.forEach((key) => seen.add(key));
    assert.deepEqual(["pointer", "clock", "alarm", "clocks", "dial", "lasts"].filter((key) => seen.has(key)), level === 2 ? ["pointer", "clock", "alarm", "clocks"] : ["alarm", "clocks", "dial", "lasts"]);
  });
  // A child who has met everything else gets them in the very next rounds.
  const old = math.KEYS.filter((key) => !clock.CLOCK_KEYS.includes(key));
  assert.deepEqual(math.makeRound(3, { met: old, known: old }, seeded(5)).keys.filter((key) => clock.CLOCK_KEYS.includes(key)).length, 3);
});
