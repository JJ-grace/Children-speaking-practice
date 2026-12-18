const test = require("node:test");
const assert = require("node:assert/strict");
const { retryPlan, barFor, RETRY_AFTER, EFFORT } = require("../js/flow.js");

test("a miss keeps retry as the main button until the third try", () => {
  assert.equal(retryPlan("close", 1).primary, "retry");
  assert.equal(retryPlan("try", 2).primary, "retry");
  assert.equal(retryPlan("none", 2).effort, false);
  assert.equal(retryPlan("try", 3).primary, "next");
  assert.equal(retryPlan("try", 3).effort, true);
  assert.equal(retryPlan("got-it", 1).primary, "next");
  assert.equal(retryPlan("got-it", 1).effort, false);
  assert.equal(RETRY_AFTER, 3);
  assert.match(EFFORT, /努力/);
  assert.doesNotMatch(EFFORT, /錯誤|失敗|障礙/);
});

test("only the home screen switches children; every activity can go home", () => {
  assert.deepEqual(barFor("home"), { left: "who", label: "換人" });
  assert.equal(barFor("who").left, "");
  assert.equal(barFor("add-profile").left, "");
  ["session", "nest", "games", "game", "stickers", "stories", "story", "day-done", "pick-pet", "hello", "groups", "language", "parent"].forEach((route) => {
    assert.equal(barFor(route).left, "home", route);
    assert.equal(barFor(route).label, "回家", route);
  });
});

test("下一個 waits for one try and the model, unless the phone cannot listen", () => {
  const { canSkip } = require("../js/flow.js");
  assert.equal(canSkip({ attempts: 0, supported: true }), false);
  assert.equal(canSkip({ attempts: 1, supported: true }), true);
  assert.equal(canSkip({ attempts: 0, supported: false }), true);
  assert.equal(canSkip({ attempts: 0, supported: true, stuck: true }), true);
});
