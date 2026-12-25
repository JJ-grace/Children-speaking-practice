const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const move = require("../js/move.js");

const OLD = "https://jj-grace.github.io/Children-speaking-practice/?v=abc";
const ON = { on: true, newAddress: "https://example.com/", oldHosts: ["jj-grace.github.io"] };
const tools = { esc: (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), icon: (name) => `<svg data-i="${name}"></svg>` };

test("the notice is off as shipped, and stays off until both parts are filled in", () => {
  if (!move.SETTINGS.on) assert.equal(move.target(move.SETTINGS, OLD), "");
  assert.equal(move.target({ ...ON, on: false }, OLD), "");
  assert.equal(move.target({ ...ON, newAddress: "" }, OLD), "");
  assert.equal(move.target({ ...ON, on: "true" }, OLD), "");
  move.ROUTES.forEach((route) => assert.equal(move.notice("", route, tools), ""));
});

test("it shows on the old address only, and only for a plain https address somewhere else", () => {
  assert.equal(move.target(ON, OLD), "https://example.com/");
  assert.equal(move.target(ON, "https://example.com/"), "", "never on the new one");
  assert.equal(move.target(ON, "http://127.0.0.1:8765/"), "");
  ["http://example.com/", "example.com", "javascript:alert(1)", "https://a:b@example.com/", "https://example.com/?code=x", "https://example.com/#x",
    "https://jj-grace.github.io/other/"].forEach((newAddress) => assert.equal(move.target({ ...ON, newAddress }, OLD), "", newAddress));
});

test("the strip shows on the first screens, never inside an exercise", () => {
  assert.match(move.notice("https://example.com/", "home", tools), /data-act="newhome"/);
  assert.match(move.notice("https://example.com/", "home", tools), /<svg/, "a picture, not only words");
  assert.equal(move.notice("https://example.com/", "session", tools), "");
  assert.equal(move.notice("https://example.com/", "math-play", tools), "");
  const fresh = move.notice("https://example.com/", "welcome", tools);
  assert.match(fresh, /href="https:\/\/example\.com\/"/);
  assert.match(fresh, /example\.com/);
});

test("the code can be copied only once everything is uploaded, and is never in a link", () => {
  const code = "ABCD-EFGH-JKMN";
  const page = (st) => move.page("https://example.com/", { code, kids: [{ avatar: "🍊", name: "<b>" }], ...st }, tools);
  assert.doesNotMatch(page({ working: true }), /ABCD|newhome-copy/);
  assert.doesNotMatch(page({ error: "要有網路才行" }), /ABCD|newhome-copy/);
  assert.match(page({}), /newhome-copy/);
  assert.match(page({ code: "" }), /data-act="newhome-code"/);
  [...page({}).matchAll(/href="([^"]*)"/g)].forEach(([, href]) => assert.equal(href, "https://example.com/"));
  assert.doesNotMatch(page({}), /<b>/, "a child's name is shown as text");
});

test("a parent's 關掉 for the usage summary goes along, and can be taken back", () => {
  assert.equal(move.withOptOut({ petId: "bobo" }, false), null, "nothing written for a parent who never turned it off");
  assert.deepEqual(move.withOptOut({ petId: "bobo" }, true), { petId: "bobo", usageOff: true });
  assert.equal(move.withOptOut({ usageOff: true }, true), null);
  assert.deepEqual(move.withOptOut({ usageOff: true }, false), { usageOff: false });
  assert.equal(move.optedOut([null, { usageOff: false }]), false);
  assert.equal(move.optedOut([{}, { usageOff: true }]), true);
});

test("the button names are the notice's own", () => {
  const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const others = fs.readdirSync(path.join(__dirname, "../js")).filter((f) => f !== "move.js")
    .map((f) => fs.readFileSync(path.join(__dirname, "../js", f), "utf8")).join("\n");
  assert.doesNotMatch(others, /data-act="newhome/);
  assert.match(app, /act\.indexOf\("newhome"\) === 0/);
});
