const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const data = require("../js/data.js");
const { lines } = require("../js/pets.js");
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

// TY, 2026-12-28: 「小不點 這些 也搞不懂可以幹嘛 小朋友也看不懂」, 「你重新思考存在的必要性」.
test("there are no growing levels any more: no names, no level-up line, no recording of one", () => {
  assert.equal(data.levels, undefined);
  assert.equal(lines.levelUp, undefined);
  const app = read("js/app.js");
  for (const word of ["小不點", "閃亮亮", "升級了", "再長大一點"]) assert.ok(!app.replace(/^\s*\/\/.*$/gm, "").includes(word), word);
  assert.ok(!Object.keys(JSON.parse(read("audio/manifest.json")).byText).some((text) => text.includes("升級了")));
});

test("every story to listen to is open from the start", () => {
  assert.equal(data.stories.length, 6);
  assert.ok(data.stories.every((story) => story.unlockXp === undefined && story.pages.length));
});
