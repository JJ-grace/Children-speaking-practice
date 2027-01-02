const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const taigi = require("../js/taigi.js");

const repo = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(repo, "audio", "manifest.json"), "utf8"));
const seq = (values) => { let i = 0; return () => values[i++ % values.length]; };
const all = () => taigi.DECK_ORDER.flatMap((id) => taigi.DECKS[id].items);

test("學台語 has 水果, 動物, 家人 and 數字, each card with a drawn picture (TY: 新增台語學習)", () => {
  assert.deepEqual(taigi.DECK_ORDER.slice(0, 15), ["fruits", "animals", "family", "numbers", "moods", "opposites", "feels", "body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"]);
  assert.ok(taigi.FRUITS.length >= 7 && taigi.ANIMALS.length >= 10 && taigi.FAMILY.length === 4);
  // TY: 「學英文 加上數字1-10的英文 台語也是」: 1 to 10, said the way one counts.
  assert.deepEqual(taigi.NUMBERS.map((row) => row.hua), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
  assert.deepEqual(taigi.NUMBERS.map((row) => row.zh), ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"]);
  assert.equal(taigi.DECKS.fruits.items.find((row) => row.key === "檨仔").zh, "芒果");
  assert.deepEqual(taigi.NUMBERS.map((row) => row.lo), ["it", "jī", "sann", "sì", "gōo", "la̍k", "tshit", "peh", "káu", "tsa̍p"]);
  all().forEach((row) => {
    assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic);
    assert.ok(row.lo && row.hua, row.key);
  });
  // 家人 is four portraits, so a child picks by who it is, not by the picture's style.
  assert.deepEqual(taigi.FAMILY.map((row) => row.pic), ["grandpa", "granny", "dad", "mom"]);
});

test("every 台語 word is the MOE dictionary's own recording, played quieter instead of re-levelled (CC BY-ND)", () => {
  const clips = taigi.taigiClips();
  assert.equal(clips.length, all().length);
  clips.forEach((clip) => {
    assert.ok(clip.text.startsWith("tw:"));
    assert.equal(manifest.byText[clip.text], clip.src);
    assert.ok(fs.existsSync(path.join(repo, clip.src)), clip.src);
    const gain = manifest.gain[clip.src];
    assert.ok(gain > 0.2 && gain < 1, `${clip.src} gain ${gain}`);
  });
  const readme = fs.readFileSync(path.join(repo, "audio", "taigi", "README.md"), "utf8");
  assert.match(readme, /CC BY-ND 3\.0/);
  assert.match(taigi.CREDIT, /教育部《臺灣台語常用詞辭典》/);
  const speech = fs.readFileSync(path.join(repo, "js", "speech.js"), "utf8");
  assert.match(speech, /function clipGain/);
  assert.match(speech, /startsWith\("tw:"\)\) return rest\(\)/, "a 台語 word is never read by the Mandarin voice");
});

test("every Chinese line 學台語 says is recorded in HsiaoChen", () => {
  taigi.lines().forEach((line) => {
    assert.ok(!line.startsWith("tw:"));
    const file = manifest.byText[line];
    assert.ok(file && file.startsWith("audio/clips/") && fs.existsSync(path.join(repo, file)), `recorded: ${line}`);
  });
});

