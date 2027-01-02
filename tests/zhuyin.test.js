const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const zy = require("../js/zhuyin.js");
const flow = require("../js/flow.js");
const judge = require("../js/judge.js");

const INITIALS = "ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ";

const FINALS = "ㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ";

test("認識注音 covers all 37 symbols (21 initials, ㄧㄨㄩ, 13 finals), each once, with a drawn picture word", () => {
  const all = zy.GROUPS.flatMap((group) => group.syms);
  assert.equal(all.length, 37);
  assert.equal(new Set(all).size, 37);
  assert.deepEqual(Array.from(INITIALS + "ㄧㄨㄩ" + FINALS), all);
  zy.SYMBOLS.forEach((row) => {
    assert.ok(row.word && row.pic && !row.emoji, row.sym);
    assert.ok(fs.statSync(path.join(__dirname, "../img/zhuyin", `${row.pic}.webp`)).size > 2000, row.pic);
    assert.ok(row.say, row.sym);
    assert.ok(zy.ALIKE[row.sym], `${row.sym} has look-alikes for 困難`);
  });
  zy.GROUPS.forEach((group) => {
    assert.ok(group.syms.length >= 3 && group.syms.length <= 5, group.id);
    assert.equal(group.title, group.syms.join(""));
  });
});

test("the picture word starts with the symbol's sound", () => {
  // First characters the built-in reading table does not list.
  const extra = { 大: "ㄉ", 恐: "ㄎ", 獅: "ㄕ", 熱: "ㄖ", 嘴: "ㄗ" };
  const medial = { ㄧ: "衣", ㄨ: "烏", ㄩ: "魚" };
  // Finals: the word starts with the final alone, or (end) its first syllable ends with it.
  const finals = { 阿: ["", "ㄚ"], 喔: ["", "ㄛ"], 鵝: ["", "ㄜ"], 葉: ["", "ㄧㄝ"], 愛: ["", "ㄞ"], 手: ["ㄕ", "ㄡ"], 安: ["", "ㄢ"], 耳: ["", "ㄦ"] };
  zy.SYMBOLS.forEach((row) => {
    const first = Array.from(row.word)[0];
    if (medial[row.sym]) {
      assert.equal(first, medial[row.sym]);
      return;
    }
    if (FINALS.includes(row.sym)) {
      const r = (judge.PHONES[first] || [])[0];
      const [i, f] = r ? [r.i, r.f] : finals[first];
      if (row.end) {
        assert.ok(f.endsWith(row.sym), `${row.word} should end its first syllable with ${row.sym}`);
      } else {
        assert.equal(`${i}${f}`, row.sym, `${row.word} should start with ${row.sym}`);
      }
      return;
    }
    const readings = (judge.PHONES[first] || []).map((r) => r.i);
    const initial = readings.length ? readings[0] : extra[first];
    assert.equal(initial, row.sym, `${row.word} should start with ${row.sym}`);
  });
});

test("a lesson meets each symbol, then finds each by sound, then says each alone", () => {
  let seed = 7;
  const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  zy.GROUPS.forEach((group) => {
    const steps = zy.steps(group, rng);
    const n = group.syms.length;
    assert.equal(steps.length, n * 3);
    assert.deepEqual(steps.slice(0, n).map((s) => s.sym), group.syms);
    assert.ok(steps.slice(0, n).every((s) => s.type === "meet"));
    const find = steps.slice(n, 2 * n);
    const say = steps.slice(2 * n);
    assert.ok(find.every((s) => s.type === "find"));
    assert.ok(say.every((s) => s.type === "say"));
    assert.deepEqual(find.map((s) => s.sym).sort(), group.syms.slice().sort());
    assert.deepEqual(say.map((s) => s.sym).sort(), group.syms.slice().sort());
    find.forEach((s) => assert.deepEqual(s.cards.slice().sort(), group.syms.slice().sort()));
    // The symbol just practised is never asked again right away.
    assert.notEqual(find[0].sym, group.syms[n - 1]);
    assert.notEqual(say[0].sym, find[n - 1].sym);
  });
});

test("prompts: meet says the picture word, find only says the sound, say shows no answer", () => {
  assert.deepEqual(zy.stepPrompt({ type: "meet", sym: "ㄅ" }), ["這是ㄅ。", "ㄅ，冰淇淋的ㄅ。", "跟我說：ㄅ"]);
  assert.deepEqual(zy.stepPrompt({ type: "find", sym: "ㄆ" }), ["ㄆ在哪裡？"]);
  assert.deepEqual(zy.stepPrompt({ type: "say", sym: "ㄇ" }), ["這是什麼？說說看。"]);
  // The question is the first thing heard, also in the first step and when the kind changes.
  const kinds = [{ type: "meet", sym: "ㄅ" }, { type: "find", sym: "ㄆ" }, { type: "say", sym: "ㄇ" }];
  kinds.forEach((step) => [null].concat(kinds).forEach((prev) => assert.deepEqual(zy.stepLines(prev, step), zy.stepPrompt(step))));
});

