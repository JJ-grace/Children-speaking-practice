#!/usr/bin/env node
// Copies content/listen-stories.json into js/listen-stories.js, so the phone can load
// the stories with a plain <script> tag (no server, no fetch). Run after editing the JSON:
//   node scripts/bundle_listen_stories.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const stories = JSON.parse(fs.readFileSync(path.join(root, "content", "listen-stories.json"), "utf8"));

function bundle(list) {
  return `(function (root) {\n  root.BOBO = root.BOBO || {};\n  root.BOBO.listenStories = ${JSON.stringify(list)};\n})(typeof globalThis !== "undefined" ? globalThis : this);\n`;
}

if (require.main === module) {
  fs.writeFileSync(path.join(root, "js", "listen-stories.js"), bundle(stories));
  console.log(`wrote js/listen-stories.js (${stories.length} stories)`);
}

module.exports = { bundle, stories };