test("rounds take turns: 水果, then 動物, then 家人; three new cards in list order", () => {
  let p = taigi.cleanProgress(null);
  const r1 = taigi.pickRound(p, seq([0.3]));
  assert.deepEqual(r1, { deck: "fruits", keys: ["弓蕉", "蘋果", "西瓜"], fresh: 3 });
  p = taigi.finishRound(p, r1);
  assert.equal(p.next, "animals");
  const r2 = taigi.pickRound(p, seq([0.3]));
  assert.deepEqual(r2.keys, ["狗", "貓", "雞"]);
  p = taigi.finishRound(p, r2);
  assert.equal(taigi.pickRound(p, seq([0.3])).deck, "family");
  p = taigi.finishRound(p, taigi.pickRound(p, seq([0.3])));
  assert.equal(p.next, "numbers");
  assert.deepEqual(taigi.pickRound(p, seq([0.3])).keys, ["一", "二", "三"]);
  p = taigi.finishRound(p, taigi.pickRound(p, seq([0.3])));
  assert.equal(p.next, "moods");
  assert.deepEqual(taigi.pickRound(p, seq([0.3])).keys, ["歡喜", "傷心", "受氣"]);
  p = taigi.finishRound(p, taigi.pickRound(p, seq([0.3])));
  assert.deepEqual(taigi.pickRound(p, seq([0.3])), { deck: "opposites", keys: ["大", "細", "懸", "低"], fresh: 4 }, "相反詞 come in whole pairs, two a round");
  p = taigi.finishRound(p, taigi.pickRound(p, seq([0.3])));
  assert.equal(p.next, "feels");
  p = taigi.finishRound(p, taigi.pickRound(p, seq([0.3])));
  assert.equal(p.next, "body");
  assert.deepEqual(taigi.pickRound(p, seq([0.3])).keys, ["頭毛", "目睭", "鼻"]);
  ["body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"].forEach((deck) => {
    const round = taigi.pickRound(p, seq([0.3]));
    assert.equal(round.deck, deck);
    p = taigi.finishRound(p, round);
  });
  assert.equal(p.next, "veg");
  taigi.DECK_ORDER.slice(15).forEach((deck) => { p = taigi.finishRound(p, taigi.pickRound(p, seq([0.3]))); });
  assert.equal(p.next, "fruits");
});

test("8 more decks (TY: 「台語的題目好少」「全部 8 組」): 61 words, each with a picture and its own recording", () => {
  const added = ["body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"].flatMap((id) => taigi.DECKS[id].items);
  assert.equal(added.length, 61);
  assert.equal(all().length, 363);
  added.forEach((row) => {
    assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic);
    assert.ok(fs.existsSync(path.join(repo, "audio", "taigi", `${row.audio}.mp3`)), row.key);
    assert.ok(manifest.gain[`audio/taigi/${row.audio}.mp3`] > 0, `gain ${row.key}`);
    assert.ok(row.zh && row.lo && !/[【】\/]/.test(row.lo), row.key);
  });
  // The everyday (白話) readings, not the reading-style ones.
  const lo = (key) => all().find((row) => row.key === key).lo;
  assert.equal(lo("門"), "mn̂g");
  assert.equal(lo("山"), "suann");
  assert.equal(lo("花"), "hue");
  const keys = all().map((row) => row.key);
  assert.deepEqual(keys.filter((key, i) => keys.indexOf(key) !== i), []);
});

test("a round: hear each card twice, tap each picture, say each card", () => {
  const round = { deck: "fruits", keys: ["弓蕉", "蘋果", "西瓜"] };
  const steps = taigi.steps(round, null, seq([0.1, 0.7, 0.4]));
  assert.deepEqual(steps.map((s) => s.type), ["meet", "meet", "meet", "find", "find", "find", "say", "say", "say"]);
  steps.filter((s) => s.type === "find").forEach((s) => {
    assert.equal(s.cards.length, 3);
    assert.ok(s.cards.includes(s.key));
  });
  assert.deepEqual(taigi.stepLines(null, steps[0]), ["tw:弓蕉", "tw:弓蕉"]);
  assert.deepEqual(taigi.stepLines(steps[2], steps[3]), [`tw:${steps[3].key}`, "是哪一張圖？"]);
  assert.deepEqual(taigi.stepLines(steps[5], steps[6]), ["換你說！", `tw:${steps[6].key}`]);
  assert.deepEqual(taigi.stepLines(steps[3], steps[4]), [`tw:${steps[4].key}`], "the cue only when the way of playing changes");
});

test("iPhone cannot understand 台語: anything said counts, silence does not; two tries then go on", () => {
  assert.equal(taigi.judgeSay({ ok: true, transcript: "金咒" }).level, "got-it");
  assert.equal(taigi.judgeSay({ ok: false, reason: "no-match" }).level, "got-it");
  assert.equal(taigi.judgeSay({ ok: false, reason: "no-speech" }).level, "try");
  assert.equal(taigi.judgeSay({ ok: true, transcript: "  " }).level, "try");
  assert.equal(taigi.judgeSay(null).level, "try");
  const step = { type: "say", deck: "fruits", key: "弓蕉" };
  assert.deepEqual(taigi.respond(step, { level: "try" }, 0, true).lines, ["再說一次。", "tw:弓蕉"]);
  assert.equal(taigi.respond(step, { level: "try" }, 1, true).then, "next");
  assert.equal(taigi.respond(step, { level: "got-it" }, 0, true).own, true);
});

