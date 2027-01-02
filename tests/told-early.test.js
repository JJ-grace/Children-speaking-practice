// A question for the ear or for thinking must not show its answer in its own words (TY, 2027-01-02, on 學英文: 「M在哪裡
// 題目文字把M打出來了」). 找一樣的積木, 走迷宮, 描寫 and 連連看 show the symbol on purpose: there the eye has to find it.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
require("../js/zhuyin.js");
const english = require("../js/english.js");
const math = require("../js/math.js");
const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");

test("學英文 找一找: the letter, number or word is only heard, and written once it is answered or shown", () => {
  english.SYMBOLS.concat(english.NUMBERS, english.WORDS).forEach(({ sym, zh }) => {
    const step = { type: "find", sym };
    const asked = english.findAsk(step).join("");
    assert.ok(!asked.includes(sym) && !(zh && asked.includes(zh)) && !/[A-Za-z0-9]/.test(asked), `${sym}: ${asked}`);
    assert.deepEqual(english.stepPrompt(step), [english.letterLine(sym), english.LINES.where], "but it is said");
    assert.deepEqual(english.findAsk(step, { told: true }), [sym, english.LINES.where]);
    assert.deepEqual(english.findAsk(step, { answered: true }), [sym, ""]);
  });
});

test("no line above the cards writes what the question is about", () => {
  const leads = app.match(/<p class="lead[^"]*">[^`]*?<\/p>/g) || [];
  assert.ok(leads.length > 15, `${leads.length} lines`);
  leads.forEach((line) => assert.doesNotMatch(line, /step\.(sym|key|right|word|spell|glyph)\b/, line));
  // 「再找找ㄅ。」 after a wrong card of 認識注音 is only said.
  assert.match(app, /\$\{answered && zy\.say \? `/);
});

test("學數學: the number to tap does not stand in the question", () => {
  let n = 0;
  [1, 2, 3].forEach((level) => math.DECKS.concat("mixed").forEach((deck) => Array.from({ length: 12 }).forEach(() => {
    math.playRound(level, { met: math.KEYS, known: math.KEYS, deck }).steps.forEach((step) => {
      // 「哪一盤有 3 個？」: the plates show things to count, not the number.
      if (!step.cards || step.type === "match") return;
      n += 1;
      const ask = math.askText(step);
      assert.ok(!(ask.match(/\d+/g) || []).includes(String(step.right)), `${step.key}: ${ask} ${step.right}`);
    });
  })));
  assert.ok(n > 300, `${n} questions`);
});
