const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../js/data.js");
const { makePractice, weekKey, formatTaipei, practiceLevel, nextRound } = require("../js/daily.js");

test("a day is six short tasks: eight items, one story and one small game", () => {
  const plan = makePractice("2026-12-16", data);
  assert.equal(plan.tasks.length, 6);
  const talk = plan.tasks.filter((task) => task.kind !== "game");
  assert.deepEqual(talk.map((task) => task.kind), [
    "articulation",
    "comprehension",
    "expression",
    "story",
    "articulation",
  ]);
  const items = plan.tasks.filter((task) => task.kind !== "story" && task.kind !== "game");
  const count = items.reduce((sum, task) => sum + task.itemIds.length, 0);
  assert.equal(count, 8);
  items.forEach((task) => assert.equal(task.itemIds.length, 2));
  const story = talk[3];
  assert.equal(story.itemIds.length, 1);
  assert.ok(data.pictureStoriesById[story.itemIds[0]] || data.listenStoriesById[story.itemIds[0]]);
  assert.match(story.title, /^(看圖說故事|聽故事再說)$/);
  const ids = plan.tasks.flatMap((task) => task.itemIds);
  assert.equal(new Set(ids).size, ids.length);
});

test("the small game comes once a round, somewhere between the first and the last task (TY: 小遊戲也隨機放到練習說話中)", () => {
  const daily = require("../js/daily.js");
  const places = new Set();
  const games = new Set();
  for (let day = 1; day <= 28; day += 1) {
    for (const profileId of ["an", "bo"]) {
      let plan = makePractice(`2027-02-${String(day).padStart(2, "0")}`, data, { profileId });
      for (let round = 0; round < 2; round += 1) {
        const at = plan.tasks.findIndex((task) => task.kind === "game");
        const game = plan.tasks[at];
        assert.equal(plan.tasks.filter((task) => task.kind === "game").length, 1);
        assert.ok(at >= 1 && at <= plan.tasks.length - 2, `game at ${at}`);
        assert.equal(plan.tasks[0].id, "say1");
        assert.equal(plan.tasks[plan.tasks.length - 1].id, "say2");
        assert.equal(game.title, "小遊戲");
        assert.equal(game.itemIds.length, 1);
        assert.ok(daily.gameName(game.itemIds[0]), game.itemIds[0]);
        places.add(at);
        games.add(game.itemIds[0]);
        // No task has an opening line: each starts with its question (TY, 2026-12-24).
        plan.tasks.forEach((task) => assert.equal(task.speak, undefined, task.id));
        plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
        plan = nextRound(plan, data, { profileId });
      }
    }
  }
  assert.deepEqual(Array.from(places).sort(), [1, 2, 3, 4]);
  assert.deepEqual(Array.from(games).sort(), ["jump", "listen", "match", "mole"]);
});

test("the small games' rules and the hello lines are recorded and short", () => {
  const manifest = require("../audio/manifest.json").byText;
  const pets = require("../js/pets.js");
  const data = require("../js/data.js");
  const store = require("fs").readFileSync(require("path").join(__dirname, "..", "js", "store.js"), "utf8");
  assert.deepEqual(Object.keys(pets.gameStart).sort(), ["jump", "listen", "match", "mole"]);
  Object.values(pets.gameStart).concat(pets.MATCH_CUE, pets.lines.helloGeneric, "我是波波。我們來玩！")
    .concat(pets.pets.map((pet) => pets.helloLine(pet.name, false)))
    .forEach((line) => {
      assert.ok(manifest[line], line);
      assert.ok(Array.from(line).length <= 14, line);
      assert.doesNotMatch(line, /小任務/);
    });
  // 說對就跳 asks 「跟我說：…」, so every word it can pick needs that recording.
  data.words.filter((word) => !word.sentence).forEach((word) => assert.ok(manifest[`跟我說：${word.text}`], word.text));
  assert.match(store, /gamesKnown: Array\.isArray/);
  assert.match(require("fs").readFileSync(require("path").join(__dirname, "..", "js", "sync.js"), "utf8"), /META_LISTS = \[[^\]]*"gamesKnown"/);
});