test("a card is kept as met as soon as it is shown, so a reload starts on new cards (TY: 重新整理後，題目又都重複了)", () => {
  let p = taigi.meetCard(undefined, "fruits", "弓蕉");
  assert.deepEqual(p.fruits, ["弓蕉"]);
  assert.equal(p.next, "fruits");
  p = taigi.meetCard(p, "fruits", "弓蕉");
  assert.deepEqual(p.fruits, ["弓蕉"]);
  assert.deepEqual(taigi.meetCard(p, "fruits", "不是詞").fruits, ["弓蕉"]);
  assert.deepEqual(taigi.pickRound(p).keys, ["蘋果", "西瓜", "王梨"]);
  const store = fs.readFileSync(path.join(repo, "js", "store.js"), "utf8");
  assert.match(store, /taigi: saved\.taigi/, "store.loadMeta keeps meta.taigi");
});

test("能做的都做 (TY, 2026-12-24): every other picture word with a dictionary recording, 211 more in 20 decks", () => {
  const more = taigi.DECK_ORDER.slice(15);
  assert.equal(more.length, 20);
  const added = more.flatMap((id) => taigi.DECKS[id].items);
  assert.equal(added.length, 213, "獅 and 麒麟鹿 came with 動物疊羅漢");
  const pics = all().map((row) => row.pic);
  assert.deepEqual(pics.filter((pic, i) => pics.indexOf(pic) !== i), [], "one card per picture");
  added.forEach((row) => {
    assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${row.pic}.webp`)), row.pic);
    assert.ok(fs.existsSync(path.join(repo, "audio", "taigi", `${row.audio}.mp3`)), row.key);
    assert.ok(manifest.gain[`audio/taigi/${row.audio}.mp3`] > 0, `gain ${row.key}`);
    assert.ok(row.zh && row.lo && !/[【】\/]/.test(row.lo), row.key);
  });
  more.forEach((id) => {
    const deck = taigi.DECKS[id];
    assert.ok(deck.name && deck.items.length >= 6 && deck.items.length <= 14, id);
  });
  const lo = (key) => all().find((row) => row.key === key).lo;
  assert.equal(lo("火"), "hué");
  assert.equal(lo("樹"), "tshiū");
});

// TY 2026-12-24: 「難度變難後，題目可以混著出嗎 就是不是同一組的也全部亂數出」.
const themes = (keys) => new Set(keys.map((key) => taigi.themeOf(taigi.word(key).deck)));
const progressOf = (n) => {
  let p = taigi.cleanProgress(null);
  for (let i = 0; i < n; i += 1) p = taigi.finishRound(p, taigi.pickRound(p));
  return p;
};

test("簡單 keeps to one group a round; 中等 and 困難 draw at random from every group", () => {
  const p = progressOf(7);
  const easy = taigi.nextRound(p, 1);
  assert.equal(easy.deck, "body");
  assert.deepEqual(easy.keys, ["頭毛", "目睭", "鼻"]);
  const met = new Set(taigi.DECK_ORDER.flatMap((deck) => p[deck]));
  [2, 3].forEach((level) => {
    const decks = new Set();
    for (let i = 0; i < 400; i += 1) {
      const round = taigi.nextRound(p, level);
      assert.equal(round.deck, "mixed");
      assert.equal(new Set(round.keys).size, 3);
      assert.equal(themes(round.keys).size, 3, round.keys.join());
      assert.equal(round.keys.filter((key) => !met.has(key)).length, level === 2 ? 2 : 1, "new cards");
      round.keys.forEach((key) => decks.add(taigi.word(key).deck));
    }
    assert.equal(decks.size, taigi.DECK_ORDER.length, `level ${level} reaches all 35 groups`);
  });
});

test("a mixed round at the two ends: nothing met yet, and everything met; the last round does not come back", () => {
  const none = taigi.nextRound(null, 3);
  assert.equal(none.keys.length, 3);
  assert.equal(none.fresh, 3);
  assert.equal(taigi.steps(none, null, null, 3).filter((s) => s.type === "meet").length, 3, "none is asked before it is shown");
  let full = taigi.cleanProgress(null);
  taigi.DECK_ORDER.forEach((deck) => taigi.DECKS[deck].items.forEach((entry) => { full = taigi.meetCard(full, deck, entry.key); }));
  let last = [];
  for (let i = 0; i < 60; i += 1) {
    const round = taigi.nextRound(full, 2 + (i % 2), null, last);
    assert.equal(round.keys.length, 3);
    assert.ok(!round.keys.some((key) => last.includes(key)));
    last = round.keys;
  }
});

test("mixed steps: a word not met is always shown first; 中等 3 pictures, 困難 4; 困難 asks met words straight away", () => {
  const p = progressOf(6);
  for (let i = 0; i < 200; i += 1) {
    [2, 3].forEach((level) => {
      const round = taigi.nextRound(p, level);
      const steps = taigi.steps(round, p, null, level);
      const shown = steps.filter((s) => s.type === "meet").map((s) => s.key);
      const isMet = (key) => p[taigi.word(key).deck].includes(key);
      if (level === 2) assert.deepEqual(shown, round.keys);
      else assert.deepEqual(shown, round.keys.filter((key) => !isMet(key)));
      steps.forEach((s, at) => {
        assert.equal(s.deck, taigi.word(s.key).deck, "each card keeps its own group, so its progress is saved there");
        if (s.type === "find") {
          assert.ok(isMet(s.key) || steps.slice(0, at).some((b) => b.type === "meet" && b.key === s.key));
          assert.equal(s.cards.length, taigi.pairOf(s.key) ? 2 : level === 2 ? 3 : 4);
          assert.equal(new Set(s.cards).size, s.cards.length);
          assert.ok(s.cards.includes(s.key));
        }
      });
      assert.equal(steps.filter((s) => s.type === "find").length, 3);
      assert.equal(steps.filter((s) => s.type === "say").length, 3);
    });
  }
});

test("no wrong picture could also be the answer (牛 beside 水牛, 小鳥 beside 燕子)", () => {
  assert.ok(taigi.clash("牛", "水牛") && taigi.clash("鳥仔", "暗光鳥") && taigi.clash("花", "花瓶") && taigi.clash("火", "蠟燭"));
  assert.ok(!taigi.clash("狗", "貓"));
  const p = taigi.cleanProgress(null);
  taigi.DECK_ORDER.forEach((deck) => taigi.DECKS[deck].items.forEach(({ key }) => {
    const same = taigi.findChoices(deck, key, [], []);
    if (deck === "opposites") return;
    assert.equal(same.length, 3, key);
    assert.ok(!same.some((k) => taigi.clash(k, key)), `${key}: ${same}`);
    const cards = taigi.mixedChoices(key, { keys: [key] }, p, 3);
    assert.equal(cards.length, 4, key);
    cards.filter((k) => k !== key).forEach((k) => {
      assert.ok(!taigi.clash(k, key), `${key}: ${cards}`);
      const other = taigi.word(k).deck;
      if (["moods", "feels"].includes(deck)) assert.ok(["moods", "feels"].includes(other), `${key}: ${cards}`);
      else assert.ok((other === deck || taigi.themeOf(other) !== taigi.themeOf(deck)) && !["moods", "feels", "opposites"].includes(other), `${key}: ${cards}`);
    });
  }));
});

test("a mixed round starts with its first word; its ending names no single group", () => {
  const p = progressOf(6);
  const round = taigi.nextRound(p, 2);
  const steps = taigi.steps(round, p, null, 2);
  assert.deepEqual(taigi.stepLines(null, steps[0]), taigi.cardLines(taigi.word(steps[0].key)));
  // 困難 with every card met starts at the question.
  const find = { type: "find", deck: "fruits", key: "弓蕉", mixed: true, cards: [] };
  assert.deepEqual(taigi.stepLines(null, find), ["tw:弓蕉", "是哪一張圖？"]);
  [taigi.LINES.toFind, taigi.LINES.toSay, taigi.LINES.doneMixed].forEach((line) => assert.ok(manifest.byText[line], line));
});

test("a mixed round saves each card in its own group and leaves 簡單's turn alone", () => {
  const p = progressOf(2);
  const out = taigi.finishRound(p, { deck: "mixed", keys: ["火", "球", "弓蕉"] });
  assert.equal(out.next, p.next);
  assert.deepEqual(out.nature2, ["火"]);
  assert.deepEqual(out.play, ["球"]);
  assert.deepEqual(out.fruits, p.fruits);
  assert.deepEqual(out.animals, p.animals, "what was met before is kept");
});

test("自動: two good rounds move up, a poor one moves down; only the taps count", () => {
  const log = (own) => [0, 1, 2].map((i) => ({ type: "find", own: i < own })).concat([0, 1, 2].map(() => ({ type: "say", own: true })));
  assert.deepEqual(taigi.roundScore(log(2), 1), { level: 1, right: 2, total: 3 });
  const play = (level, owns) => {
    let rounds = [];
    let now = level;
    owns.forEach((own) => { rounds = taigi.addRound(rounds, taigi.roundScore(log(own), now)); now = taigi.nextAutoLevel(now, rounds); });
    return now;
  };
  assert.equal(play(1, [3]), 1);
  assert.equal(play(1, [3, 2]), 2, "5 of 6");
  assert.equal(play(1, [2, 2]), 1);
  assert.equal(play(1, [3, 3, 3]), 2, "a new level needs two rounds of its own");
  assert.equal(play(1, [3, 3, 3, 3]), 3);
  assert.equal(play(3, [1]), 2);
  assert.equal(play(3, [2]), 3);
  assert.equal(play(1, [0]), 1);
});

test("a parent sets the level for 學台語; an old record starts at 簡單 and loses nothing", () => {
  const app = fs.readFileSync(path.join(repo, "js", "app.js"), "utf8");
  assert.match(app, /chips\("tw-pick-level"/);
  const { createStore } = require("../js/store.js");
  const box = {};
  const store = createStore({ getItem: (k) => (k in box ? box[k] : null), setItem: (k, v) => { box[k] = String(v); }, removeItem: (k) => { delete box[k]; } });
  store.ensureProfiles();
  store.setActive(store.addProfile("小明", "🍊").id);
  const meta = store.loadMeta();
  meta.taigi = { next: "zoo", fruits: ["弓蕉"], veg: ["芋仔"] };
  ["taigiLevelPick", "taigiAuto", "taigiRounds"].forEach((key) => { delete meta[key]; });
  store.saveMeta(meta);
  const again = store.loadMeta();
  assert.deepEqual([again.taigiLevelPick, again.taigiAuto, again.taigiRounds], [0, 0, []]);
  assert.equal(taigi.levelOf(again.taigiAuto).id, 1);
  assert.deepEqual(again.taigi, { next: "zoo", fruits: ["弓蕉"], veg: ["芋仔"] });
});

// TY, 2026-12-24: 「台語還有辦法再更多嗎」 → 相反詞 and 心情 (「開始做」), and 「有些看圖片會不會有點難知道什麼意思
// 需不需要搭配中文 再說台語」「明顯的不用改 像是水果 數字這種 看圖片很清楚的不用」.
test("相反詞, 心情, 身體的感覺: 58 words, each with its picture, its recording and its Chinese", () => {
  const added = [taigi.OPPOSITES, taigi.MOODS, taigi.FEELS];
  assert.deepEqual(added.map((list) => list.length), [40, 10, 8]);
  added.flat().forEach((row) => {
    assert.ok(row.say && manifest.byText[row.say], `${row.key}: ${row.say}`);
    assert.ok(manifest.gain[`audio/taigi/${row.audio}.mp3`] > 0, `gain ${row.key}`);
    assert.ok(!/[【】\/]/.test(row.lo), row.key);
  });
});

test("the Chinese comes first only where the picture alone is unclear, and never in the question", () => {
  const said = all().filter((row) => row.say && !["opposites", "moods", "feels"].includes(row.deck));
  assert.equal(said.length, 87);
  assert.equal(said.length, taigi.UNCLEAR.size, "every word of the list is a card");
  ["fruits", "fruit2", "fruit3", "numbers", "colors", "animals", "family"].forEach((id) => taigi.DECKS[id].items.forEach((row) => assert.equal(row.say, "", `${row.key} stays as it was`)));
  const card = taigi.word("頭額");
  assert.deepEqual(taigi.cardLines(card), ["額頭", "tw:頭額", "tw:頭額"]);
  assert.deepEqual(taigi.cardLines(taigi.word("弓蕉")), ["tw:弓蕉", "tw:弓蕉"]);
  const meet = { type: "meet", deck: "feels", key: "枵" };
  const find = { type: "find", deck: "feels", key: "枵", cards: ["枵", "癢", "破病"] };
  assert.deepEqual(taigi.stepLines(meet, find), ["tw:枵", "是哪一張圖？"], "the question is 台語 only");
  assert.deepEqual(taigi.stepLines(find, { type: "say", deck: "feels", key: "枵" }), ["換你說！", "tw:枵"]);
  assert.deepEqual(taigi.pick(find, "癢", 0).lines, ["再聽一次，找找看。", "tw:枵", "肚子餓了。", "tw:枵"], "a wrong tap: the Chinese as a hint");
  assert.deepEqual(taigi.pick({ type: "find", deck: "fruits", key: "弓蕉", cards: [] }, "西瓜", 0).lines, ["再聽一次，找找看。", "tw:弓蕉"]);
});

test("相反詞 are shown and asked two by two, and never beside another word", () => {
  const partner = (key) => taigi.pairOf(key).find((k) => k !== key);
  assert.deepEqual(taigi.pairOf("細"), ["大", "細"]);
  assert.equal(taigi.pairOf("狗"), null);
  taigi.OPPOSITES.forEach(({ key }) => {
    assert.equal(partner(partner(key)), key);
    [taigi.findChoices("opposites", key, [], []), taigi.mixedChoices(key, { keys: [key] }, taigi.cleanProgress(null), 3)]
      .forEach((cards) => assert.deepEqual(cards.slice().sort(), [key, partner(key)].sort()));
  });
  const round = { deck: "opposites", keys: ["大", "細", "懸", "低"] };
  const steps = taigi.steps(round, null, null, 1);
  assert.deepEqual(steps.slice(0, 4).map((s) => [s.type, s.key, s.pair.join("")]), [["meet", "大", "大細"], ["meet", "細", "大細"], ["meet", "懸", "懸低"], ["meet", "低", "懸低"]]);
  assert.ok(steps.slice(4).every((s) => !s.pair));
  // Every pair comes up, and a pair half met (in a mixed round) comes back whole.
  let p = Object.assign(taigi.cleanProgress(null), { next: "opposites", opposites: ["大"] });
  const seen = new Set();
  for (let i = 0; i < 10; i += 1) {
    const now = taigi.pickRound(Object.assign({}, p, { next: "opposites" }));
    assert.equal(now.deck, "opposites");
    assert.equal(now.keys.length, 4);
    now.keys.forEach((key) => seen.add(key));
    p = taigi.finishRound(p, now);
  }
  assert.equal(seen.size, 40);
});

test("雷 and 閃電 look the same, so they are never in one question", () => {
  for (let i = 0; i < 100; i += 1) assert.ok(!taigi.findChoices("nature2", "雷", ["雷", "爍爁", "水"], []).includes("爍爁"));
});

// TY, 2027-01-02: 「拿掉台語 芭樂 的題目 發音很怪」. A phone that met it before goes on without it.
test("芭樂 is gone from 學台語, also for a child who met it", () => {
  assert.ok(!all().some((row) => row.hua === "芭樂" || row.pic === "guava"));
  assert.equal(manifest.byText["tw:菝仔"], undefined);
  const market = require("../js/taigi-market.js");
  assert.ok(!market.GOODS.includes("菝仔"));
  const old = { next: "fruits", fruits: ["弓蕉", "蘋果", "西瓜", "王梨", "葡萄", "檨仔", "菝仔", "柑仔"] };
  const times = { 菝仔: 1 }; // asked longest ago
  assert.ok(!taigi.cleanProgress(old).fruits.includes("菝仔"));
  assert.ok(!market.known(old, []).includes("菝仔"));
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 100; i += 1) assert.ok(!taigi.nextRound(old, level, null, ["菝仔"], times).keys.includes("菝仔"));
  });
  assert.ok(!taigi.finishRound(old, { deck: "mixed", keys: ["菝仔", "狗"] }).fruits.includes("菝仔"));
});