test("a spoken symbol counts when the phone writes a same-sound character, the pinyin or the picture word", () => {
  const opts = { normalize: judge.normalizeHeard };
  assert.equal(zy.judgeSay("ㄅ", "播", opts).level, "got-it");
  assert.equal(zy.judgeSay("ㄅ", "ㄅ", opts).level, "got-it");
  assert.equal(zy.judgeSay("ㄅ", "Bo", opts).level, "got-it");
  assert.equal(zy.judgeSay("ㄅ", "冰淇淋", opts).level, "got-it");
  assert.equal(zy.judgeSay("ㄑ", "7", opts).level, "got-it");
  assert.equal(zy.judgeSay("ㄕ", "獅", opts).level, "got-it");
  // A neighbouring sound is not the same symbol.
  assert.equal(zy.judgeSay("ㄅ", "坡", opts).level, "try");
  assert.equal(zy.judgeSay("ㄓ", "資", opts).level, "try");
  assert.equal(zy.judgeSay("ㄙ", "師", opts).level, "try");
  // Inside a long sentence a common character (是) does not count by chance.
  assert.equal(zy.judgeSay("ㄕ", "我覺得是這個", opts).level, "try");
  assert.equal(zy.judgeSay("ㄅ", "", opts).level, "none");
});

test("saying alone: picture hint, then the symbol to repeat, then praise and go on", () => {
  const step = { type: "say", sym: "ㄈ" };
  const miss = { level: "try" };
  let attempts = 1;
  let r = zy.respond(step, miss, attempts, flow.selfPacedStep("try", attempts, { canListen: true }));
  assert.deepEqual(r.lines, ["看看圖片，飛機的……"]);
  assert.equal(r.then, "listen");
  assert.ok(r.pic);
  attempts = 2;
  r = zy.respond(step, miss, attempts, flow.selfPacedStep("try", attempts, { canListen: true }));
  assert.deepEqual(r.lines, ["這是ㄈ。", "跟我說：ㄈ"]);
  assert.equal(r.then, "listen");
  attempts = 3;
  r = zy.respond(step, miss, attempts, flow.selfPacedStep("try", attempts, { canListen: true }));
  assert.equal(r.then, "next");
  assert.equal(r.own, false);
  // Right after the picture hint still counts as the child's own.
  r = zy.respond(step, { level: "got-it" }, 1, flow.selfPacedStep("got-it", 1, {}));
  assert.deepEqual(r.lines, ["對！"], "a right answer moves on quickly (TY: 停頓太久)");
  assert.equal(r.own, true);
  r = zy.respond(step, { level: "got-it" }, 2, flow.selfPacedStep("got-it", 2, {}));
  assert.equal(r.own, false);
  // No microphone: the pet says it and the big 下一個 waits.
  r = zy.respond(step, { level: "none" }, 1, flow.selfPacedStep("none", 1, { reason: "not-allowed" }));
  assert.equal(r.then, "wait");
  assert.deepEqual(r.lines, ["這是ㄈ。", "ㄈ，飛機的ㄈ。"]);
});

test("meeting a symbol: repeat after the pet, never stuck", () => {
  const step = { type: "meet", sym: "ㄉ" };
  let r = zy.respond(step, { level: "got-it" }, 0, flow.selfPacedStep("got-it", 0, {}));
  assert.equal(r.then, "next");
  r = zy.respond(step, { level: "try" }, 1, flow.selfPacedStep("try", 1, { canListen: true }));
  assert.deepEqual(r.lines, ["我們再聽一次。", "跟我說：ㄉ"]);
  r = zy.respond(step, { level: "try" }, 3, flow.selfPacedStep("try", 3, { canListen: true }));
  assert.equal(r.then, "next");
});

test("choosing the card: wrong card is named, second miss shows the right one", () => {
  const step = { type: "find", sym: "ㄅ", cards: ["ㄆ", "ㄅ", "ㄇ"] };
  let r = zy.pick(step, "ㄅ", 0);
  assert.ok(r.ok && r.coin);
  assert.deepEqual(r.lines, ["你答對了！", "這是ㄅ。"]);
  r = zy.pick(step, "ㄆ", 0);
  assert.ok(!r.ok && !r.hint);
  assert.deepEqual(r.lines, ["這是ㄆ。", "再找找ㄅ。"]);
  r = zy.pick(step, "ㄇ", 1);
  assert.ok(r.hint);
  assert.deepEqual(r.lines, ["這是ㄇ。", "ㄅ在這裡。"]);
  r = zy.pick(step, "ㄅ", 2);
  assert.ok(r.ok && !r.coin);
});

test("stars count symbols said alone and the best per group is kept", () => {
  const group = zy.GROUPS_BY_ID["zy-1"];
  const log = [
    { type: "meet", own: true }, { type: "find", own: true },
    { type: "say", own: true }, { type: "say", own: false }, { type: "say", own: true },
  ];
  assert.deepEqual(zy.stars(log, group), { own: 2, total: 4 });
  assert.deepEqual(zy.stars(log, group, [{ type: "say" }, { type: "find" }, { type: "say" }]), { own: 2, total: 2 }, "out of those the round had said");
  let saved = zy.withStars({}, "zy-1", 2);
  saved = zy.withStars(saved, "zy-1", 1);
  assert.equal(saved["zy-1"], 2);
  saved = zy.withStars(saved, "zy-1", 9);
  assert.equal(saved["zy-1"], 4);
  assert.deepEqual(zy.bestStars({ "zy-3": "2", bogus: 5, "zy-2": -1 }), { "zy-3": 2 });
});

