// The 100 困難 sentences of 跟波波說 that use the 認識注音 pictures (content/batch-004.json).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const daily = require("../js/daily.js");
const zhuyin = require("../js/zhuyin.js");
const slow = require("../js/slow.js");
const patterns = globalThis.BOBO.patterns;
const { judgeWord, normalizeHeard, absorbWords, wordZhuyin } = require("../js/judge.js");

absorbWords(data.words); // as js/app.js does when it starts
const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "audio/manifest.json"), "utf8")).byText;
const all = data.words.filter((word) => word.sentence);
const mine = all.filter((word) => word.id.startsWith("b4-sent-"));
const hear = (pic, said) => judgeWord(data.wordsById[`b4-sent-${pic}`], said, { lexicon: data.lexicon });

test("100 sentences at 困難, each with its own picture and recorded", () => {
  assert.equal(mine.length, 100);
  assert.equal(all.length, 192);
  const names = new Set(zhuyin.WORDS.map((entry) => entry.word));
  mine.forEach((word) => {
    assert.equal(word.difficulty, 3, word.id);
    assert.ok(!word.picture, `${word.id} is picked with the other sentences`);
    assert.ok(fs.existsSync(path.join(root, "img", `${word.pic}.webp`)), word.pic);
    assert.ok(names.has(word.about), word.about);
    [word.text, `跟我說：${word.text}`].concat(slow.parts(word))
      .forEach((line) => assert.ok(manifest[line] && fs.existsSync(path.join(root, manifest[line])), line));
  });
  assert.equal(new Set(mine.map((word) => word.pic)).size, 100, "no picture twice");
  assert.equal(new Set(all.map((word) => normalizeHeard(word.text))).size, 192, "no sentence twice");
});

test("8 to 12 syllables in one or two clauses, and the practised sound is in it", () => {
  mine.forEach((word) => {
    assert.ok(word.syllables.length >= 8 && word.syllables.length <= 12, word.text);
    assert.equal(word.syllables.map((syl) => syl.ch).join(""), word.text.replace(/[，。？]/g, ""), word.text);
    assert.ok(word.text.split("，").length <= 2, word.text);
    assert.match(word.text, /[。？]$/);
    const sound = patterns.focuses.find((row) => row.id === word.focus);
    assert.ok(sound, word.focus);
    const has = word.focus === "nasal" ? word.syllables.filter((syl) => /[ㄣㄥ]$/.test(syl.f)).length >= 2
      : word.focus === "tone" ? word.syllables.some((syl) => syl.f.startsWith("ㄩ")) : word.syllables.some((syl) => syl.i === sound.name);
    assert.ok(has, `${word.text}: ${sound.name}`);
  });
});

test("every sound a parent can pick got 5 or 6, so none has fewer than 7 sentences now", () => {
  patterns.focuses.forEach((sound) => {
    const count = mine.filter((word) => word.focus === sound.id).length;
    assert.ok(count === 5 || count === 6, `${sound.id}: ${count}`);
    assert.ok(all.filter((word) => word.focus === sound.id).length >= 7, sound.id);
  });
});

test("characters with more than one reading have the one the sentence needs", () => {
  const read = (pic) => wordZhuyin(data.wordsById[`b4-sent-${pic}`]).replace(/　/g, " ");
  assert.match(read("broom"), /ㄙㄠˋ ㄅㄚˇ .*ㄙㄠˇ ㄍㄢ ㄐㄧㄥˋ$/);
  assert.match(read("guitar"), /ㄊㄢˊ ㄐㄧˊ ㄊㄚ ㄐㄧㄠ ㄨㄛˇ/);
  assert.match(read("ruler"), /ㄔㄤˊ ㄔㄤˊ/);
  assert.match(read("hedgehog"), /ㄅㄟˋ ㄕㄤˋ/);
  assert.match(read("rainbow"), /ㄐㄧˇ ㄓㄨㄥˇ/);
  assert.match(read("farmer"), /ㄓㄨㄥˋ ㄘㄞˋ/);
  assert.match(read("windmill"), /ㄓㄨㄢˋ ㄑㄧˇ/);
  assert.match(read("king"), /ㄏㄨㄤˊ ㄍㄨㄢ$/);
});

