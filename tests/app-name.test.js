// The name of the app, 大瓜小瓜 (TY, 2027-01-03: 「用 1」): on the home page and the first page, and the same everywhere.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const html = read("index.html");
const app = read("js/app.js");
const css = read("css/app.css");
const NAME = "大瓜小瓜";

test("the page, the shared link, the home screen and the README give one name", () => {
  const attr = (pattern) => (html.match(pattern) || [])[1];
  assert.equal(attr(/<title>([^<]+)</), NAME);
  assert.equal(attr(/property="og:title" content="([^"]+)"/), NAME);
  assert.equal(attr(/apple-mobile-web-app-title" content="([^"]+)"/), NAME);
  assert.equal(read("README.md").split("\n")[0], `# ${NAME}`);
  for (const [file, text] of [["index.html", html], ["README.md", read("README.md")], ["js/app.js", app]]) assert.ok(!/大瓜小瓜(星球|樂園)/.test(text), file);
});

test("the drawn name stands on two pages only, is read aloud once on each and is no button", () => {
  const drawn = [...app.matchAll(/<(\w+) class="[\w-]+"><img src="(img\/name\/[\w-]+\.svg)" alt="([^"]*)"/g)];
  assert.deepEqual(drawn.map(([, tag, , alt]) => [tag, alt]), [["p", NAME], ["h1", NAME]]);
  drawn.forEach(([, , file]) => assert.match(read(file), /^<svg [^>]*viewBox="0 0 482 150"/));
  assert.equal(app.split("img/name/").length - 1, 3); // the two and the note on them
  assert.match(app, /S\.route === "home" \? NAME_LINE : ""/);
});

test("the picture of the friend gives up the height of the line, so the units stay where they are", () => {
  const high = Number(css.match(/--name-high: (\d+)px/)[1]);
  assert.equal(high, 42);
  assert.match(css, /\.home-screen \{[^}]*min-height: calc\(100dvh - 100px - var\(--name-high\)/);
  assert.equal([...css.matchAll(/\.home-screen \.pet-stage \{[^}]*min-height: calc\(\d+px - var\(--name-high\)\)/g)].length, 2);
});