test("every line is recorded; each symbol goes to the voice as {~ㄅ}, said slowly on its own", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  zy.lines().forEach((line) => {
    const src = manifest[line];
    assert.ok(src, `no clip for ${line}`);
    assert.ok(fs.statSync(path.join(__dirname, "..", src)).size > 400, line);
  });
  assert.equal(zy.spoken("ㄅ，冰淇淋的ㄅ。"), "{~ㄅ}，冰淇淋的{~ㄅ}。");
  assert.equal(zy.spoken("這是ㄇ。"), "這是{~ㄇ}。");
  assert.equal(zy.spoken("跟我說：ㄢ"), "跟我說：{~ㄢ}");
  assert.equal(zy.spoken("看看圖片，飛機的……"), "看看圖片，飛機的");
  const { list } = require("../scripts/inventory.js");
  assert.equal(list.find((item) => item.text === "這是ㄆ。").spoken, "這是{~ㄆ}。");
  // Every line with a symbol has a new clip name (held-slow), so a phone that kept an older
  // recording (玻坡摸佛, or the symbol said fast) cannot play it again.
  const crypto = require("crypto");
  const sha = (key) => `audio/clips/${crypto.createHash("sha1").update(key).digest("hex").slice(0, 12)}.mp3`;
  zy.lines().filter((line) => zy.spoken(line).includes("{~")).forEach((line) => {
    assert.notEqual(manifest[line], sha(line), line);
    assert.notEqual(manifest[line], sha(`syllable-v1:${line}`), line);
  });
  // A slow symbol must be the first or last syllable of its line (see generate_audio.py).
  zy.lines().filter((line) => zy.spoken(line).includes("{~")).forEach((line) => {
    const core = zy.spoken(line).replace(/[，。！？、：；…]+$/, "");
    assert.ok(core.startsWith("{~") || core.endsWith("}"), line);
    assert.ok((core.match(/\{~/g) || []).length <= 2, line);
  });
});

test("no line names 波波, so another pet never falls back to the phone voice", () => {
  zy.lines().forEach((line) => assert.ok(!line.includes("波波"), line));
});

