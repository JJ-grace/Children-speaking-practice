// The 60 困難 questions of 說一說 that use the 認識注音 pictures (content/batch-003.json).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const zhuyin = require("../js/zhuyin.js");
const { judgeExpression, normalizeHeard } = require("../js/judge.js");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "audio/manifest.json"), "utf8")).byText;
const hard = data.expression.filter((item) => item.id.startsWith("b3-tell-"));
const right = (id, said) => judgeExpression(data.expressionById[`b3-tell-${id}`], said).level === "got-it";

test("60 questions at 困難, each with a picture the app has and both lines recorded", () => {
  assert.equal(hard.length, 60);
  const names = new Set(zhuyin.WORDS.map((entry) => entry.word));
  hard.forEach((item) => {
    assert.equal(item.difficulty, 3, item.id);
    assert.ok(!item.picture, `${item.id} is picked with the hand-made questions`);
    assert.ok(fs.existsSync(path.join(root, "img", `${item.pic}.webp`)), item.pic);
    assert.ok(names.has(item.about), item.about);
    [item.speak, item.model].forEach((line) => assert.ok(manifest[line] && fs.existsSync(path.join(root, manifest[line])), line));
  });
  assert.equal(new Set(hard.map((item) => item.pic)).size, 60, "no picture twice");
  assert.equal(new Set(hard.map((item) => item.speak)).size, 60);
});

test("they take no 「這是什麼？」 question away", () => {
  const naming = data.expression.filter((item) => item.picture);
  assert.equal(naming.length, 1266);
  const keywords = new Set(data.expression.filter((item) => !hard.includes(item)).map((item) => item.keyword));
  hard.forEach((item) => assert.ok(!keywords.has(item.keyword), `${item.id}: ${item.keyword} is another question's answer`));
});

test("the model answer is right; repeating the question or 不知道 is not", () => {
  hard.forEach((item) => {
    assert.equal(judgeExpression(item, item.model).level, "got-it", item.id);
    [item.speak, "我不知道", "不知道", "不會", "不要", "好", "這個"].forEach((said) => {
      assert.equal(judgeExpression(item, said).level, "try", `${item.id}: ${said}`);
    });
    const asked = normalizeHeard(item.speak);
    [item.keyword].concat(item.accept).forEach((word) => assert.ok(!asked.includes(normalizeHeard(word)), `${item.id}: ${word} is in the question`));
  });
});

test("the many ways a child can say it", () => {
  const yes = {
    "ice-cream": ["不然會融化", "會變成水", "因為太熱了", "軟掉了", "要冰冰的"],
    "bike-helmet": ["跌倒會流血", "保護頭", "比較安全", "不然會撞到頭"],
    pot: ["很燙", "會燙燙", "手會痛痛", "因為很熱"],
    squirrel: ["冬天要吃", "怕被偷走", "肚子餓可以吃", "它要存起來"],
    balloon: ["破掉", "會爆炸", "碰一聲", "沒氣了", "嚇一跳"],
    plant: ["枯掉", "會死掉", "葉子黃黃的", "花會謝掉", "會渴"],
    flashlight: ["不亮了", "看不到", "要換電池"],
    key: ["進不去", "門打不開", "要按電鈴", "等媽媽回來"],
    seesaw: ["不會動", "翹不起來", "不能玩", "要找一個人"],
    blocks: ["會倒掉", "垮掉", "會搖搖的"],
    mosquito: ["癢癢的", "腫一包", "要擦藥"],
    elevator: ["走樓梯", "用走的", "爬上去"],
    bookshelf: ["叫爸爸拿", "請老師幫忙"],
    crying: ["抱抱", "跟他說不要哭", "問他怎麼了", "給他衛生紙"],
    letter: ["打電話", "去找阿嬤", "視訊", "叫爸爸載我去"],
    sun: ["喝水", "開冷氣", "去游泳", "吃冰"],
    "red-envelope": ["過年", "新年的時候"],
    turtle: ["殼裡面", "躲進龜殼"],
  };
  Object.keys(yes).forEach((id) => yes[id].forEach((said) => assert.ok(right(id, said), `${id}: ${said}`)));
  // As the recognizer may write it: another word with the same sound.
  [["pot", "很湯"], ["mosquito", "會養養的"], ["blocks", "會到下來"], ["shoelace", "會採到"], ["washing", "賽衣服"], ["pencil", "消鉛筆"], ["toilet", "衝水"]]
    .forEach(([id, said]) => assert.ok(right(id, said), `${id}: ${said}`));
});

