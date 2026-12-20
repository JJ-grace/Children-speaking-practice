// js/content-data.js bundles every content/batch-*.json for the page (no fetch, works offline).
const fs = require("fs");
const path = require("path");
module.exports = function writeContentData() {
  const dir = path.join(__dirname, "..", "content");
  const batches = fs.readdirSync(dir).filter((name) => /^batch-\d+\.json$/.test(name)).sort()
    .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")));
  fs.writeFileSync(path.join(__dirname, "..", "js", "content-data.js"), [
    "(function (root) {",
    "  root.BOBO = root.BOBO || {};",
    `  root.BOBO.contentBatches = ${JSON.stringify(batches)};`,
    '})(typeof globalThis !== "undefined" ? globalThis : this);',
    "",
  ].join("\n"));
};
