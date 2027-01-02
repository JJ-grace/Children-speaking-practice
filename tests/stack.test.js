const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const english = require("../js/english.js");
const stack = require("../js/stack.js");
const art = require("../js/stack-art.js");
const bank = require("../js/question-bank.js");

// 疊漢堡, 疊冰淇淋 (TY, 2027-01-01: 「英文是不是能也有像是注音蓋大樓的單元 像是蓋漢堡 或是 疊冰淇淋」).
const repo = path.join(__dirname, "..");
const read = (...file) => fs.readFileSync(path.join(repo, ...file), "utf8");
const manifest = JSON.parse(read("audio", "manifest.json"));
const app = read("js", "app.js");
const said = (line) => manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line]));
const KINDS = Object.keys(stack.KINDS);

test("46 foods on a burger, 10 colours, 15 flavours; each has a drawing, a picture and both recordings", () => {
  assert.deepEqual(KINDS.map((kind) => stack.KINDS[kind].ids.length), [46, 10, 15]);
  KINDS.forEach((kind) => assert.equal(new Set(stack.KINDS[kind].ids.map(stack.wordOf)).size, stack.KINDS[kind].ids.length));
  assert.equal(stack.IDS.length, 56);
  assert.equal(new Set(stack.IDS).size, 56);
  stack.IDS.forEach((id) => {
    assert.ok(said(stack.line(id)), id);
    assert.ok(stack.isCard(id) || id === "orange-color", `${id} has a card in 學英文`);
    assert.ok(stack.zhOf(id));
  });
  stack.KINDS.burger.ids.concat(stack.KINDS.flavor.ids).forEach((id) => assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${stack.picOf(id)}.webp`)), id));
  stack.KINDS.burger.ids.forEach((id) => assert.ok(art.L[id] && art.L[id].h > 0, id));
  stack.KINDS.color.ids.forEach((id) => assert.ok(art.COL[id], id));
  stack.KINDS.flavor.ids.forEach((id) => assert.ok(art.FLA[id], id));
  // A red mushroom with white dots looks like a poisonous one.
  assert.equal(stack.picOf("mushroom"), "shiitake");
  KINDS.forEach((kind) => {
    const { game, ids } = stack.KINDS[kind];
    assert.doesNotMatch(art.tower(game, ids.slice(0, 10), true, true) + ids.map((id) => art.card(game, id) + art.big(game, id)).join(""), /undefined|NaN/);
  });
});

test("everything said is recorded; the question is in Chinese and Jenny says the word alone", () => {
  stack.lines().forEach((line) => { assert.ok(said(line), line); assert.doesNotMatch(line, /[A-Za-z]/); });
  assert.deepEqual(stack.askLines(["cheese"]), ["我要", "en:cheese"]);
  assert.deepEqual(stack.askLines(["cheese", "egg"]), ["我要", "en:cheese", "還有", "en:egg"]);
  assert.deepEqual(stack.askLines(["orange-color"]), ["我要", "en:orange"]);
  assert.deepEqual(stack.meetLines("ham"), ["火腿是", "en:ham", "跟我說", "en:ham"]);
  assert.deepEqual(stack.meetLines("orange-color"), ["橘色是", "en:orange", "跟我說", "en:orange"]);
  assert.deepEqual(stack.missLines("corn", ["ham"]), ["玉米是", "en:corn", "我要", "en:ham"]);
  assert.deepEqual(stack.rightLines("ham", ["egg"]), ["en:ham", "還有", "en:egg"]);
  assert.deepEqual(stack.showLines(["ham"]), ["en:ham", "在這裡。", "火腿是", "en:ham"]);
  // An order never gives the Chinese away.
  stack.IDS.forEach((id) => assert.ok(!stack.askLines([id]).some((line) => line.includes(stack.zhOf(id))), id));
  assert.equal(stack.endLine(2, "burger"), "你疊了兩層漢堡，我要吃囉！");
  assert.equal(stack.endLine(10, "ice"), "你疊了十球冰淇淋，大家一起來吃！");
  assert.equal(stack.endLine(0, "ice"), stack.LINES.none);
});

test("a word is met before it is wanted, at most five new ones a game; ten layers; what is wanted is among the cards and cannot be mixed up", () => {
  [1, 2, 3].forEach((level) => stack.TURNS.forEach((kind, count) => {
    for (let i = 0; i < 60; i += 1) {
      const ids = stack.KINDS[kind].ids;
      const met = ids.filter((id) => stack.isCard(id) && Math.random() < i / 60);
      const times = i % 2 ? { "stack-orange-color": 5 } : {};
      const round = stack.round({ count }, level, met, times);
      const meets = round.steps.filter((step) => step.type === "st-meet").map((step) => step.id);
      const asked = round.steps.filter((step) => step.type === "st-order");
      const wants = asked.flatMap((step) => step.want);
      assert.equal(round.kind, kind);
      assert.ok(meets.length <= 5 && new Set(meets).size === meets.length);
      assert.equal(wants.length, stack.TOP);
      wants.forEach((id) => assert.ok(meets.includes(id) || met.includes(id) || (id === "orange-color" && i % 2), `${id} was met`));
      assert.ok(new Set(round.words).size >= Math.min(5, ids.length), `${round.words}`);
      if (level === 1) for (let k = 1; k < wants.length; k += 1) assert.notEqual(wants[k], wants[k - 1], "never the same twice in a row");
      asked.forEach((step) => {
        assert.equal(step.want.length, level === 3 ? 2 : 1);
        assert.equal(step.cards.length, level + 1);
        assert.equal(new Set(step.cards).size, level + 1);
        step.want.forEach((id) => assert.ok(step.cards.includes(id)));
        step.cards.forEach((a) => { assert.ok(ids.includes(a)); step.cards.forEach((b) => assert.ok(a === b || (stack.besides(a, b) && stack.besides(b, a)), `${a} beside ${b}`)); });
      });
      assert.deepEqual(round.steps.slice(-3).map((step) => step.type), ["st-end", "say", "say"]);
      round.say.forEach((sym) => assert.ok(round.words.includes(sym) && english.isWord(sym)));
      assert.equal(new Set(round.who).size, 5);
    }
  }));
});

test("colours and flavours are never in one game; close pictures and sounds never side by side", () => {
  const { color, flavor, burger } = stack.KINDS;
  assert.ok(!color.ids.some((id) => flavor.ids.includes(id) || burger.ids.includes(id)));
  assert.ok(!flavor.ids.includes("orange"), "with ice cream orange is only a colour");
  [["apple", "tomato"], ["avocado", "pear"], ["orange", "peach"], ["mango", "lemon"], ["milk", "juice"], ["rice", "ice cream"], ["sausage", "meat"], ["crab", "shrimp"], ["fries", "potato"],
    ["pizza", "cheese"], ["octopus", "fish"], ["apple", "pineapple"], ["tomato", "potato"], ["peach", "pear"], ["ham", "bacon"], ["ham", "meat"], ["tomato", "ketchup"], ["pink", "red"], ["lemon", "banana"]].forEach(([a, b]) => assert.ok(!stack.besides(a, b) && !stack.besides(b, a), `${a} beside ${b}`));
});

// TY, 2027-01-02: 「水果也都可以加 不用管漢堡能不能吃 食物都可以加」.
test("every fruit and every food may be on a burger; a game has odd and usual ones, and none of the burger before", () => {
  const { ids, odd } = stack.KINDS.burger;
  english.WORD_GROUPS.filter((group) => ["fruits", "food", "toppings"].includes(group.id)).forEach((group) => group.items.forEach(([word]) => assert.ok(ids.includes(word), word)));
  assert.ok(odd.every((id) => ids.includes(id)) && odd.length === 24);
  [english.WORD_SYMS, english.WORD_SYMS.filter((sym) => !["food", "toppings"].includes(english.BY_SYM[sym].group)).concat(ids.slice(0, 18))].forEach((known) => [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 20; i += 1) {
      const met = new Set(known);
      const times = {};
      const seen = new Set();
      let saved = { count: 0 };
      for (let game = 0; game < 50; game += 1) {
        const round = stack.round(saved, level, [...met], times);
        const before = (saved.had || {})[round.kind] || [];
        if (round.kind === "burger") {
          const strange = round.words.filter((id) => odd.includes(id)).length;
          assert.equal(round.words.length, stack.RULES[level].words);
          assert.ok(Math.abs(strange - (round.words.length - strange)) <= 1, `${round.words}`);
          assert.ok(!round.words.some((id) => before.includes(id)), `${before} then ${round.words}`);
          round.words.forEach((id) => seen.add(id));
        }
        round.words.forEach((id) => { met.add(id); times[stack.playKey(id, round.kind)] = game + 1; });
        saved = { count: game + 1, had: Object.assign({}, saved.had, { [round.kind]: round.words }) };
      }
      assert.ok(seen.size >= 44, `${seen.size} foods in 25 burgers`);
    }
  }));
  assert.notEqual(stack.playKey("apple", "burger"), stack.playKey("apple", "flavor"));
  assert.match(app, /had: Object\.assign\(\{\}, had, \{ \[en\.stack\.kind\]: en\.stack\.words \}\)/);
});

test("every second round of 學英文 is a game; burger and ice cream take turns; every word comes", () => {
  assert.equal(stack.turn(undefined), true);
  assert.equal(stack.turn({ last: "stack" }), false);
  assert.equal(stack.turn({ last: "" }), true);
  stack.TURNS.forEach((kind, i) => assert.equal(kind === "burger", i % 2 === 0));
  [1, 2, 3].forEach((level) => {
    const met = [];
    const times = {};
    const seen = new Set();
    for (let count = 0; count < 26; count += 1) {
      const { kind, words } = stack.round({ count }, level, met, times);
      words.forEach((id) => { seen.add(id); met.push(id); times[stack.playKey(id, kind)] = count + 1; });
    }
    assert.equal(seen.size, 56, `level ${level}`);
  });
});

test("the words count in 學英文: its bank, its levels; a game left halfway goes on the same day only", () => {
  const from = (name) => require(`../js/${name}.js`);
  const all = bank.make({ data: from("data"), zhuyin: from("zhuyin"), house: from("zy-house"), english, taigi: from("taigi"), math: from("math"), explore: from("explore"), moles: from("moles") });
  stack.IDS.forEach((id) => assert.equal(all.part("english", `${stack.wordOf(id)}/stack`), "0.words", id));
  assert.deepEqual(english.roundScore([{ type: "stack", own: true }, { type: "stack", own: false }], 1), { level: 1, right: 1, total: 2 });
  assert.deepEqual(english.stars([{ type: "say", own: true }], { syms: ["egg", "ham", "corn"], say: ["egg", "ham"] }), { own: 1, total: 2 });
  const round = stack.round({ count: 1 }, 2, [], {});
  const saved = { round: { day: "2027-01-01", level: 2, kind: round.kind, words: round.words, who: round.who, layers: [round.words[0]], steps: round.steps, at: 6 } };
  assert.equal(stack.canResume(saved, "2027-01-01", 2), true);
  assert.equal(stack.canResume(saved, "2027-01-02", 2), false);
  assert.equal(stack.canResume(saved, "2027-01-01", 1), false);
  ["steps", "who", "layers", "words"].forEach((key) => assert.equal(stack.canResume({ round: Object.assign({}, saved.round, { [key]: ["gone"] }) }, "2027-01-01", 2), key === "words", key));
  assert.match(read("js", "store.js"), /englishStack:/);
  assert.match(app, /if \(stResume\(level\)\) return;\s*if \(stackApi\.turn\(stBox\(\)\)\) \{ stOpen\(level\); return; \}/);
});

test("the bubble shows a loudspeaker and not what is wanted; a second miss is explained before 下一題 opens", () => {
  const parts = app.slice(app.indexOf("function stParts("), app.indexOf("function renderStack("));
  assert.match(parts, /st\.got\.includes\(id\) \? .*stackArt\.big\(game, id\).* : stackArt\.SPEAKER/);
  const wrong = app.slice(app.indexOf("function stWrong("), app.indexOf("function stKeep("));
  assert.match(wrong, /holdNext\(en\)[\s\S]*freeNext\(en\)/);
  const html = read("index.html");
  assert.ok(html.indexOf("js/stack.js") > html.indexOf("js/english.js") && html.indexOf("js/stack-art.js") > html.indexOf("js/stack.js") && html.includes("css/stack.css"));
});
