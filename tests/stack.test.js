const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const english = require("../js/english.js");
const stack = require("../js/stack.js");
const art = require("../js/stack-art.js");
const monster = require("../js/stack-monster.js");
const zoo = require("../js/stack-zoo.js");
const monsterArt = require("../js/stack-monster-art.js");
const bank = require("../js/question-bank.js");

// 疊漢堡, 疊冰淇淋 (TY, 2027-01-01: 「英文是不是能也有像是注音蓋大樓的單元 像是蓋漢堡 或是 疊冰淇淋」).
const repo = path.join(__dirname, "..");
const read = (...file) => fs.readFileSync(path.join(repo, ...file), "utf8");
const manifest = JSON.parse(read("audio", "manifest.json"));
const app = read("js", "app.js");
const said = (line) => manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line]));
const KINDS = Object.keys(stack.KINDS);

const STACKED = ["burger", "color", "flavor"];
const OLD = STACKED.flatMap((kind) => stack.KINDS[kind].ids);

test("85 words; each has a drawing, a picture and both recordings", () => {
  assert.equal(stack.IDS.length, 85);
  assert.equal(new Set(stack.IDS.map(stack.wordOf)).size, 84, "orange is a fruit and a colour");
  assert.equal(new Set(OLD).size, 56, "46 foods, 15 of them also flavours, and 10 colours");
  assert.deepEqual(stack.IDS.filter((id) => !OLD.includes(id)).sort(), stack.KINDS.animal.ids.filter((id) => id !== "fish").concat(monster.PARTS).sort(), "a fish is food and an animal");
  stack.IDS.forEach((id) => {
    assert.ok(said(stack.line(id)), id);
    assert.ok(stack.isCard(id) || id === "orange-color", `${id} has a card in 學英文`);
    assert.ok(stack.zhOf(id));
  });
  stack.KINDS.burger.ids.concat(stack.KINDS.flavor.ids, stack.KINDS.animal.ids).forEach((id) => assert.ok(fs.existsSync(path.join(repo, "img", "zhuyin", `${stack.picOf(id)}.webp`)), id));
  stack.KINDS.burger.ids.forEach((id) => assert.ok(art.L[id] && art.L[id].h > 0, id));
  stack.KINDS.color.ids.forEach((id) => assert.ok(art.COL[id], id));
  stack.KINDS.flavor.ids.forEach((id) => assert.ok(art.FLA[id], id));
  assert.deepEqual(zoo.ids.slice().sort(), stack.KINDS.animal.ids.slice().sort());
  // A red mushroom with white dots looks like a poisonous one.
  assert.equal(stack.picOf("mushroom"), "shiitake");
  STACKED.forEach((kind) => {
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
  assert.deepEqual(stack.askLines(["lion", "pig"], "zoo"), ["我要找", "en:lion", "還有", "en:pig"]);
  assert.equal(stack.endLine(10, "zoo"), "你疊了十隻動物，摘到星星了！");
  assert.equal(stack.endLine(3, "monster", true), stack.LINES.danceTwo);
  // A colour with a part: one recording as the question, word by word in the explanation.
  assert.equal(stack.PHRASES.length, 70);
  stack.PHRASES.forEach((id) => assert.ok(said(stack.line(id)), id));
  assert.deepEqual(stack.askLines(["orange-color tail"]), ["我要", "en:orange tail"]);
  assert.deepEqual(stack.named("yellow tail"), ["黃色是", "en:yellow", "尾巴是", "en:tail"]);
});

test("a word is met before it is wanted, at most five new ones a game; ten layers; what is wanted is among the cards and cannot be mixed up", () => {
  [1, 2, 3].forEach((level) => stack.TURNS.forEach((kind, count) => {
    if (kind === "monster") return; // below
    for (let i = 0; i < 30; i += 1) {
      const ids = stack.KINDS[kind].ids;
      const met = ids.filter((id) => stack.isCard(id) && Math.random() < i / 30);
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
      for (let game = 0; game < 100; game += 1) {
        const round = stack.round(saved, level, [...met], times);
        const before = (saved.had || {})[round.kind] || [];
        if (round.kind === "burger") {
          const strange = round.words.filter((id) => odd.includes(id)).length;
          assert.equal(round.words.length, 10);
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

test("every second round of 學英文 is a game; the four take turns; every word comes round", () => {
  assert.equal(stack.turn(undefined), true);
  assert.equal(stack.turn({ last: "stack" }), false);
  assert.equal(stack.turn({ last: "" }), true);
  stack.TURNS.forEach((kind, i) => assert.equal(stack.KINDS[kind].game, ["burger", "zoo", "ice", "monster"][i % 4]));
  [1, 2, 3].forEach((level) => {
    const met = [];
    const times = {};
    const seen = new Set();
    for (let count = 0; count < 60; count += 1) {
      const { kind, words } = stack.round({ count }, level, met, times, null, "bobo");
      words.forEach((id) => { seen.add(id); met.push(id); times[stack.playKey(id, kind)] = count + 1; });
    }
    assert.equal(seen.size, 85, `level ${level}`);
  });
});

test("動物疊羅漢: the child's own pet asks and is not in the tower; any animal can lie on any other, and none falls out of the picture", () => {
  for (let i = 0; i < 40; i += 1) {
    const round = stack.round({ count: 1 }, 1 + (i % 3), english.WORD_SYMS, {}, null, i % 2 ? "cat" : "chick");
    assert.equal(round.who[0], i % 2 ? "cat" : "chick");
    assert.ok(!round.words.includes(i % 2 ? "cat" : "chicken"));
  }
  const ten = stack.KINDS.animal.ids.slice(0, 10);
  const html = zoo.tower(ten, true, "pet.webp", true) + zoo.ids.map((id) => zoo.animal(id, "happy") + zoo.animal(id, "laugh", true)).join("");
  assert.doesNotMatch(html, /undefined|NaN/);
  assert.equal((zoo.tower(ten).match(/data-layer=/g) || []).length, 10);
  assert.ok(zoo.tower(ten).lastIndexOf("data-layer=") < zoo.tower(ten).indexOf("data-head="), "the heads are over all the bodies");
  assert.ok(zoo.tower(ten, true, "p", true).includes("zoo-star") && !zoo.tower(ten.slice(0, 4), true, "p", false).includes("zoo-star"), "the star is for ten");
  for (let n = 1; n <= 10; n += 1) { const to = zoo.fallen(n); assert.equal(to.each.length, n); assert.ok(to.high > 150 && to.high < 560 && !/NaN|undefined/.test(to.top + to.each.join(""))); }
});

// TY, 2027-01-02: 「動物重複率有點高」.
test("動物疊羅漢: ten different animals at every level once enough are known; towers mix, and no animal stays away long", () => {
  const { ids } = stack.KINDS.animal;
  const rest = stack.IDS.filter((id) => stack.isCard(id) && !ids.includes(id));
  [1, 2, 3].forEach((level) => [0, 3, 5, 10, 21].forEach((known) => ["bobo", "cat"].forEach((pet) => {
    for (let i = 0; i < 5; i += 1) {
      const met = new Set(rest.concat(ids.slice().sort(() => Math.random() - 0.5).slice(0, known)));
      const times = {};
      const towers = [];
      let saved = { count: 0 };
      for (let game = 0, at = 0; game < 48; game += 1) {
        const before = ids.filter((id) => id !== pet && met.has(id)).length;
        const round = stack.round(saved, level, [...met], times, null, pet);
        const meets = round.steps.filter((step) => step.type === "st-meet").map((step) => step.id);
        const asked = round.steps.filter((step) => step.type === "st-order");
        const wants = asked.flatMap((step) => step.want);
        if (round.kind === "animal") {
          assert.equal(wants.length, 10);
          assert.equal(new Set(wants).size, Math.min(10, before + 5), `${before} known: ${wants}`);
          assert.ok(meets.length <= 5);
          asked.forEach((step) => { assert.equal(step.cards.length, level + 1); step.cards.forEach((id) => assert.ok(before < 5 || met.has(id) || meets.includes(id), `${id} is among the cards and was never met`)); });
          // Nobody can tell the right one by what lies in the tower already.
          if (before >= 15) asked.forEach((step, at) => { const there = asked.slice(0, at).flatMap((one) => one.want); step.cards.forEach((id) => assert.ok(!there.includes(id), `${id} lies there already`)); });
          const same = (back) => wants.filter((id) => towers[towers.length - back].includes(id)).length;
          if (before === ids.filter((id) => id !== pet).length && towers.length > 5) {
            assert.equal(same(1), 3, "three of the last tower");
            assert.ok(same(2) <= 7, "and not the tower before it again");
            const lately = towers.slice(-2).concat([wants]).flat();
            ids.filter((id) => id !== pet).forEach((id) => assert.ok(lately.includes(id), `${id} in one of three towers`));
          }
          towers.push(wants);
        }
        meets.forEach((id) => met.add(id));
        wants.forEach((id) => { at += 1; times[stack.playKey(id, round.kind)] = at; });
        saved = { count: game + 1, had: Object.assign({}, saved.had, { [round.kind]: round.words }) };
      }
    }
  })));
  // A tower of five animals, each twice, that was left halfway before this change goes on.
  const five = ids.slice(0, 5);
  const steps = five.concat(five).map((id, i) => ({ type: "st-order", want: [id], cards: [id, five[(i + 1) % 5]] })).concat([{ type: "st-end" }, { type: "say", sym: five[0] }]);
  assert.equal(stack.canResume({ round: { day: "2027-01-02", level: 1, kind: "animal", words: five, who: ["bobo", "dog", "cat", "bear", "fox"], layers: five.concat(five.slice(0, 2)), steps, at: 7 } }, "2027-01-02", 1), true);
});

// TY, 2027-01-02: 「漢堡冰淇淋也改」.
test("疊漢堡, 疊冰淇淋: ten different layers at every level once enough words are known; the cards do not give the right one away", () => {
  const color = "orange-color"; // no card of 學英文: its time says that it was met
  [1, 2, 3].forEach((level) => STACKED.forEach((kind) => [0, 3, 5, 10, 46].forEach((known) => {
    const { ids } = stack.KINDS[kind];
    for (let i = 0; i < 6; i += 1) {
      const some = ids.slice().sort(() => Math.random() - 0.5).slice(0, known);
      const met = new Set(some.filter((id) => id !== color));
      const times = some.includes(color) ? { [stack.playKey(color)]: 1 } : {};
      const knows = (id) => met.has(id) || times[stack.playKey(id, kind)] > 0;
      let had = {};
      for (let game = 0, at = 1; game < 8; game += 1) {
        const before = ids.filter(knows).length;
        const round = stack.round({ count: stack.TURNS.indexOf(kind), had }, level, [...met], times, null, "bobo");
        const meets = round.steps.filter((step) => step.type === "st-meet").map((step) => step.id);
        const asked = round.steps.filter((step) => step.type === "st-order");
        const wants = asked.flatMap((step) => step.want);
        assert.ok(wants.length === 10 && meets.length <= 5);
        assert.equal(new Set(wants).size, Math.min(10, before + 5), `${kind}, ${before} known: ${wants}`);
        asked.forEach((step, k) => {
          assert.equal(step.cards.length, level + 1);
          // With fewer than ten words a close pair can leave too few, and a new picture fills the row.
          step.cards.forEach((id) => assert.ok(before < 5 || knows(id) || meets.includes(id), `${id} is among the cards and was never met`));
          const there = asked.slice(0, k).flatMap((one) => one.want);
          // Of the 15 flavours only five are left at the end, and close ones are never side by side: a wrong one may lie
          // there then, but one that does not is always among them if there is any.
          const wrong = step.cards.filter((id) => !step.want.includes(id));
          const free = ids.filter((id) => (knows(id) || meets.includes(id)) && !there.includes(id) && step.want.every((want) => stack.besides(want, id)));
          if (before >= 10 && free.length) assert.ok(wrong.some((id) => !there.includes(id)), `only ${step.want} does not lie there yet`);
          if (before >= 25) assert.ok(!wrong.some((id) => there.includes(id)), `${wrong}: one lies there already`);
        });
        // Of 15 flavours ten are in a game: the five left out come next time.
        if (kind === "flavor" && before === ids.length && game) assert.equal(wants.filter((id) => had[kind].includes(id)).length, 5);
        meets.filter((id) => id !== color).forEach((id) => met.add(id));
        wants.forEach((id) => { at += 1; times[stack.playKey(id, kind)] = at; });
        had = { [kind]: round.words };
      }
    }
  })));
});

test("做小怪獸: ten wishes, about colours only or parts only; every word was met; one right card; the monster is always whole", () => {
  const { isColor, partOf, colorOf, PARTS, COLORS } = monster;
  const ids = stack.KINDS.monster.ids;
  let ones = 0;
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 200; i += 1) {
      const met = ids.filter((id) => stack.isCard(id) && Math.random() < i / 150);
      const times = i > 100 ? { "stack-orange-color": 5 } : {};
      const round = stack.round({ count: 3 }, level, met, times, null, "bobo");
      const meets = round.steps.filter((step) => step.type === "st-meet").map((step) => step.id);
      const asked = round.steps.filter((step) => step.type === "st-order");
      assert.equal(asked.length, stack.TOP);
      assert.ok(meets.length <= 5 && new Set(meets).size === meets.length);
      if (level === 1) assert.equal(round.looks.length, 2, "two small ones at 簡單");
      if (round.looks.length === 1) ones += 1;
      asked.forEach((step, at) => {
        assert.equal(step.want.length, 1);
        const [want] = step.want;
        assert.equal(step.cards.length, level + 1);
        assert.equal(new Set(step.cards).size, level + 1);
        assert.ok(step.cards.includes(want));
        // All colours, all parts, or all parts in a colour.
        const sort = (id) => `${Boolean(partOf(id))}${Boolean(colorOf(id))}`;
        assert.equal(new Set(step.cards.map(sort)).size, 1, step.cards.join());
        if (monster.words(want).length === 2) {
          assert.equal(level, 3);
          assert.equal(new Set(step.cards.map(partOf)).size, 2);
          assert.equal(new Set(step.cards.map(colorOf)).size, 2);
          assert.ok(!monster.FACE.includes(partOf(want)));
        }
        step.cards.filter(isColor).forEach((a) => step.cards.forEach((b) => assert.ok(a === b || stack.besides(a, b), `${a} beside ${b}`)));
        monster.words(want).forEach((id) => assert.ok(meets.includes(id) || met.includes(id) || (id === "orange-color" && times["stack-orange-color"]), `${id} was met`));
        if (at && asked[at - 1].m === step.m) assert.notEqual(asked[at - 1].want[0], want);
      });
      round.looks.forEach((look, m) => {
        assert.ok(monster.isLook(look));
        const wants = asked.filter((step) => step.m === m).flatMap((step) => step.want);
        assert.ok(isColor(wants[0]), "the body gets its colour first");
        assert.equal(new Set(wants.map((id) => partOf(id) || id)).size, wants.length, "nothing twice on one monster");
        const one = monster.state(look, wants, wants);
        assert.deepEqual(monster.clean(one), one, "it can be kept in the album");
        assert.ok(one.body && one.parts.eyes && one.parts.mouth);
        assert.ok(!monster.clash(one.body, "spots", one.spots) && !monster.clash(one.body, "belly", one.belly));
        assert.doesNotMatch(monsterArt.monster(one) + monsterArt.monster(one, { dance: true, mood: "laugh" }), /undefined|NaN/);
      });
      const saved = { round: { day: "2027-01-02", level, kind: "monster", words: round.words, who: round.who, looks: round.looks, layers: [asked[0].want[0]], steps: round.steps, at: 2 } };
      assert.equal(stack.canResume(saved, "2027-01-02", level), true);
      assert.equal(stack.canResume({ round: Object.assign({}, saved.round, { looks: [] }) }, "2027-01-02", level), false);
    }
  });
  assert.ok(ones > 50, "one monster with ten different things once enough is known");
  PARTS.forEach((part) => monster.STYLES[part].forEach((style) => assert.ok(monsterArt.STYLES[part][style], `${part} ${style}`)));
  assert.ok(!monster.STYLES.eyes.includes("one"), "the word is eyes");
  COLORS.forEach((color) => assert.ok(monsterArt.PAINT[color]));
  ids.concat(stack.PHRASES).forEach((id) => assert.doesNotMatch(monsterArt.card(id), /undefined|NaN/));
  assert.deepEqual(monster.album([{ shape: "x" }, null, "a"]), []);
  assert.deepEqual(monster.album("no"), []);
});

test("the words count in 學英文: its bank, its levels; a game left halfway goes on the same day only", () => {
  const from = (name) => require(`../js/${name}.js`);
  const all = bank.make({ data: from("data"), zhuyin: from("zhuyin"), house: from("zy-house"), english, taigi: from("taigi"), math: from("math"), explore: from("explore"), moles: from("moles") });
  stack.IDS.forEach((id) => assert.equal(all.part("english", `${stack.wordOf(id)}/stack`), "0.words", id));
  assert.deepEqual(english.roundScore([{ type: "stack", own: true }, { type: "stack", own: false }], 1), { level: 1, right: 1, total: 2 });
  assert.deepEqual(english.stars([{ type: "say", own: true }], { syms: ["egg", "ham", "corn"], say: ["egg", "ham"] }), { own: 1, total: 2 });
  const round = stack.round({ count: 2 }, 2, [], {});
  const saved = { round: { day: "2027-01-01", level: 2, kind: round.kind, words: round.words, who: round.who, layers: [round.words[0]], steps: round.steps, at: 6 } };
  assert.equal(stack.canResume(saved, "2027-01-01", 2), true);
  assert.equal(stack.canResume(saved, "2027-01-02", 2), false);
  assert.equal(stack.canResume(saved, "2027-01-01", 1), false);
  ["steps", "who", "layers", "words"].forEach((key) => assert.equal(stack.canResume({ round: Object.assign({}, saved.round, { [key]: ["gone"] }) }, "2027-01-01", 2), key === "words", key));
  assert.match(read("js", "store.js"), /englishStack:/);
  assert.match(app, /if \(stResume\(level\)\) return;\s*if \(stackApi\.turn\(stBox\(\)\)\) \{ if \(bubbleApi\.turn\(stBox\(\)\)\) bbOpen\(level\); else stOpen\(level\); return; \}/);
});

test("the bubble shows a loudspeaker and not what is wanted; a second miss is explained before 下一題 opens", () => {
  const parts = app.slice(app.indexOf("function stParts("), app.indexOf("function renderStack("));
  assert.match(parts, /st\.got\.includes\(id\) \? .*stackArt\.big\(game, id, look\).* : stackArt\.SPEAKER/);
  const wrong = app.slice(app.indexOf("function stWrong("), app.indexOf("function stKeep("));
  assert.match(wrong, /holdNext\(en\)[\s\S]*freeNext\(en\)/);
  const html = read("index.html");
  assert.ok(html.indexOf("js/stack.js") > html.indexOf("js/english.js") && html.indexOf("js/stack.js") > html.indexOf("js/stack-monster.js") && html.indexOf("js/stack-monster-art.js") > html.indexOf("js/stack-zoo.js") && html.indexOf("js/stack-art.js") > html.indexOf("js/stack-monster-art.js") && html.includes("css/stack.css"));
});
