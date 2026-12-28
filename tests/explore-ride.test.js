const test = require("node:test");
const assert = require("node:assert");
const explore = require("../js/explore.js");
const { QUESTIONS } = require("../js/explore-parts/ride.js");
const text = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

// TY, 2026-12-28: 「探險家再加一百題」. The first half.
test("交通工具、動物的家和寶寶、運動: every level has some, and each theme mixes into the rounds", () => {
  assert.equal(QUESTIONS.length, 52);
  [1, 2, 3].forEach((level) => assert.ok(QUESTIONS.filter((row) => row.level === level).length >= 14));
  assert.deepEqual([...new Set(QUESTIONS.map((row) => row.theme))], ["交通工具", "動物的家", "動物寶寶", "運動"]);
  assert.ok(explore.isNature("lodge") && explore.isNature("joey") && explore.isSteam("subtank"));
  assert.ok(!explore.isNature("tug") && !explore.isSteam("tug"));
});

// TY: 「答案要驗證」. What the sources only say of some is said of some.
test("what is only sometimes true is not told as a rule", () => {
  assert.match(text("makenest"), /很多小鳥/);
  assert.match(text("treehole"), /有的松鼠/);
  assert.match(text("winterden"), /很多熊/);
  assert.match(text("cuckoo"), /有一種杜鵑鳥/);
  assert.match(text("cygnet"), /很多天鵝寶寶/);
  assert.match(text("shipscrew"), /很多大船/);
  assert.match(text("handbrake"), /很多煞車/);
  assert.match(text("tracksoft"), /比較不會陷/);
});

test("water and a heavy ball say to be careful", () => {
  assert.match(text("blowout"), /一定要有大人看著/);
  assert.match(text("heavyball"), /小心砸到腳/);
});
