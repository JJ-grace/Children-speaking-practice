const test = require("node:test");
const assert = require("node:assert");
const explore = require("../js/explore.js");
const { QUESTIONS } = require("../js/explore-parts/grow.js");
const text = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

// TY, 2026-12-28: 「探險家再加一百題」. The second half.
test("水果、蔬菜、比一比、樂器: every level has some, and each theme mixes into the rounds", () => {
  assert.equal(QUESTIONS.length, 48);
  [1, 2, 3].forEach((level) => assert.ok(QUESTIONS.filter((row) => row.level === level).length >= 15));
  assert.deepEqual([...new Set(QUESTIONS.map((row) => row.theme))], ["水果", "蔬菜", "比一比", "樂器"]);
  assert.ok(explore.isNature("spud") && explore.isNature("poles") && !explore.isNature("erhu"));
});

// TY: 「答案要驗證」. What the sources only say of some is said of some.
test("what is only sometimes true is not told as a rule", () => {
  assert.match(text("canesugar"), /常常用甘蔗/);
  assert.match(text("mangotree"), /很多農夫/);
  assert.match(text("shoot"), /有的竹子/);
  assert.match(text("redpepper"), /很多青椒/);
  assert.match(text("tomatorow"), /很多番茄/);
  assert.match(text("antlift"), /有的可以搬/);
  assert.match(text("oldest"), /有的大象龜/);
  assert.match(text("diamond"), /大自然的礦物裡/);
  assert.match(text("falcon"), /往下衝/);
  assert.match(text("violinbow"), /很多琴弓/);
});

test("what could hurt a child says so", () => {
  assert.match(text("spud"), /有毒，不可以吃，請大人丟掉/);
  assert.match(text("chili"), /別揉眼睛/);
  assert.match(text("drumhard"), /傷耳朵/);
});