test("the home screen opens 注音 and its screens are wired", () => {
  const src = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const home = src.slice(src.indexOf("function renderHome"), src.indexOf("function renderSession"));
  assert.match(home, /class="home-zy\$\{mood\("zhuyin"\)\}" data-act="zhuyin"/, "認識注音 has its own button on home");
  assert.match(home, /\$\{face\("zhuyin"\)\}/);
  assert.doesNotMatch(home, /\["zhuyin", "zhuyin"/, "not one of the small tiles");
  assert.match(src, /zhuyin: renderZhuyin/);
  assert.match(src, /"zhuyin-play": renderZhuyinPlay/);
  assert.equal(flow.barFor("zhuyin-play").left, "home");
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  assert.ok(html.indexOf("js/zhuyin.js") > 0 && html.indexOf("js/zhuyin.js") < html.indexOf("js/app.js"));
  assert.ok(require("../js/icons.js").svg("zhuyin").startsWith("<svg"));
});

test("three levels: 簡單 is the lesson as before, 中等 and 困難 skip meeting and show more cards", () => {
  assert.deepEqual(zy.LEVELS.map((l) => l.name), ["簡單", "中等", "困難"]);
  assert.equal(zy.levelOf(undefined).id, 1, "簡單 by default");
  assert.equal(zy.levelOf("2").id, 2);
  assert.equal(zy.levelOf(9).id, 1);
  let seed = 11;
  const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  zy.GROUPS.forEach((group, at) => {
    const easy = zy.steps(group, rng, 1);
    assert.equal(easy.filter((s) => s.type === "meet").length, group.syms.length);
    easy.filter((s) => s.type === "find").forEach((s) => assert.deepEqual(s.cards.slice().sort(), group.syms.slice().sort()));
    [2, 3].forEach((level) => {
      const steps = zy.steps(group, rng, level);
      assert.equal(steps.length, group.syms.length * 2, `${group.id} level ${level}`);
      assert.ok(!steps.some((s) => s.type === "meet"));
      const finds = steps.filter((s) => s.type === "find");
      const deck = finds[0].cards.slice().sort();
      finds.forEach((s) => {
        assert.deepEqual(s.cards.slice().sort(), deck, "one deck for the whole lesson");
        assert.ok(s.cards.includes(s.sym));
        assert.equal(new Set(s.cards).size, s.cards.length);
        assert.ok(s.cards.length > group.syms.length && s.cards.length <= 6, `${group.id} level ${level}: ${s.cards.join("")}`);
        group.syms.forEach((sym) => assert.ok(s.cards.includes(sym)));
      });
      const extra = deck.filter((sym) => !group.syms.includes(sym));
      extra.forEach((sym) => assert.ok(zy.BY_SYM[sym], sym));
      if (level === 2) {
        const before = zy.GROUPS.slice(0, at).flatMap((g) => g.syms);
        const pool = at === 0 ? zy.GROUPS[1].syms : before;
        extra.forEach((sym) => assert.ok(pool.includes(sym), `${group.id}: ${sym} is a symbol learned before`));
      } else {
        const alike = group.syms.flatMap((sym) => Array.from(zy.ALIKE[sym]));
        extra.forEach((sym) => assert.ok(alike.includes(sym), `${group.id}: ${sym} looks like one of the group`));
      }
    });
  });
  // 困難 puts each symbol's closest look-alike first: ㄅ with ㄆ is already in the group, so ㄉ.
  assert.deepEqual(zy.extraCards(zy.GROUPS_BY_ID["zy-1"], zy.levelOf(3)), ["ㄋ", "ㄏ", "ㄉ", "ㄊ"].slice(0, 2));
});

test("困難: the first miss asks to think again with no picture; then the model; never stuck", () => {
  const step = { type: "say", sym: "ㄎ" };
  const miss = { level: "try" };
  let r = zy.respond(step, miss, 1, flow.selfPacedStep("try", 1, { canListen: true }), 3);
  assert.deepEqual(r.lines, ["再想一想，說說看。"]);
  assert.equal(r.then, "listen");
  assert.ok(!r.pic);
  r = zy.respond(step, miss, 2, flow.selfPacedStep("try", 2, { canListen: true }), 3);
  assert.deepEqual(r.lines, ["這是ㄎ。", "跟我說：ㄎ"]);
  r = zy.respond(step, miss, 3, flow.selfPacedStep("try", 3, { canListen: true }), 3);
  assert.equal(r.then, "next");
  // 中等 keeps the picture hint.
  r = zy.respond(step, miss, 1, flow.selfPacedStep("try", 1, { canListen: true }), 2);
  assert.deepEqual(r.lines, ["看看圖片，恐龍的……"]);
});

test("困難 lights the right card after three wrong taps, the others after two", () => {
  const step = { type: "find", sym: "ㄅ", cards: ["ㄆ", "ㄅ", "ㄉ", "ㄇ", "ㄈ", "ㄋ"] };
  assert.equal(zy.pick(step, "ㄆ", 1, 3).hint, false);
  assert.equal(zy.pick(step, "ㄉ", 2, 3).hint, true);
  assert.equal(zy.pick(step, "ㄆ", 1, 2).hint, true);
  assert.equal(zy.pick(step, "ㄆ", 1).hint, true);
});

test("each level keeps its own stars; 簡單 keeps the box it always had", () => {
  assert.equal(zy.starsKey(1), "zhuyin");
  assert.equal(zy.starsKey(2), "zhuyin2");
  assert.equal(zy.starsKey(3), "zhuyin3");
  assert.equal(zy.starsKey(), "zhuyin");
});

test("the child picks no 玩法 or 難度; 家長 sets the 認識注音 level (TY: 難度改成家長控制)", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  [zy.LINES.think, zy.LINES.look, zy.LINES.askSpell, zy.LINES.readPic].forEach((line) => assert.ok(manifest[line], line));
  const src = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const screen = src.slice(src.indexOf("function renderZhuyin()"), src.indexOf("function zyPicture"));
  assert.doesNotMatch(screen, /zy-level|zy-mode/);
  const settings = src.slice(src.indexOf("function renderLevelSettings()"), src.indexOf("function yesterdayOf"));
  assert.match(settings, /chips\("zy-pick-level"/);
  assert.match(src, /act === "zy-pick-level"/);
});

test("a round mixes every kind of question at random (TY: 注音的玩法，也改成random出題)", () => {
  for (let i = 0; i < 200; i += 1) {
    [1, 2, 3].forEach((level) => {
      const round = zy.pickRound(level, undefined, []);
      const steps = zy.randomSteps(round, undefined, level, []);
      const types = steps.map((s) => s.type);
      const middle = steps.filter((s) => !["meet", "say", "trace"].includes(s.type));
      const traced = steps.filter((s) => s.type === "trace").map((s) => s.sym);
      assert.equal(steps.length, 10, "TY, 2026-12-29: 「一輪10題就好」");
      assert.equal(new Set(traced).size, level === 1 ? 1 : 2, "描注音 (TY, 2026-12-29: 「開始做描注音」)");
      assert.ok(traced.every((sym) => round.syms.includes(sym)));
      assert.equal(types.filter((t) => t === "meet").length, level === 1 ? 4 : 0);
      assert.equal(types.filter((t) => t === "say").length, 2);
      assert.deepEqual(types.slice(-2), ["say", "say"]);
      assert.deepEqual(steps.slice(-2).map((s) => s.sym).sort(), round.syms.slice(0, 2).sort(), "the ones not yet said alone");
      assert.equal(middle.length, level === 1 ? 3 : 6);
      round.syms.forEach((sym) => {
        const mine = steps.filter((s) => s.sym === sym && s.type !== "meet" && s.type !== "say").map((s) => s.type);
        assert.equal(new Set(mine).size, level === 1 ? 1 : 2, `${sym}: ${mine}`);
        assert.equal(mine.length, level === 1 ? 1 : 2);
      });
      middle.forEach((s) => assert.ok(zy.KINDS[level].includes(s.type), `${level} ${s.type}`));
      if (level === 1) assert.ok(middle.every((s) => s.type === "find" || s.type === "sym2pic"), "簡單 picks cards and pictures, no spellings");
      else {
        assert.equal(new Set(middle.map((s) => s.type)).size, 4, "all four kinds");
      }
      for (let k = 1; k < steps.length; k += 1) {
        if (steps[k].type !== "meet" && steps[k - 1].type !== "meet") assert.notEqual(steps[k].sym, steps[k - 1].sym, "no symbol twice in a row");
      }
      const picKeys = middle.filter((s) => s.key).map((s) => s.key);
      assert.equal(new Set(picKeys).size, picKeys.length, "a picture word once a round");
      middle.filter((s) => s.type === "find").forEach((s) => {
        assert.ok(s.cards.includes(s.sym));
        assert.equal(new Set(s.cards).size, level === 1 ? 4 : 6, `${level} 選字卡 cards`);
      });
      middle.filter((s) => s.key).forEach((s) => assert.ok(s.cards.includes(s.key)));
    });
  }
  const pic = { type: "sym2pic", sym: "ㄅ" };
  // A word alone does not say what to look for: a short cue after it when the kind changes.
  const word = zy.BY_SYM.ㄅ.word;
  const spell = { type: "spell", sym: "ㄅ", word };
  assert.deepEqual(zy.stepLines({ type: "find", sym: "ㄆ" }, pic), ["看注音，是哪一張圖？"]);
  assert.deepEqual(zy.stepLines(pic, pic), ["看注音，是哪一張圖？"], "the whole question every time");
  assert.deepEqual(zy.stepLines({ type: "find", sym: "ㄆ" }, spell), [word, "是哪一個注音？"]);
  assert.deepEqual(zy.stepLines(spell, { type: "pic2sym", sym: "ㄅ" }), [word], "the same cue is not said twice in a row");
  assert.deepEqual(zy.againLines(spell), [word, "是哪一個注音？"]);
});

test("自動: two good rounds move the level up, a hard round moves it down (TY: 預設是自動根據答題狀況升級難度)", () => {
  const good = (level) => ({ level, right: 11, total: 12 });
  const bad = (level) => ({ level, right: 3, total: 12 });
  assert.equal(zy.nextAutoLevel(1, [good(1)]), 1);
  assert.equal(zy.nextAutoLevel(1, [good(1), good(1)]), 2);
  assert.equal(zy.nextAutoLevel(2, [good(1), good(2)]), 2, "two rounds at the new level first");
  assert.equal(zy.nextAutoLevel(2, [good(2), good(2)]), 3);
  assert.equal(zy.nextAutoLevel(3, [good(3), good(3)]), 3);
  assert.equal(zy.nextAutoLevel(2, [good(2), bad(2)]), 1);
  assert.equal(zy.nextAutoLevel(1, [bad(1)]), 1);
  // A round of ten counts five questions at 簡單 and eight at the others: three good rounds, two hard ones.
  const row = (level, right, total) => ({ level, right, total });
  assert.equal(zy.nextAutoLevel(1, [row(1, 5, 5), row(1, 4, 5)]), 1);
  assert.equal(zy.nextAutoLevel(1, [row(1, 5, 5), row(1, 4, 5), row(1, 5, 5)]), 2);
  assert.equal(zy.nextAutoLevel(1, [row(1, 5, 5), row(1, 3, 5), row(1, 5, 5), row(1, 5, 5)]), 1, "in a row");
  assert.equal(zy.nextAutoLevel(2, [row(2, 7, 8), row(2, 7, 8)]), 3);
  assert.equal(zy.nextAutoLevel(2, [row(1, 5, 5), row(2, 3, 8)]), 2, "one hard round of eight is not enough");
  assert.equal(zy.nextAutoLevel(2, [row(2, 3, 8), row(2, 3, 8)]), 1);
  assert.equal(zy.nextAutoLevel(2, [row(2, 1, 8), row(2, 5, 8)]), 2, "getting better");
  assert.deepEqual(zy.roundScore([{ type: "meet", own: true }, { type: "trace", own: true }, { type: "find", own: true }, { type: "say", own: false }], 2), { level: 2, right: 1, total: 2 });
  assert.equal(zy.addRound(Array(10).fill(good(1)), bad(1)).length, 10);
});

test("a round mixes symbols from all 37, preferring ones not yet said alone (no group to pick)", () => {
  let seed = 3;
  const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const all = zy.SYMBOLS.map((row) => row.sym);
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 20; i += 1) {
      const round = zy.pickRound(level, rng, []);
      assert.equal(round.syms.length, zy.ROUND[level]);
      assert.equal(new Set(round.syms).size, round.syms.length);
      round.syms.forEach((sym) => assert.ok(all.includes(sym)));
    }
  });
  // With most symbols known, at most one known symbol comes back for review.
  const known = all.slice(0, 30);
  for (let i = 0; i < 20; i += 1) {
    const round = zy.pickRound(2, rng, known);
    assert.ok(round.syms.filter((sym) => known.includes(sym)).length <= 1, round.title);
  }
  // Over many rounds every symbol turns up.
  const seen = new Set();
  for (let i = 0; i < 200; i += 1) zy.pickRound(1, rng, []).syms.forEach((sym) => seen.add(sym));
  assert.equal(seen.size, 37);
});

