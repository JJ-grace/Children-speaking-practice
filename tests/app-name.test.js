// The name of the app, 大瓜小瓜 (TY, 2027-01-03: 「用 1」): on the first page, and the same everywhere.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const html = read("index.html");
const app = read("js/app.js");
const NAME = "大瓜小瓜";

test("the page, the shared link, the home screen and the README give one name", () => {
  const attr = (pattern) => (html.match(pattern) || [])[1];
  assert.equal(attr(/<title>([^<]+)</), NAME);
  assert.equal(attr(/property="og:title" content="([^"]+)"/), NAME);
  assert.equal(attr(/apple-mobile-web-app-title" content="([^"]+)"/), NAME);
  assert.equal(read("README.md").split("\n")[0], `# ${NAME}`);
  for (const [file, text] of [["index.html", html], ["README.md", read("README.md")], ["js/app.js", app]]) assert.ok(!/大瓜小瓜(星球|樂園)/.test(text), file);
});

test("the drawn name stands on the first page, is read aloud once and is no button", () => {
  const drawn = [...app.matchAll(/<(\w+) class="[\w-]+"><img src="(img\/name\/[\w-]+\.svg)" alt="([^"]*)"/g)];
  assert.deepEqual(drawn.map(([, tag, , alt]) => [tag, alt]), [["h1", NAME]]);
  assert.match(read(drawn[0][2]), /^<svg [^>]*viewBox="0 0 482 150"/);
  assert.equal(app.split("img/name/").length - 1, 1);
});

test("the home page has the name as one small line that moves nothing and cannot be pressed", () => {
  assert.equal(app.split('class="home-sign"').length - 1, 1);
  assert.match(app, /<p class="home-sign">大瓜小瓜 · twogua\.com<\/p>/);
  assert.match(read("css/app.css"), /\.home-sign \{ height: 0;[^}]*pointer-events: none;/);
});
