const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const syncApi = require("../js/sync.js");
const mascot = require("../js/mascot.js");
const { createStore } = require("../js/store.js");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const app = read("js/app.js");
const MARKUP = "<b data-x>";

// One function of js/app.js, run with stand-ins for what it uses.
function piece(name, deps) {
  const start = app.indexOf(`  function ${name}(`);
  assert.ok(start > 0, name);
  const body = app.slice(start, app.indexOf("\n  }\n", start) + 4);
  const keys = Object.keys(deps);
  return new Function(...keys, `${body}\nreturn ${name};`)(...keys.map((key) => deps[key]));
}
const esc = piece("esc", {});
const kid = { id: "k1", name: "安安", avatar: MARKUP, color: "#F4A261" };
const blank = () => "";

test("a child's picture is shown as text on every page that shows it", () => {
  const store = { listProfiles: () => [kid], MAX_PROFILES: 4, AVATARS: ["🍊"] };
  const syncEngine = { status: () => ({ on: false }) };
  const who = piece("renderWho", { store, esc, syncEngine, icoBtn: blank, PLUS_ICON: "", KEY_ICON: "", renderWelcome: blank })();
  const gone = piece("renderConfirmDelete", { store, esc, S: { deleteId: "k1" } })();
  const pick = (kids) => piece("renderFamilySync", { store, esc, syncEngine, SYNC_ERR: {}, syncLine: blank, syncUi: () => ({ step: "pick", kids }) })();
  [who, gone, pick([Object.assign({}, kid, { id: "k2" })]), pick([])].forEach((page) => {
    assert.ok(page.includes("&lt;b data-x&gt;"));
    assert.ok(!page.includes(MARKUP));
  });
  assert.ok(!/\$\{(?:profile|kid|fam)\.(?:avatar|name|color|id)\}/.test(app), "always through esc()");
  assert.ok(!/\$\{(?:task\.title|row\.(?:target|recognized|childFeedback|parentHint))\}/.test(app));
});

test("a colour that is not a plain colour is replaced", () => {
  const bag = { "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [Object.assign({}, kid, { color: "red;top:0" }), Object.assign({}, kid, { id: "k2", color: "#3E8F78" })] }) };
  const store = createStore({
    getItem: (key) => (key in bag ? bag[key] : null),
    setItem: (key, value) => { bag[key] = String(value); },
    removeItem: (key) => { delete bag[key]; },
  });
  store.ensureProfiles();
  assert.deepEqual(store.listProfiles().map((item) => item.color), ["#F4A261", "#3E8F78"]);
  store.AVATARS.forEach((avatar) => store.setAvatar("k1", avatar));
  assert.equal(store.listProfiles()[0].color, store.COLORS[store.COLORS.length - 1], "every colour of the app is kept");
});

test("synced data only ever fills its own box", () => {
  const doc = syncApi.emptyDoc();
  doc.m = JSON.parse('{"played:__proto__:zz":5,"played:constructor:zz":6,"played:toString:zz":7,"played:taigi:弓蕉":8,"played:taigi:x":"text"}');
  const meta = syncApi.value("meta", syncApi.merge("meta", null, doc, 1));
  assert.equal({}.zz, undefined);
  assert.equal(Object.zz, undefined);
  assert.equal(Object.prototype.toString.zz, undefined);
  assert.deepEqual(meta.played.taigi, { 弓蕉: 8, x: 0 });
});

test("only the app's own clothes are drawn", () => {
  const WEAR = /wear-(behind|front)/;
  assert.match(mascot.petHtml("bobo", "happy", { head: "w-crown" }), WEAR);
  ["", undefined, "constructor", "w-constructor", "w-toString", "none", "<img onerror=1>"].forEach((id) => {
    assert.doesNotMatch(mascot.petHtml("bobo", "happy", { head: id, face: id, neck: id, back: id }), WEAR, String(id));
  });
  assert.doesNotMatch(mascot.petHtml("constructor", "happy", { head: "w-crown" }), WEAR);
});
