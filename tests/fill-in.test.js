const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const { promptPlan, MODEL_LEAD } = require("../js/flow.js");
const { judgeExpression } = require("../js/judge.js");
const { planUtterance } = require("../js/speech.js");

const BLANK = /[_＿]+/;
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio/manifest.json"), "utf8")).byText;
const fillIns = data.expression.filter((item) => BLANK.test(item.speak));

test("each fill-in item explains the task and carries its whole sentence", () => {
  assert.equal(fillIns.length, 10);
  fillIns.forEach((item) => {
    assert.match(item.speak, /^看圖片，幫我把話說完：/, item.id);
    assert.ok(item.model, `${item.id} has a model sentence`);
    assert.doesNotMatch(item.model, BLANK, item.id);
    const [before, after] = item.speak.split("：").slice(1).join("：").split(BLANK);
    assert.ok(item.model.startsWith(before), `${item.id}: ${item.model} starts like the prompt`);
    assert.ok(item.model.endsWith(after.replace(/^。$/, "。")), `${item.id}: ${item.model} ends like the prompt`);
    // Saying the model back counts as getting it.
    assert.equal(judgeExpression(item, item.model.replace(/[，。]/g, "")).level, "got-it", item.id);
  });
});

test("first the prompt, after a miss the whole sentence to say after", () => {
  const mom = data.expressionById["b1-finish-mom"];
  assert.deepEqual(promptPlan("expression", mom, 0), {
    lines: "看圖片，幫我把話說完：晚安，____。",
    screen: "看圖片，幫我把話說完：晚安，____。",
    model: false,
  });
  assert.deepEqual(promptPlan("expression", mom, 1), {
    lines: [MODEL_LEAD, "晚安，媽媽。"],
    screen: `${MODEL_LEAD}晚安，媽媽。`,
    model: true,
  });
  assert.equal(promptPlan("expression", mom, 2).model, true);
});

test("questions without a whole sentence and word practice are unchanged", () => {
  const dog = data.expressionById["b1-ex-dog"];
  assert.equal(promptPlan("expression", dog, 2).lines, dog.speak);
  const word = data.words[0];
  assert.equal(promptPlan("articulation", word, 2).lines, `跟我說：${word.text}`);
  assert.equal(promptPlan("articulation", word, 2).screen, word.text);
});

test("every line of the three steps has a HsiaoChen recording", () => {
  fillIns.forEach((item) => {
    [0, 1].forEach((attempts) => {
      const plan = planUtterance(promptPlan("expression", item, attempts).lines, manifest);
      assert.deepEqual(plan.missing, [], item.id);
    });
  });
});
