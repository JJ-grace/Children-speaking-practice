// The app's picture (TY, 2027-01-02): on the home screen, in the browser tab and when the address is shared.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const attr = (pattern) => (html.match(pattern) || [])[1];

// PNG: width and height at byte 16, colour type at byte 25 (2 = no transparency, 6 = with).
function png(file) {
  const data = fs.readFileSync(path.join(ROOT, file));
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20), clear: data[25] === 6 };
}

test("the home-screen icon is a full 180 square: an iPhone rounds it, and turns see-through parts black", () => {
  const file = attr(/rel="apple-touch-icon" href="([^"]+)"/);
  assert.deepEqual(png(file), { width: 180, height: 180, clear: false });
});

test("the tab icons have the size they say", () => {
  const icons = [...html.matchAll(/rel="icon" type="image\/png" sizes="(\d+)x\1" href="([^"]+)"/g)];
  assert.equal(icons.length, 2);
  icons.forEach(([, size, file]) => assert.equal(png(file).width, Number(size), file));
});

// LINE and others keep a picture by its address for a while: a new picture gets a new file name.
test("the shared picture is given by its whole address and is in this folder", () => {
  const url = attr(/property="og:image" content="([^"]+)"/);
  assert.match(url, /^https:\/\/\S+\/img\/icon\/share-[a-z]+\.jpg$/);
  assert.ok(fs.existsSync(path.join(ROOT, url.slice(url.indexOf("img/icon/")))));
  assert.equal(attr(/property="og:title" content="([^"]+)"/), attr(/<title>([^<]+)</));
});

test("nothing changes how the app opens from the home screen, which could part a child from the progress kept there", () => {
  assert.ok(!/rel="manifest"|mobile-web-app-capable/.test(html));
});
