// 小小探險家: 身體的祕密, 動物本領 and 如果沒有它 (TY, 2026-12-25: 「6 個都接著做」, 「答案要驗證」).
const test = require("node:test");
const assert = require("node:assert/strict");
const explore = require("../js/explore.js");
const body = require("../js/explore-parts/body.js");
const others = explore.QUESTIONS.filter((row) => !body.QUESTIONS.includes(row));
const said = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

test("45 questions, 15 of each kind, with enough easy ones", () => {
  const count = (fn) => body.QUESTIONS.filter(fn).length;
  assert.deepEqual(["身體", "動物", "如果沒有"].map((theme) => count((row) => row.theme === theme)), [15, 15, 15]);
  assert.deepEqual([1, 2, 3].map((level) => count((row) => row.level === level)), [15, 16, 14]);
  assert.ok(body.QUESTIONS.every((row) => explore.isNature(row.id)));
});

test("nothing is asked that another question asks already", () => {
  const seen = new Set(others.flatMap((row) => [row.say, row.ask, row.name]));
  body.QUESTIONS.forEach((row) => [row.say, row.ask, row.name].forEach((line) => assert.ok(!seen.has(line), line)));
});

test("the explanation is short enough for an iPhone SE, and nobody is compared with 你", () => {
  body.QUESTIONS.forEach((row) => {
    // 轉圈圈頭暈 names the fluid, as TY asked (2026-12-31): the picture is smaller there (.ex-long in css/app.css).
    assert.ok(row.why.length <= (row.id === "dizzy" ? 43 : 24), `${row.why} (${row.why.length})`);
    [row.say, row.ask, row.now, row.why].forEach((line) => assert.doesNotMatch(line, /你/, line));
  });
});

// What the sources say is so for many, not for all, is said that way.
test("what is only mostly so says so", () => {
  assert.match(said("geckotail"), /壁虎被抓住，常常會.*很多壁虎的尾巴會再長/);
  assert.match(said("frogtongue"), /很多青蛙/);
  assert.match(said("batsound"), /蝙蝠常常怎麼找到/);
  assert.match(said("skunk"), /很多敵人/);
  assert.match(said("chameleon"), /常常會變/);
  assert.match(said("eyebrow"), /幫忙.*不容易進眼睛/);
  assert.match(said("notree"), /容易被沖下來/);
  assert.match(said("noladybug"), /容易變多/);
  assert.match(said("nobee"), /比較容易結出/);
  assert.match(said("nootter"), /大海藻常常會變少/);
  assert.match(said("noseaice"), /很多北極熊比較難找食物/);
  // Milk in a sealed carton keeps without a fridge; fresh milk does not.
  assert.match(said("nofridge"), /鮮奶.*鮮奶.*鮮奶/);
});

// TY (2026-12-31): 「耳朵裡的水」 sounds as if water got into the ear, so the tube comes first.
test("the water that makes you dizzy is in a tube", () => {
  const row = explore.byId("dizzy");
  [explore.SAYS.dizzy.ear, row.now, row.why].forEach((line) => {
    assert.ok(line.includes("水") && line.indexOf("管子") >= 0 && line.indexOf("管子") < line.indexOf("水"), line);
  });
  assert.match(row.why, /內淋巴液/);
});
