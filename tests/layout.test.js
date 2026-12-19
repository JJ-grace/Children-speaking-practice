const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
const flow = require("../js/flow.js");

test("the top bar with 回家 and the coins stays on screen while a long page scrolls", () => {
  const rules = [...css.matchAll(/(^|\n)\.top\s*\{([^}]*)\}/g)].map((m) => m[2]).join("\n");
  assert.match(rules, /position:\s*sticky/);
  assert.match(rules, /top:\s*0/);
  assert.match(rules, /background:/);
  const overlay = css.match(/\.overlay\s*\{([^}]*)\}/)[1];
  const z = (block) => Number((block.match(/z-index:\s*(\d+)/) || [])[1] || 0);
  assert.ok(z(rules) > 0 && z(rules) < z(overlay), "bar sits above the page but under the parent gate");
});

test("every page that scrolls has 回家 in that bar", () => {
  for (const route of ["shop", "nest", "stories", "games", "collection", "stickers", "parent", "session", "listen-story"]) {
    assert.equal(flow.barFor(route).left, "home", route);
  }
});
