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
  assert.deepEqual(taigi.DECK_ORDER.slice(0, 12), ["fruits", "animals", "family", "numbers", "body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"]);
  assert.ok(taigi.FRUITS.length >= 8 && taigi.ANIMALS.length >= 10 && taigi.FAMILY.length === 4);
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
  assert.equal(p.next, "body");
  assert.deepEqual(taigi.pickRound(p, seq([0.3])).keys, ["頭毛", "目睭", "鼻"]);
  ["body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"].forEach((deck) => {
    const round = taigi.pickRound(p, seq([0.3]));
    assert.equal(round.deck, deck);
    p = taigi.finishRound(p, round);
  });
  assert.equal(p.next, "veg");
  taigi.DECK_ORDER.slice(12).forEach((deck) => { p = taigi.finishRound(p, taigi.pickRound(p, seq([0.3]))); });
  assert.equal(p.next, "fruits");
});

test("8 more decks (TY: 「台語的題目好少」「全部 8 組」): 61 words, each with a picture and its own recording", () => {
  const added = ["body", "colors", "vehicles", "zoo", "food", "home", "clothes", "nature"].flatMap((id) => taigi.DECKS[id].items);
  assert.equal(added.length, 61);
  assert.equal(all().length, 305);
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
  assert.deepEqual(taigi.stepLines(null, steps[0]), ["我們來學水果的台語。先聽一聽。", "tw:弓蕉", "tw:弓蕉"]);
  assert.deepEqual(taigi.stepLines(steps[2], steps[3]), ["聽一聽，是哪一張？", `tw:${steps[3].key}`]);
  assert.deepEqual(taigi.stepLines(steps[5], steps[6]), ["換你說。跟著說台語。", `tw:${steps[6].key}`]);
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

test("能做的都做 (TY, 2026-12-24): every other picture word with a dictionary recording, 212 more in 20 decks", () => {
  const more = taigi.DECK_ORDER.slice(12);
  assert.equal(more.length, 20);
  const added = more.flatMap((id) => taigi.DECKS[id].items);
  assert.equal(added.length, 212);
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
    assert.ok(deck.name && deck.items.length >= 6 && deck.items.length <= 13, id);
    const lead = taigi.stepLines(null, { type: "meet", deck: id, key: deck.items[0].key })[0];
    assert.match(lead, /^我們來學.+的台語。先聽一聽。$/, id);
    assert.ok(manifest.byText[lead], `${lead} is recorded`);
  });
  const lo = (key) => all().find((row) => row.key === key).lo;
  assert.equal(lo("火"), "hué");
  assert.equal(lo("樹"), "tshiū");
});
