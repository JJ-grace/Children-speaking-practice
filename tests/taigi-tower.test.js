const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const stack = require("../js/stack.js");
const zoo = require("../js/stack-zoo.js");
const taigi = require("../js/taigi.js");
const tower = require("../js/taigi-tower.js");

// 動物疊羅漢 in 學台語 (TY, 2027-01-02: 「疊羅漢也做台語版」).
const repo = path.join(__dirname, "..");
const read = (...file) => fs.readFileSync(path.join(repo, ...file), "utf8");
const manifest = JSON.parse(read("audio", "manifest.json"));
const all = tower.IDS.reduce((progress, id) => taigi.meetCard(progress, tower.entryOf(id).deck, tower.entryOf(id).key), null);

test("20 animals, each a card of 學台語 with the dictionary's recording and a drawing that lies down", () => {
  assert.equal(tower.IDS.length, 20);
  assert.deepEqual(stack.KINDS.animal.ids.filter((id) => !tower.IDS.includes(id)), ["panda"], "the dictionary has no word for it");
  tower.IDS.forEach((id) => {
    const entry = tower.entryOf(id);
    assert.ok(entry && zoo.ids.includes(id), id);
    assert.equal(tower.idOf(entry.key), id);
    assert.equal(manifest.byText[tower.line(id)], `audio/taigi/${entry.audio}.mp3`);
    assert.equal(entry.say, "", `${entry.key}: clear from its picture, so it is never explained in Mandarin`);
  });
  assert.equal(new Set(tower.IDS.map((id) => tower.entryOf(id).key)).size, 20);
});

test("everything said is recorded; no line names the animal in Mandarin", () => {
  tower.lines().forEach((line) => assert.ok(manifest.byText[line] && fs.existsSync(path.join(repo, manifest.byText[line])), line));
  assert.deepEqual(tower.askLines(["lion"]), ["我要找", "tw:獅"]);
  assert.deepEqual(tower.askLines(["tiger", "rabbit"]), ["我要找", "tw:虎", "還有", "tw:兔仔"]);
  assert.deepEqual(tower.meetLines("giraffe"), ["tw:麒麟鹿", "tw:麒麟鹿"]);
  assert.deepEqual(tower.missLines("dog", ["cat"]), ["這是", "tw:狗", "我要找", "tw:貓"]);
  assert.deepEqual(tower.rightLines("dog", ["cat"]), ["tw:狗", "還有", "tw:貓"]);
  assert.deepEqual(tower.showLines(["cat"]), ["tw:貓", "在這裡。", "tw:貓"]);
  tower.IDS.forEach((id) => {
    const lines = tower.askLines([id]).concat(tower.meetLines(id), tower.missLines(id, [id]), tower.showLines([id]));
    lines.filter((line) => !line.startsWith("tw:")).forEach((line) => assert.ok(tower.lines().includes(line) && !line.includes(tower.entryOf(id).hua), line));
  });
});

test("a round: unknown animals are met first, five at most; what sounds alike is never side by side; the pet is not in its own tower", () => {
  const ALIKE = [["狗", "猴"], ["熊", "魚"], ["雞", "水雞"], ["馬", "斑馬"]];
  [1, 2, 3].forEach((level) => {
    for (let i = 0; i < 60; i += 1) {
      const progress = i % 3 === 0 ? null : i % 3 === 1 ? { animals: ["狗", "貓", "雞"], wild: ["蛇"] } : all;
      const pet = ["dog", "chick", "penguin"][i % 3];
      const round = tower.round({}, level, progress, {}, null, pet);
      const met = tower.metIds(progress);
      const meets = round.steps.filter((step) => step.type === "st-meet").map((step) => step.id);
      const asks = round.steps.filter((step) => step.type === "st-order");
      assert.ok(meets.length <= 5 && meets.every((id) => !met.includes(id)));
      if (i % 3 === 2) assert.equal(meets.length, 0);
      assert.equal(asks.flatMap((step) => step.want).length, 10);
      if (i % 3 === 2) assert.equal(new Set(asks.flatMap((step) => step.want)).size, 10, "ten different ones, as in 學英文 (js/stack.js, all)");
      assert.equal(round.who[0], pet);
      assert.ok(!round.words.includes(pet === "chick" ? "chicken" : pet));
      asks.forEach((step) => {
        assert.equal(step.cards.length, level + 1);
        step.want.forEach((id) => assert.ok(step.cards.includes(id) && (met.includes(id) || meets.includes(id)), id));
        assert.ok(step.cards.every((id) => tower.IDS.includes(id)), "no panda");
        step.cards.forEach((id) => assert.ok(met.includes(id) || meets.includes(id), `${id} is among the cards and was never met`));
        const keys = step.cards.map((id) => tower.entryOf(id).key);
        ALIKE.forEach((pair) => assert.ok(!pair.every((key) => keys.includes(key)), pair.join()));
        keys.forEach((a) => keys.forEach((b) => assert.ok(!taigi.clash(a, b), `${a} ${b}`)));
      });
      const says = round.steps.filter((step) => step.type === "say");
      assert.deepEqual(says.map((step) => taigi.item(step.deck, step.key).key), round.say);
      const saved = { round: { day: "2027-01-02", level, kind: tower.KIND, words: round.words, who: round.who, layers: [asks[0].want[0]], steps: round.steps, at: meets.length + 1 } };
      assert.equal(stack.canResume(saved, "2027-01-02", level), true);
      assert.equal(stack.canResume(saved, "2027-01-03", level), false);
    }
  });
});

test("its answers count for the level, its place in the turns is one of TW_GAMES, and a half-played one is kept", () => {
  assert.deepEqual(taigi.roundScore([{ type: "stack", own: true }, { type: "stack", own: false }, { type: "say", own: true }], 2), { level: 2, right: 1, total: 2 });
  assert.match(read("js", "store.js"), /taigiStack: saved\.taigiStack/);
  const app = read("js", "app.js");
  assert.match(app, /\{ id: "tower",/);
  assert.match(app, /if \(game && game\.open\) \{ game\.open\(words\); return; \}/);
  const html = read("index.html");
  const at = (name) => html.indexOf(`js/${name}.js`);
  assert.ok(at("taigi-tower") > at("taigi") && at("taigi-tower") > at("stack") && at("app") > at("taigi-tower"));
});
