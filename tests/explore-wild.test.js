const test = require("node:test");
const assert = require("node:assert");
const explore = require("../js/explore.js");
const { QUESTIONS } = require("../js/explore-parts/wild.js");
const text = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

// TY, 2026-12-30: 「探險家加100題」. The first half.
test("昆蟲、四季、天氣、山和河、遊樂場: every level has some, and each theme mixes into the rounds", () => {
  assert.equal(QUESTIONS.length, 50);
  assert.deepEqual([1, 2, 3].map((level) => QUESTIONS.filter((row) => row.level === level).length), [10, 20, 20]);
  assert.deepEqual([...new Set(QUESTIONS.map((row) => row.theme))], ["昆蟲", "四季", "天氣", "山和河", "遊樂場"]);
  ["cicada", "autumn", "hail", "iceberg"].forEach((id) => assert.ok(explore.isNature(id), id));
  assert.ok(explore.isSteam("trampoline") && !explore.isNature("trampoline"));
});

// TY: 「答案要驗證」. What the sources only say of some is said of some.
test("what is only sometimes true is not told as a rule", () => {
  assert.match(text("cicada"), /會大聲叫的是男生蟬/);
  assert.match(text("cicadababy"), /常常住好幾年/);
  assert.match(text("queenbee"), /大部分只有一隻女王蜂/);
  assert.match(text("ladyplay"), /有時候/);
  assert.match(text("dung"), /有的糞金龜/);
  assert.match(text("autumn"), /很多樹/);
  assert.match(text("riverend"), /最後常常流到/);
  assert.match(text("stalactite"), /常常要好幾千年/);
  assert.match(text("shellmount"), /有的高山/);
});

test("what could hurt a child says so", () => {
  assert.match(text("thunderin"), /被雷打到，很危險，所以不能去/);
  assert.match(text("steepslide"), /要坐好，一個一個溜/);
  assert.match(text("hotslide"), /先請大人摸摸看/);
  assert.match(text("swingaway"), /靠太近會被撞到/);
});

test("the seasons say where to start", () => {
  const row = explore.byId("yearrow");
  assert.match(row.say, /^從春天開始/);
  assert.equal(row.order.length, 4);
});