test("聽詞語，選注音: 中等 and 困難 hear the picture word and pick its spelling; 簡單 has none", () => {
  let seed = 5;
  const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  zy.SYMBOLS.forEach((row) => {
    const spell = zy.SPELL[row.word];
    assert.ok(spell, `no spelling for ${row.word}`);
    assert.ok(spell.includes(row.sym), `${row.word} ${spell} has ${row.sym}`);
    assert.equal(spell.split(" ").length, Array.from(row.word).length, row.word);
    const c = zy.spellChoices(row.sym, rng);
    assert.equal(c.right, spell);
    assert.equal(c.choices.length, 3, row.sym);
    assert.equal(new Set(c.choices).size, 3);
    assert.ok(c.choices.includes(spell));
  });
  assert.equal(zy.SPELL.蘋果, "ㄆㄧㄥˊ ㄍㄨㄛˇ");
  const easy = zy.mixedSteps(zy.pickRound(1, rng, []), rng, 1);
  assert.ok(!easy.some((step) => step.type === "spell"));
  [2, 3].forEach((level) => {
    const round = zy.pickRound(level, rng, []);
    const steps = zy.mixedSteps(round, rng, level);
    assert.deepEqual(steps.map((s) => s.type), Array(4).fill("find").concat(Array(4).fill("spell"), Array(4).fill("say")));
    assert.deepEqual(zy.stepPrompt(steps[4]), [steps[4].word]);
    assert.deepEqual(zy.stepLines(steps[3], steps[4]), [steps[4].word, zy.LINES.askSpell]);
    steps.filter((s) => s.type === "find").forEach((s) => {
      assert.ok(s.cards.includes(s.sym));
      assert.equal(s.cards.length, 6);
      assert.equal(new Set(s.cards).size, 6);
    });
  });
  const step = { type: "spell", sym: "ㄆ", word: "蘋果", right: "ㄆㄧㄥˊ ㄍㄨㄛˇ", choices: [] };
  assert.equal(zy.pickSpell(step, "ㄆㄧㄥˊ ㄍㄨㄛˇ", 0, 2).ok, true);
  assert.deepEqual(zy.pickSpell(step, "ㄅㄧㄥˊ ㄍㄨㄛˇ", 0, 2).lines, ["我們再聽一次。", "蘋果"]);
  assert.equal(zy.pickSpell(step, "ㄅㄧㄥˊ ㄍㄨㄛˇ", 1, 2).hint, true);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8")).byText;
  zy.SYMBOLS.forEach((row) => assert.ok(manifest[row.word], row.word));
  [zy.LINES.askSpell, zy.LINES.spellHere].forEach((line) => assert.ok(manifest[line], line));
});