test("said right counts, also as the phone may write it", () => {
  mine.forEach((word) => assert.equal(judgeWord(word, word.text.replace(/[，。？]/g, "")).level, "got-it", word.text));
  const heard = {
    origami: ["我會折紙折一隻紙鶴", "我會折紙折一只紙鶴", "我會摺紙摺1隻紙鶴"],
    swing: ["妹妹盪秋千我來輕輕推", "妹妹蕩鞦韆我來輕輕推"],
    tricycle: ["妹妹3歲會騎三輪車了", "妹妹3歲會騎3輪車了"],
    "bird-nest": ["鳥巢裡有3顆鳥蛋"],
    mandarin: ["姊姊剝了一顆橘子給我", "姊姊剝了1顆桔子給我"],
    ship: ["大船冒著菸開出去了", "大船冒著煙開出去"],
    "water-truck": ["撒水車開過去把路撒濕了", "灑水車開過去把路灑溼了"],
    strawberry: ["我們去草莓園踩草莓"],
    dino: ["恐龍寶寶好可愛笑瞇瞇的"],
    dolphin: ["海豚從海裡跳出來好利害"],
    basketball: ["哥哥把籃球丟進籃筐"],
    clay: ["我用粘土捏一隻小鳥", "我用黏土捏一支小鳥"],
    snail: ["蝸牛爬的好慢我等他過來"],
    shadow: ["影子跟著我我停他也停"],
    "bamboo-copter": ["竹蜻蜓轉呀轉飛起來了"],
    popsicle: ["冰棒冰冰的吃的好高興"],
  };
  Object.keys(heard).forEach((pic) => heard[pic].forEach((said) => assert.equal(hear(pic, said).level, "got-it", said)));
});

test("only half of it, or a slip on the practised sound, does not count", () => {
  mine.filter((word) => word.text.includes("，")).forEach((word) => word.text.replace(/[。？]/, "").split("，").forEach((half) => {
    assert.notEqual(judgeWord(word, half).level, "got-it", `${word.text}: ${half}`);
  }));
  [["lion", "司子大吼一聲嚇我一跳"], ["hot-dog", "樂狗樂樂的我要吹一吹"], ["drum", "的的打鼓打得好高興"]]
    .forEach(([pic, said]) => assert.notEqual(hear(pic, said).level, "got-it", said));
});

test("after a miss the friend says the sentence from its own recording, a question too", () => {
  mine.forEach((word) => {
    const { child } = judgeWord(word, word.text.slice(0, 3));
    assert.ok(child.endsWith(word.text), child);
  });
});

test("a sentence does not come back while others wait, though the record keeps only a week", () => {
  const history = require("../js/history.js");
  const start = Date.UTC(2027, 0, 1, 2);
  [1, 2].forEach((rounds) => {
    let rows = [];
    const times = {};
    const said = [];
    for (let day = 0; said.length < 160 && day < 120; day += 1) {
      const now = start + day * 86400000;
      const date = new Date(now + 28800000).toISOString().slice(0, 10);
      let plan = null;
      for (let round = 0; round < rounds; round += 1) {
        const options = Object.assign({ profileId: `kid${rounds}`, level: 3, speakLevel: 3, recentIds: daily.recentIds(rows) }, daily.withOlder(daily.historyInfo(rows), times));
        plan = round ? daily.nextRound(plan, data, options) : daily.makePractice(date, data, options);
        plan.tasks.filter((task) => task.kind === "articulation").forEach((task) => task.itemIds.forEach((id, i) => {
          const at = now + round * 3600000 + said.length * 1000 + i;
          assert.ok(data.wordsById[id].sentence, id);
          said.push(id);
          times[id] = at / 1000;
          rows.unshift({ id: `${day}-${round}-${task.id}-${i}`, at: new Date(at).toISOString(), date, itemId: id, area: task.kind, level: "got-it", difficulty: 3 });
        }));
        rows = history.keep(rows, now);
      }
    }
    assert.equal(new Set(said.slice(0, 160)).size, 160, `${rounds} rounds a day`);
  });
  const app = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
  assert.match(app, /articulation: "say"/);
  assert.match(app, /Object\.assign\(\{\}, playedTimes\("tell"\), playedTimes\("say"\)\)/);
  assert.ok(require("../js/played.js").LISTS.includes("say"));
});

test("the word in the picture is not asked as well on the same day", () => {
  const answer = (id) => {
    const word = data.wordsById[id];
    const find = data.comprehensionById[id];
    const tell = data.expressionById[id];
    if (word) return word.about || word.text;
    if (find) return find.choices.find((choice) => choice.ok).name;
    return tell.about || tell.keyword;
  };
  let met = 0;
  for (let child = 0; child < 60; child += 1) {
    [{ level: 3 }, { level: 1, speakLevel: 3 }].forEach((level) => {
      const options = Object.assign({ profileId: `kid${child}` }, level);
      let plan = daily.makePractice("2027-01-04", data, options);
      const ids = plan.tasks.filter((task) => task.kind !== "story" && task.kind !== "game").flatMap((task) => task.itemIds);
      plan = daily.nextRound(plan, data, options);
      ids.push(...plan.tasks.filter((task) => task.kind !== "story" && task.kind !== "game").flatMap((task) => task.itemIds));
      const abouts = ids.filter((id) => id.startsWith("b4-sent-")).map(answer);
      met += abouts.length;
      abouts.forEach((name) => assert.equal(ids.filter((id) => answer(id) === name).length, 1, `kid${child}: ${name}`));
    });
  }
  assert.ok(met > 100, `the new sentences come up (${met})`);
});
