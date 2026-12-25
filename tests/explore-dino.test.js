const test = require("node:test");
const assert = require("node:assert");
const explore = require("../js/explore.js");
const { QUESTIONS } = require("../js/explore-parts/dino.js");
const text = (id) => { const row = explore.byId(id); return row.now + row.why; };

// TY, 2026-12-25: 「探險家要再加100題 討論一下有什麼方向 不一定是之前的方向」, then 「6 個都做」.
test("恐龍、古時候、小偵探、工作: every level has some, and each theme mixes into the rounds", () => {
  assert.equal(QUESTIONS.length, 55);
  [1, 2, 3].forEach((level) => assert.ok(QUESTIONS.filter((row) => row.level === level).length >= 12));
  assert.deepEqual([...new Set(QUESTIONS.map((row) => row.theme))], ["恐龍", "古時候", "小偵探", "工作"]);
  assert.ok(explore.isNature("dinobone") && explore.isSteam("wetboots"));
  assert.ok(!explore.isNature("oldlamp") && !explore.isSteam("vet"));
});

// TY: 「答案要驗證」. What the sources only say of some is said of some.
test("what is only sometimes true is not told as a rule", () => {
  assert.match(text("longneck"), /有的長脖子恐龍/);
  assert.match(text("birdkin"), /有的小恐龍/);
  assert.match(text("digbrush"), /有的化石/);
  assert.match(text("treerings"), /很多樹/);
  assert.match(text("featherclue"), /現在的動物/);
  assert.match(text("squidlight"), /有的魚/);
  assert.match(explore.byId("baker").say, /很多麵包師傅/);
  assert.match(explore.byId("bigrock").say, /^科學家說/);
});

test("the old things with fire or deep water say to be careful", () => {
  assert.match(text("oldlamp"), /小心火/);
  assert.match(text("oldwell"), /不要靠近/);
  assert.match(text("oldstove"), /看著火/);
});
