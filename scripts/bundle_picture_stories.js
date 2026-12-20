#!/usr/bin/env node
// Copies content/picture-stories.json into js/picture-stories.js, so the phone can load
// the stories with a plain <script> tag (no server, no fetch). Run after editing the JSON:
//   node scripts/bundle_listen_stories.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const stories = JSON.parse(fs.readFileSync(path.join(root, "content", "picture-stories.json"), "utf8"));

function bundle(list) {
  return `(function (root) {\n  root.BOBO = root.BOBO || {};\n  root.BOBO.pictureStories = ${JSON.stringify(list)};\n})(typeof globalThis !== "undefined" ? globalThis : this);\n`;
}

if (require.main === module) {
  fs.writeFileSync(path.join(root, "js", "picture-stories.js"), bundle(stories));
  console.log(`wrote js/picture-stories.js (${stories.length} stories)`);
}

module.exports = { bundle, stories };