test("nothing still says an opening line before a question (TY, 2026-12-24: 語音可以直接出題, 其他單元也這樣改)", () => {
  const manifest = require("../audio/manifest.json").byText;
  const left = Object.keys(manifest).filter((line) => /小任務。.|準備好了?，?就|^我們來學|^我們來認識|^我們來玩.+。.|^這次.*混著玩|說給波波聽。$/.test(line));
  // 按下麥克風… is said only when the phone cannot listen by itself; 再按一次… after silence.
  assert.deepEqual(left.filter((line) => !/^按下麥克風|再按一次/.test(line)), []);
});

test("each day and each child gets a different set", () => {
  const wednesday = makePractice("2026-12-16", data, { profileId: "an" });
  const thursday = makePractice("2026-12-17", data, { profileId: "an" });
  const other = makePractice("2026-12-16", data, { profileId: "bo" });
  assert.equal(weekKey("2026-12-16"), weekKey("2026-12-17"));
  assert.notDeepEqual(
    wednesday.tasks.map((task) => task.itemIds),
    thursday.tasks.map((task) => task.itemIds),
  );
  assert.notDeepEqual(
    wednesday.tasks.map((task) => task.itemIds),
    other.tasks.map((task) => task.itemIds),
  );
  const again = makePractice("2026-12-16", data, { profileId: "an" });
  assert.deepEqual(wednesday, again);
});

test("each week includes one Taiwan vocabulary word", () => {
  ["2026-12-16", "2026-12-21", "2026-12-28"].forEach((date) => {
    const plan = makePractice(date, data);
    const ids = plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds);
    const taiwan = ids.filter((id) => data.wordsById[id].taiwan);
    assert.equal(taiwan.length, 1);
  });
});

test("recent words are left out and another round uses different items", () => {
  // Level 1 only draws difficulty-1 words, so keep the last eight of those fresh, from the
  // hand-made bank and from the 認識注音 picture words.
  const easy = (picture) => data.words.filter((word) => (word.difficulty || 1) === 1 && Boolean(word.picture) === picture)
    .map((word) => word.id).slice(-8);
  const keep = new Set(easy(false).concat(easy(true)));
  const recent = data.words.map((word) => word.id).filter((id) => !keep.has(id));
  const plan = makePractice("2026-12-16", data, { profileId: "an", recentIds: recent, level: 1 });
  plan.tasks.filter((task) => task.kind === "articulation").flatMap((task) => task.itemIds).forEach((id) => {
    assert.ok(keep.has(id), id);
  });
  // The game is one of three, so it may be the same game again; only the items are checked.
  const asked = (p) => p.tasks.filter((task) => task.kind !== "game").map((task) => task.itemIds);
  const extra = nextRound(plan, data, { profileId: "an", level: 1, recentIds: recent });
  assert.equal(extra.round, 1);
  assert.equal(extra.extra, true);
  assert.notDeepEqual(asked(plan), asked(extra));
  const used = new Set(asked(plan).flat());
  asked(extra).flat().forEach((id) => assert.equal(used.has(id), false, id));
});

test("enough successes raise the difficulty for the next set", () => {
  const easy = data.words.find((word) => (word.difficulty || 1) === 1);
  const history = Array.from({ length: 6 }, () => ({
    area: "articulation",
    level: "got-it",
    itemId: easy.id,
    difficulty: 1,
  }));
  assert.equal(practiceLevel(history.slice(0, 5), data), 1);
  assert.equal(practiceLevel(history, data), 2);
  const harder = makePractice("2026-12-16", data, { profileId: "lv", level: practiceLevel(history, data) });
  assert.equal(harder.level, 2);
});