test("認識注音 has 下一題 on every question and moves on quickly", () => {
  const src = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const play = src.slice(src.indexOf("function renderZhuyinPlay"), src.indexOf("function renderStory()"));
  assert.match(play, /data-act="zy-next">\$\{ico\("➡️", "下一題"\)\}/);
  assert.match(src, /const ZY_ADVANCE_DELAY = 500;/);
  const list = src.slice(src.indexOf("function renderZhuyin()"), src.indexOf("function zyPicture"));
  assert.doesNotMatch(list, /zy-group/, "no group to pick");
  assert.match(list, /zy-known/);
  assert.match(src, /if \(act === "zhuyin"\) \{ openZhuyin\(\); return; \}/, "the home button starts a round");
});

test("玩法: 看注音選圖片 and 看圖片選注音 rounds", () => {
  const z = require("../js/zhuyin.js");
  const round = z.pickRound(2, () => 0.3, []);
  const pics = z.modeSteps(round, () => 0.3, 2, "sym2pic");
  assert.equal(pics.length, 4);
  pics.forEach((step) => {
    assert.equal(step.type, "sym2pic");
    assert.equal(step.cards.length, 3);
    assert.ok(step.cards.includes(step.key));
    assert.equal(z.WORDS_BY_KEY[step.key].sym, step.sym, "the answer is one of the symbol's picture words");
    assert.equal(step.spell, z.SPELL[step.word], "the whole word's spelling is shown");
  });
  assert.deepEqual(z.stepPrompt(pics[0]), ["看注音，是哪一張圖？"]);
  assert.deepEqual(z.againLines(pics[0]), ["看注音，是哪一張圖？"], "再聽一次 never says the word, which is the answer");
  assert.deepEqual(z.stepLines(pics[0], pics[1]), ["看注音，是哪一張圖？"], "never a silent question");
  // TY, 2027-01-01: 「注音題 看注音 猜圖片 不能念出注音本身」, at every level, in a round of its own
  // and in a mixed one.
  [1, 2, 3].forEach((level) => {
    const own = z.modeSteps(z.pickRound(level, undefined, []), undefined, level, "sym2pic");
    const mixed = z.randomSteps(z.pickRound(level, undefined, []), undefined, level, []);
    own.concat(mixed.filter((step) => step.type === "sym2pic")).forEach((step) => {
      const wrong = step.cards.find((key) => key !== step.key);
      const said = [z.stepLines(null, step), z.stepLines({ type: "find", sym: step.sym }, step), z.againLines(step)];
      said.forEach((lines) => assert.deepEqual(lines, ["看注音，是哪一張圖？"], `${level} ${step.word}`));
      assert.deepEqual(z.pickPic(step, wrong, 0, level).lines, ["再看一看。"], `${level} ${step.word}: first miss`);
    });
  });
  const syms = z.modeSteps(round, () => 0.3, 3, "pic2sym");
  syms.forEach((step) => {
    assert.equal(step.cards.length, 4);
    assert.deepEqual(z.stepPrompt(step), [step.word]);
  });
  assert.deepEqual(z.stepLines(null, syms[0]), [syms[0].word, "是哪一個注音？"]);
  assert.equal(z.modeSteps(round, () => 0.3, 2, "mix").some((step) => step.type === "find"), true);
});

