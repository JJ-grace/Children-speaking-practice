const test = require("node:test");
const assert = require("node:assert");
const explore = require("../js/explore.js");
const { QUESTIONS } = require("../js/explore-parts/roam.js");
const text = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

// TY, 2027-01-01: 「增加探險家50題」. The children who play have nearly all the easy ones left and few of the others,
// so these are 中等 and 困難.
test("寵物、植物、小鳥、冰雪和沙漠、農田、街上、保護自己: none is 簡單, and each theme mixes into the rounds", () => {
  assert.equal(QUESTIONS.length, 50);
  assert.deepEqual([1, 2, 3].map((level) => QUESTIONS.filter((row) => row.level === level).length), [0, 27, 23]);
  assert.deepEqual([...new Set(QUESTIONS.map((row) => row.theme))], ["寵物", "植物的本領", "小鳥", "冰雪和沙漠", "農田", "街上", "保護自己"]);
  assert.ok(explore.isNature("flytrap") && explore.isNature("fisheyes") && !explore.isNature("hydrant") && !explore.isNature("gassmell"));
});

// TY: 「答案要驗證」. What the sources only say of some is said of some.
test("what is only sometimes true is not told as a rule", () => {
  assert.match(text("coconutfloat"), /可能會發芽/);
  assert.match(text("banyan"), /有的根/);
  assert.match(text("geesev"), /常常/);
  assert.match(text("owlquiet"), /幾乎沒聲音/);
  assert.match(text("birdbones"), /很多骨頭/);
  assert.match(text("foxwhite"), /很多北極狐/);
  assert.match(text("penguinslide"), /有的企鵝/);
  assert.match(text("harvester"), /現在大多/);
  assert.match(text("paddywater"), /農夫會把水放掉幾天/);
  assert.match(text("duckfield"), /有的農夫/);
  assert.match(text("sheepshear"), /小心剪/);
  assert.match(text("mailbox"), /普通的信/);
  assert.match(text("streetlight"), /很多路燈/);
  assert.match(text("manhole"), /很多人孔蓋/);
});

test("what could hurt a child says so, and a grown-up does the grown-up's part", () => {
  assert.match(text("dogpant"), /不能自己留在車子裡/);
  assert.match(text("railcross"), /柵欄全部升起來，才可以過去/);
  assert.match(text("strangedog"), /站好不動.*不要一直看牠的眼睛/);
  assert.match(text("panhandle"), /這是大人做的，小朋友要離遠一點/);
  assert.match(text("gassmell"), /電燈和電風扇都不要開，也不要關/);
  assert.match(text("badsecret"), /不是你不乖/);
  assert.match(text("liftstuck"), /不要自己拉門/);
  assert.match(text("netask"), /不要告訴網路上的人/);
});