test("the same date is stable and Taipei dates format as YYYY-MM-DD", () => {
  const a = makePractice("2026-12-16", data);
  const b = makePractice("2026-12-16", data);
  assert.deepEqual(a, b);
  assert.equal(formatTaipei(new Date("2026-12-16T16:00:00Z")), "2026-12-17");
  assert.equal(formatTaipei(new Date("2026-12-16T15:00:00Z")), "2026-12-16");
});

test("a day never asks the same answer twice, across 4 rounds (TY: 題目會一直重複)", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const key = (id) => {
    if (D.wordsById[id]) return D.wordsById[id].text;
    const c = D.comprehensionById[id];
    if (c) return (c.choices.find((x) => x.ok) || {}).name;
    return D.expressionById[id].keyword;
  };
  for (let day = 1; day <= 14; day += 1) {
    for (const opts of [{ level: 1 }, { level: 2 }, { level: 3 }, { level: 1, speakLevel: 3, listenLevel: 1 }]) {
      let plan = d.makePractice(`2027-03-${String(day).padStart(2, "0")}`, D, Object.assign({ profileId: "k" }, opts));
      plan.usedIds = plan.tasks.flatMap((t) => t.itemIds);
      const seen = new Map();
      for (let r = 0; r < 4; r += 1) {
        plan.tasks.filter((t) => t.kind !== "story" && t.kind !== "game").flatMap((t) => t.itemIds).forEach((id) => {
          const k = key(id);
          assert.ok(!seen.has(k) || seen.get(k) === id, `${k} twice on day ${day} (${seen.get(k)}, ${id})`);
          seen.set(k, id);
        });
        plan = d.nextRound(plan, D, opts);
      }
    }
  }
});

test("items never asked come before ones asked lately, and a missed one comes back", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const first = d.makePractice("2027-04-01", D, { profileId: "k", level: 1 });
  const asked = first.tasks.flatMap((t) => t.itemIds);
  const history = asked.map((itemId, i) => ({ itemId, level: i === 0 ? "try" : "got-it" }));
  const next = d.makePractice("2027-04-02", D, Object.assign({ profileId: "k", level: 1, recentIds: d.recentIds(history) }, d.historyInfo(history)));
  const ids = next.tasks.flatMap((t) => t.itemIds);
  assert.ok(ids.includes(asked[0]), "the item answered with a try comes back the next day");
  assert.equal(ids.filter((id) => asked.includes(id) && id !== asked[0]).length, 0, "nothing else from yesterday");
});

test("困難 says one or two whole sentences, 中等 words and short sentences, 簡單 single words", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const say = (speakLevel) => {
    const plan = d.makePractice("2027-06-01", D, { profileId: "k", level: 1, speakLevel });
    return plan.tasks.filter((t) => t.kind === "articulation").flatMap((t) => t.itemIds).map((id) => D.wordsById[id]);
  };
  say(3).forEach((word) => {
    assert.ok(word.sentence, word.text);
    assert.ok(word.syllables.length >= 7, word.text);
  });
  say(2).forEach((word) => assert.ok(!word.sentence && word.difficulty === 2, word.text));
  say(1).forEach((word) => assert.equal(word.difficulty, 1, word.text));
  const hard = d.makePractice("2027-06-01", D, { profileId: "k", level: 1, speakLevel: 3 });
  hard.tasks[0].itemIds.forEach((id) => assert.ok(D.wordsById[id].sentence, id));
  // No short sentence about the heat is left among the whole sentences (TY: 天氣好熱 我就聽了好幾次).
  assert.ok(!D.words.some((word) => word.sentence && /好熱/.test(word.text)));
});

