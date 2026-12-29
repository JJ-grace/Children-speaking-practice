const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const big = require("../js/big-screen.js");
const repo = path.join(__dirname, "..");
const index = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const app = fs.readFileSync(path.join(repo, "js/app.js"), "utf8");

// TY (2026-12-30): 「用iPad畫面無法展到全螢幕」
test("an iPad gets the whole app larger, upright and on its side", () => {
  for (const [name, wide, high] of [["iPad", 820, 1106], ["iPad mini", 744, 1059], ["iPad 13", 1032, 1302]]) {
    const { k, side } = big.scaleOf(wide, high);
    assert.ok(k > 1.5 && (550 * k) / wide > 0.98, `${name} upright: ${k}`);
    assert.equal(side, 0, name);
  }
  for (const [name, wide, high] of [["iPad", 1180, 746], ["iPad mini", 1133, 670], ["iPad 13", 1376, 958], ["iPad mini with a row of tabs", 1133, 630]]) {
    const { side } = big.scaleOf(wide, high);
    assert.ok(side > 1.3, `${name} on its side: ${side}`);
    assert.ok(wide / side >= 740 - 1e-6 && high / side >= 480 - 1e-6, `${name}: two columns fit`);
  }
});

test("a phone, also on its side, and a narrow window beside another app stay as they were", () => {
  for (const [wide, high] of [[320, 454], [375, 548], [393, 659], [430, 740], [440, 956], [667, 331], [932, 430], [375, 1106], [507, 1106]]) {
    assert.deepEqual(big.scaleOf(wide, high), { k: 1, side: 0 }, `${wide} x ${high}`);
  }
});

test("what css zoom leaves alone is written in px, and the heights in @media grow with the page", () => {
  assert.equal(big.rewrite("a{height:min(200px,28svh);padding:1rem .5rem}", 2), "a{height:min(200px,calc(28 * var(--vh)));padding:17px 8.5px}");
  assert.equal(big.rewrite("/* 3rem */@media (max-height: 620px) { a { width: 27vw; top: 10px; } }", 1.5), "@media (max-height: 930px) { a { width: calc(27 * var(--vw)); top: 10px; } }");
  for (const [, href] of index.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)) {
    const css = big.rewrite(fs.readFileSync(path.join(repo, href), "utf8"), 1.7);
    assert.doesNotMatch(css, /\d(?:svh|dvh|lvh|vh|vw|vmin|vmax|rem)\b/, href);
  }
});

test("it runs before the app is drawn, after every css file", () => {
  assert.ok(index.indexOf('src="js/big-screen.js"') > index.lastIndexOf('rel="stylesheet"'));
  assert.ok(index.indexOf('src="js/big-screen.js"') < index.indexOf("<body>"));
  assert.match(index.slice(0, index.indexOf('src="js/big-screen.js"')), /css\/big-screen\.css">\s*<script $/, "its own css comes last");
});

test("places that are compared with a finger or used for something that flies go through big-screen", () => {
  assert.match(fs.readFileSync(path.join(repo, "js/trace.js"), "utf8"), /big\.seen\(svg\)/);
  const left = [...app.matchAll(/^.*getBoundingClientRect\(\).*$/gm)].map((m) => m[0].trim());
  assert.deepEqual(left.filter((line) => !/^cell\.getBoundingClientRect\(\);/.test(line)), []);
});

// These words would be wrong with the picture on the left.
test("「和上面的一模一樣」 keeps its picture above", () => {
  const doc = { classList: { on: null, toggle(_, yes) { this.on = yes; } } };
  const view = (dataset) => ({ querySelector: () => ({ dataset }) });
  const style = {};
  const el = () => ({ style: {}, remove() {}, getBoundingClientRect: () => ({ height: 746 }), after() {} });
  const html = Object.assign(doc, { appendChild() {}, clientWidth: 1180, style: { setProperty(k, v) { style[k] = v; } } });
  big.start({
    CSS: { supports: () => true }, innerHeight: 746, innerWidth: 1180, addEventListener() {}, XMLHttpRequest: class {},
    document: { documentElement: html, createElement: el, querySelectorAll: () => [], getElementById: () => null },
  });
  big.page(view({ screen: "math-play", step: "top" }));
  assert.equal(html.classList.on, true);
  big.page(view({ screen: "math-play", step: "same" }));
  assert.equal(html.classList.on, false);
  big.page(view({ screen: "math-play", step: "", phase: "done" }));
  assert.equal(html.classList.on, false);
  big.page(view({ screen: "home" }));
  assert.equal(html.classList.on, true);
  big.page(view({ screen: "shop" }));
  assert.equal(html.classList.on, false);
  assert.ok(Number(style["--k2"]) > 1.5);
});