test("玩法: no wrong choice that would also be right", () => {
  const z = require("../js/zhuyin.js");
  const first = (key) => z.WORDS_BY_KEY[key].spell.split(" ")[0];
  for (let i = 0; i < 300; i += 1) {
    for (const mode of ["sym2pic", "pic2sym"]) {
      for (const level of [1, 2, 3]) {
        z.modeSteps(z.pickRound(level, undefined, []), undefined, level, mode).forEach((step) => {
          assert.equal(new Set(step.cards).size, step.cards.length);
          assert.equal(new Set(step.cards.map((key) => z.WORDS_BY_KEY[key].spell)).size, step.cards.length, "spellings differ");
          step.cards.filter((card) => card !== step.key).forEach((card) => {
            assert.ok(!first(card).includes(step.sym), `${z.WORDS_BY_KEY[card].word}'s word also has ${step.sym}`);
            assert.notEqual(z.WORDS_BY_KEY[card].sym, step.sym);
          });
          step.cards.forEach((a) => step.cards.forEach((b) => assert.ok(a === b || !z.lookAlike(a, b), `${a} beside ${b}`)));
        });
      }
    }
  }
});

test("玩法: a tap in a picture question, and its stars", () => {
  const z = require("../js/zhuyin.js");
  const step = { type: "pic2sym", sym: "ㄅ", key: "dad", word: "爸爸", cards: ["dad", "grapes", "hat"] };
  const word = "爸爸";
  assert.deepEqual(z.pickPic(step, "dad", 0, 2), { ok: true, lines: ["你答對了！", word], coin: true, then: "next" });
  assert.deepEqual(z.pickPic(step, "grapes", 0, 2).lines, ["我們再聽一次。", word]);
  assert.deepEqual(z.pickPic(step, "grapes", 1, 2), { ok: false, lines: ["是這一個，看看它的注音。"], hint: true, then: "wait" });
  // 看注音選圖片: the word is said only when the right picture lights up.
  const read = Object.assign({}, step, { type: "sym2pic" });
  assert.deepEqual(z.pickPic(read, "hat", 0, 1), { ok: false, lines: ["再看一看。"], hint: false, then: "wait" });
  assert.deepEqual(z.pickPic(read, "hat", 0, 2), { ok: false, lines: ["再看一看。"], hint: false, then: "wait" });
  assert.deepEqual(z.pickPic(read, "hat", 1, 2), { ok: false, lines: [word], hint: true, then: "wait" });
  assert.deepEqual(z.pickPic(read, "hat", 1, 3).lines, ["再看一看。"]);
  assert.deepEqual(z.pickPic(read, "hat", 2, 3), { ok: false, lines: [word], hint: true, then: "wait" });
  assert.equal(z.pickPic(read, "ㄅ", 0, 3).ok, false, "a symbol is not a picture");
  const log = [{ type: "pic2sym", own: true }, { type: "pic2sym", own: false }, { type: "pic2sym", own: true }];
  assert.deepEqual(z.stars(log, { syms: ["ㄅ", "ㄆ", "ㄇ", "ㄈ"] }), { own: 2, total: 4 });
});