test("two rounds a day for a week never repeat an item, at every level (TY: 是不是題目不夠多)", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  const settings = [{ level: 1 }, { level: 2 }, { level: 3 }, { level: 1, speakLevel: 1 }, { level: 1, speakLevel: 2 },
    { level: 1, speakLevel: 3 }, { level: 1, listenLevel: 1 }, { level: 1, listenLevel: 2 }, { level: 1, listenLevel: 3 },
    { level: 1, listenLevel: 4 }];
  settings.forEach((base) => {
    const history = [];
    const seen = new Set();
    for (let day = 1; day <= 7; day += 1) {
      const date = `2027-07-${String(day).padStart(2, "0")}`;
      const opts = () => Object.assign({ profileId: "w", recentIds: d.recentIds(history) }, d.historyInfo(history), base);
      let plan = d.makePractice(date, D, opts());
      for (let round = 0; round < 2; round += 1) {
        // Stories take turns on their own (see the story test below); the game is one of three.
        plan.tasks.filter((task) => task.kind !== "story" && task.kind !== "game").forEach((task) => task.itemIds.forEach((id) => {
          const key = `${task.kind}|${id}`;
          assert.ok(!seen.has(key), `${JSON.stringify(base)}: ${key} again on day ${day}`);
          seen.add(key);
          history.unshift({ itemId: id, level: "got-it" });
        }));
        plan.usedIds = (plan.usedIds || []).concat(plan.tasks.flatMap((task) => task.itemIds));
        plan = d.nextRound(plan, D, opts());
      }
    }
  });
});

test("one story a day: none comes back within a week at any level, and a second round gets another", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  [{}, { speakLevel: 1 }, { speakLevel: 2 }, { speakLevel: 3 }, { level: 2 }, { level: 3 }].forEach((base) => {
    ["a", "b", ""].forEach((profileId) => {
      const seen = [];
      for (let day = 1; day <= 7; day += 1) {
        const date = `2027-08-${String(day).padStart(2, "0")}`;
        const plan = d.makePractice(date, D, Object.assign({ profileId }, base));
        const story = plan.tasks.find((task) => task.kind === "story").itemIds[0];
        assert.ok(!seen.includes(story), `${JSON.stringify(base)} ${profileId}: ${story} again on day ${day}`);
        seen.push(story);
        plan.usedIds = plan.tasks.flatMap((task) => task.itemIds);
        const again = d.nextRound(plan, D, base);
        const second = again.tasks.find((task) => task.kind === "story").itemIds[0];
        assert.notEqual(second, story, `${date}: the second round tells another story`);
      }
    });
  });
});

test("the story pool matches the speaking level: picture and listen stories of that difficulty", () => {
  const D = require("../js/data.js");
  const d = require("../js/daily.js");
  [1, 2, 3].forEach((level) => {
    const pool = d.storyPool(D, level);
    const pics = pool.filter((story) => story.kind === "picture");
    assert.ok(pics.length >= 6);
    pool.forEach((story) => assert.equal(story.difficulty, level, story.id));
    assert.ok(pool.filter((story) => story.kind === "listen").length >= 6);
    assert.ok(pool.length >= 8, "more stories than days in a week");
  });
});

test("a five-task day that was already started is kept; an untouched one gets the game", () => {
  const { loadToday } = require("../js/daily.js");
  const now = new Date("2027-02-03T02:00:00Z");
  const old = makePractice("2027-02-03", data, { profileId: "an" });
  const five = Object.assign({}, old, { tasks: old.tasks.filter((task) => task.kind !== "game") });
  five.tasks[0] = Object.assign({}, five.tasks[0], { done: true, cursor: 2 });
  let saved = five;
  const store = { loadHistory: () => [], loadDaily: () => saved, saveDaily: (plan) => { saved = plan; } };
  assert.equal(loadToday(data, store, now, { profileId: "an" }).tasks.length, 5);
  saved = Object.assign({}, five, { tasks: five.tasks.map((task) => Object.assign({}, task, { done: false, cursor: 0 })) });
  assert.equal(loadToday(data, store, now, { profileId: "an" }).tasks.length, 6);
});