test("the opposite, or something unsafe, does not count", () => {
  [["balloon", "不會破"], ["mosquito", "不會癢"], ["seeds", "種子不會長"], ["sandcastle", "沙堡不會壞"], ["polar-bear", "因為牠沒有毛"],
    ["bread", "麵包不會壞掉"], ["toilet", "不用洗手"], ["stairs", "邊跑邊跳"], ["stairs", "用跑的"], ["bookshelf", "爬上去"], ["hide", "冰箱"], ["hide", "洗衣機"], ["crying", "笑他"]]
    .forEach(([id, said]) => assert.ok(!right(id, said), `${id}: ${said}`));
  assert.ok(right("balloon", "不會飛了，因為破掉了"));
});

test("a 說一說 question does not come back while others wait, though the record keeps only a week", () => {
  const history = require("../js/history.js");
  const start = Date.UTC(2027, 0, 1, 2);
  [1, 2].forEach((rounds) => {
    let rows = [];
    const times = {};
    const asked = [];
    for (let day = 0; asked.length < 90 && day < 120; day += 1) {
      const now = start + day * 86400000;
      const date = new Date(now + 28800000).toISOString().slice(0, 10);
      let plan = null;
      for (let round = 0; round < rounds; round += 1) {
        const options = Object.assign({ profileId: `kid${rounds}`, level: 3, speakLevel: 3, recentIds: daily.recentIds(rows) }, daily.withOlder(daily.historyInfo(rows), times));
        plan = round ? daily.nextRound(plan, data, options) : daily.makePractice(date, data, options);
        plan.tasks.filter((task) => task.kind !== "story" && task.kind !== "game").forEach((task) => task.itemIds.forEach((id, i) => {
          const at = now + round * 3600000 + asked.length * 1000 + i;
          if (task.kind === "expression") { asked.push(id); times[id] = at / 1000; }
          rows.unshift({ id: `${day}-${round}-${task.id}-${i}`, at: new Date(at).toISOString(), date, itemId: id, area: task.kind, level: "got-it", difficulty: 3 });
        }));
        rows = history.keep(rows, now);
      }
    }
    assert.ok(new Set(asked.slice(0, 90)).size === 90, `${rounds} rounds a day: ${new Set(asked.slice(0, 90)).size} of 90`);
  });
  assert.deepEqual(daily.withOlder({ seenRank: { a: 0, b: 3 }, missedIds: ["a"] }, { a: 9, c: 5, d: 7 }), { seenRank: { a: 0, b: 3, d: 4, c: 5 }, missedIds: ["a"] });
  const app = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
  assert.match(app, /expression: "tell"[^\n]*\n[^\n]*!item\.picture[^\n]*\n[^\n]*\n\s*notePlayed\(list, \[item\.id\]\)/);
  assert.match(app, /withOlder\(daily\.historyInfo\(history\), [^\n]*playedTimes\("tell"\)/);
});

test("the picture is not also asked as 「這是什麼？」 on the same day, nor the other way round", () => {
  let met = 0;
  for (let child = 0; child < 60; child += 1) {
    const profileId = `kid${child}`;
    let plan = daily.makePractice("2027-01-04", data, { profileId, level: 3 });
    const days = [plan];
    for (let round = 1; round < 4; round += 1) {
      plan = daily.nextRound(plan, data, { profileId, level: 3 });
      days.push(plan);
    }
    const asked = days.flatMap((day) => day.tasks.find((task) => task.id === "tell").itemIds).map((id) => data.expressionById[id]);
    const about = asked.map((item) => item.about).filter(Boolean);
    met += about.length;
    asked.filter((item) => item.picture).forEach((item) => assert.ok(!about.includes(item.keyword), `${profileId}: ${item.keyword}`));
  }
  assert.ok(met > 60, `the new questions come up (${met})`);
});