test("圖片詞: about thirty-six picture words per symbol (eleven for ㄦ), each drawn, spelled with the symbol in its first syllable, and recorded", () => {
  const z = require("../js/zhuyin.js");
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "../audio/manifest.json"), "utf8"));
  const clips = manifest.byText;
  assert.equal(z.WORDS.length, 1369);
  assert.equal(new Set(z.WORDS.map((w) => w.key)).size, z.WORDS.length, "one picture per word");
  assert.equal(new Set(z.WORDS.map((w) => w.word)).size, z.WORDS.length, "no word twice");
  assert.equal(new Set(z.WORDS.map((w) => w.spell)).size, z.WORDS.length, "no spelling twice");
  // Batch four (再多做20個) gave each symbol up to 20 more; some ran out of words a child knows.
  // ㄍ has one extra since 蝸牛 (ㄍㄨㄚ ㄋㄧㄡˊ in Taiwan, TY) moved there from ㄨ.
  z.SYMBOLS.forEach((row) => assert.equal(z.WORDS_OF[row.sym].length, { ㄅ: 38, ㄆ: 39, ㄇ: 39, ㄉ: 38, ㄊ: 38, ㄋ: 36, ㄌ: 38, ㄍ: 38, ㄎ: 36, ㄏ: 40, ㄐ: 39, ㄑ: 38, ㄒ: 39, ㄓ: 40, ㄔ: 38, ㄕ: 40, ㄖ: 26, ㄗ: 32, ㄘ: 38, ㄧ: 39, ㄨ: 40, ㄚ: 39, ㄛ: 39, ㄜ: 35, ㄝ: 35, ㄟ: 41, ㄠ: 38, ㄢ: 40, ㄣ: 40, ㄤ: 39, ㄦ: 12 }[row.sym] || 37, row.sym));
  assert.equal(z.WORDS_BY_KEY.snail.spell, "ㄍㄨㄚ ㄋㄧㄡˊ");
  // 稱謂 (TY: 加這 4 個): one family portrait, the asked person ringed; never two of them side by side.
  assert.equal(z.WORDS_BY_KEY["family-mom"].spell, "ㄇㄚ ㄇㄚ˙");
  assert.ok(z.lookAlike("family-mom", "family-grandma") && z.lookAlike("family-little-sister", "girl"));
  assert.equal(z.WORDS_BY_KEY.snail.sym, "ㄍ");
  const zhuyin = /^[\u3105-\u3129][\u3105-\u3129]*[ˊˇˋ˙]?$/;
  z.WORDS.forEach((w) => {
    const syllables = w.spell.split(" ");
    assert.equal(syllables.length, Array.from(w.word).length, `${w.word} ${w.spell}`);
    syllables.forEach((syl) => assert.match(syl, zhuyin, `${w.word} ${syl}`));
    assert.ok(syllables[0].includes(w.sym), `${w.word} starts with ${w.sym}`);
    assert.ok(fs.statSync(path.join(__dirname, "../img/zhuyin", `${w.pic}.webp`)).size > 2000, w.pic);
    assert.ok(clips[w.word], `${w.word} is recorded`);
  });
  assert.ok(z.lines().includes("螃蟹"), "the new words are in the recording list");
  assert.ok(z.lines().includes("鞭炮"), "the third batch is in the recording list");
  assert.ok(z.lines().includes("爆米花"), "the fourth batch is in the recording list");
  // TY 2026-12-22: 「不一樣的用簡編本」 — words the two dictionaries spell differently use 簡編本.
  assert.equal(z.WORDS_BY_KEY.fox.spell, "ㄏㄨˊ ㄌㄧˊ");
  assert.equal(z.WORDS_BY_KEY.market.spell, "ㄕˋ ㄔㄤˇ");
  assert.equal(z.WORDS_BY_KEY["running-fast"].sym, "ㄣ", "speech therapist ㄣ sheet words are in");
  assert.equal(z.WORDS_BY_KEY.sleeping.spell, "ㄕㄨㄟˋ ㄐㄧㄠˋ", "睡覺 as 簡編本 has it");
  assert.equal(z.WORDS_BY_KEY.three.spell, "ㄙㄢ", "三 as 簡編本 has it");
  ["red", "yellow", "blue", "green", "white", "black"].forEach((c) => assert.ok(z.WORDS_BY_KEY["color-" + c], c));
  assert.ok(z.lookAlike("bride", "groom") && z.lookAlike("groom", "bride"), "新娘 and 新郎 never side by side");
  assert.ok(z.lookAlike("fishing-rod", "fishing-pole"), "釣魚竿 and 魚竿 never side by side");
});

test("圖片詞: a round asks words the child has not had lately", () => {
  const z = require("../js/zhuyin.js");
  const round = { id: "mix", syms: ["ㄅ", "ㄆ", "ㄇ", "ㄈ"], title: "" };
  let recent = [];
  const asked = { ㄅ: [], ㄆ: [], ㄇ: [], ㄈ: [] };
  for (let i = 0; i < 37; i += 1) {
    const steps = z.modeSteps(round, undefined, 2, "sym2pic", recent);
    steps.forEach((step) => asked[step.sym].push(step.key));
    recent = z.seenWords(recent, steps);
  }
  Object.entries(asked).forEach(([sym, keys]) => assert.equal(new Set(keys).size, 37, `${sym}: ${keys}`));
  // All of ㄈ's 37 seen: the one seen longest ago comes back.
  const oldest = recent.find((key) => z.WORDS_BY_KEY[key].sym === "ㄈ");
  assert.equal(z.pickWord("ㄈ", undefined, recent).key, oldest);
  assert.ok(z.seenWords(z.WORDS.map((w) => w.key), []).length <= 200);
  assert.deepEqual(z.seenWords(["nope", "dad"], [{ key: "crab" }, { key: "dad" }]), ["crab", "dad"]);
});

test("picture questions come up most (TY: 增加選圖片 或是 圖片選注音的出現率)", () => {
  const zy = require("../js/zhuyin.js");
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 50; i += 1) {
      const round = zy.pickRound(level, Math.random, []);
      const types = zy.randomSteps(round, Math.random, level, []).map((s) => s.type).filter((t) => t !== "meet" && t !== "say");
      const count = (t) => types.filter((x) => x === t).length;
      if (level === 1) {
        assert.equal(count("sym2pic"), 2, "簡單: two 看注音選圖片");
        assert.equal(count("find"), 1, "簡單: one 選字卡");
      } else {
        assert.equal(count("sym2pic"), 2, `${level}: two 看注音選圖片`);
        assert.equal(count("pic2sym"), 2, `${level}: two 看圖片選注音`);
        assert.equal(count("find"), 1);
        assert.equal(count("spell"), 1);
      }
    }
  });
});

test("pictures a child would call by another picture's word never stand beside that picture", () => {
  // 2027-01-02: seen without the word, 天線 is 「房子」, 屋簷 「貓咪」, 蚊帳 「床」
  [["antenna", "house"], ["eaves", "cat"], ["mosquito-net", "bed"], ["beehive", "bee"], ["yurt", "house"]].forEach(([a, b]) => {
    assert.ok(zy.lookAlike(a, b) && zy.lookAlike(b, a), `${a} ${b}`);
  });
});
