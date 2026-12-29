const test = require("node:test");
const assert = require("node:assert");
const explore = require("../js/explore.js");
const { QUESTIONS, SAYS } = require("../js/explore-parts/feel.js");
const text = (id) => { const row = explore.byId(id); return row.say + row.now + row.why; };

// TY, 2026-12-30: 「額外多15題給情緒」.
test("心情: 15 questions, some at every level", () => {
  assert.equal(QUESTIONS.length, 15);
  assert.deepEqual([1, 2, 3].map((level) => QUESTIONS.filter((row) => row.level === level).length), [3, 5, 7]);
  assert.ok(QUESTIONS.every((row) => row.theme === "心情"));
});

test("nobody can be sure what another child feels", () => {
  ["angryface", "nervous", "sayfine"].forEach((id) => assert.match(explore.byId(id).now, /可能/, id));
  assert.match(text("surprisedface"), /常常像這樣/);
  assert.match(text("surprisedface"), /有的人/);
});

test("every feeling is allowed; hitting is not", () => {
  assert.match(text("breatheout"), /可以生氣，但是不打人/);
  assert.match(text("cryok"), /可以哭.*哭沒關係/);
  assert.match(text("twofeel"), /兩種心情/);
});

// TY: 「和同學說 可以借我鉛筆嗎」. Words a child could say come with the one they are said to.
test("an answer the child can say tells whom to say it to", () => {
  const said = { scaredark: "和爸爸說，", praise: "和同學說，", petfish: "和姐姐說，", jealous: "和媽媽說，", leftout: "和他們說，" };
  Object.entries(said).forEach(([id, start]) => {
    const words = SAYS[id][explore.byId(id).right];
    assert.ok(String(words).startsWith(start), `${id}: ${words}`);
  });
});
