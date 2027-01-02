const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { plan, differences, groupsOf, PACKED, PAIRS, PACKS } = require("../scripts/pack_questions.js");
const { uses } = require("../scripts/inventory.js");
const explore = require("../js/explore.js");

const repo = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(repo, file));
const manifest = JSON.parse(read("audio/manifest.json").toString("utf8"));
const real = plan(manifest, groupsOf(PACKED).concat(PAIRS), uses, read);
const readNew = (file) => real.packs[file] || read(file);
const sha = (bytes) => crypto.createHash("sha1").update(bytes).digest("hex");
const fileOf = (text) => real.manifest.byText[text].split("#")[0];

test("the repository keeps one file a line; only the site that goes online is packed", () => {
  assert.ok(Object.values(manifest.byText).every((src) => !src.startsWith(PACKS)));
  assert.ok(!fs.existsSync(path.join(repo, PACKS)));
  assert.match(read(".github/workflows/pages.yml").toString(), /run: node scripts\/pack_questions\.js \. \|\| echo/);
});

test("every line, cut out of its pack, is its own recording to the byte", () => {
  assert.deepEqual(Object.keys(real.manifest.byText), Object.keys(manifest.byText));
  assert.deepEqual({ ...real.manifest, byText: 0 }, { ...manifest, byText: 0 });
  assert.deepEqual(differences(manifest, real.manifest, read, readNew), []);
  real.packed.forEach((text) => {
    const [, file, start, length] = /^(.+)#(\d+)\+(\d+)$/.exec(real.manifest.byText[text]);
    assert.equal(sha(real.packs[file].subarray(Number(start), Number(start) + Number(length))), sha(read(manifest.byText[text])), text);
  });
  // And nothing lies between the lines or after the last.
  Object.entries(real.packs).forEach(([file, bytes]) => {
    const inside = real.packed.filter((text) => fileOf(text) === file).reduce((sum, text) => sum + read(manifest.byText[text]).length, 0);
    assert.equal(inside, bytes.length);
    assert.equal(file, `${PACKS}${sha(bytes).slice(0, 12)}.mp3`);
  });
});

test("one question is one pack, and what others say too stays a file of its own", () => {
  assert.equal(PACKED.length, explore.QUESTIONS.length);
  assert.equal(Object.keys(real.packs).length, PACKED.length + PAIRS.length);
  PAIRS.forEach(([line, back]) => assert.equal(fileOf(line), fileOf(back), line));
  const packed = new Set(real.packed);
  const says = new Map();
  PACKED.forEach((row) => {
    const own = explore.lines([row]).filter((text) => packed.has(text));
    assert.ok(own.length > 1, row.id);
    assert.equal(new Set(own.map(fileOf)).size, 1, row.id);
    explore.lines([row]).forEach((text) => says.set(text, (says.get(text) || 0) + 1));
  });
  PAIRS.flat().forEach((text) => says.set(text, (says.get(text) || 0) + 1));
  real.packed.forEach((text) => {
    assert.equal(uses.get(text), 1, text);
    assert.equal(says.get(text), 1, text);
  });
  ["一，", "二，", "三，", "你答對了！", "沙子。", "停著不動。"].forEach((text) => assert.equal(real.manifest.byText[text], manifest.byText[text], text));
  assert.ok(real.spare.length === real.packed.length && real.spare.every((file) => file.startsWith("audio/clips/")));
});

test("the question lies first in its pack, however it is asked", () => {
  const start = (text) => Number((/#(\d+)\+/.exec(real.manifest.byText[text]) || [])[1]);
  let turned = 0;
  PACKED.forEach((row) => {
    const asks = [row.say, row.turn && row.turn.say].concat((row.ways || []).map((way) => way.say)).filter((text) => real.packed.includes(text));
    const rest = explore.lines([row]).filter((text) => real.packed.includes(text) && !asks.includes(text));
    if (row.turn || row.ways) turned += 1;
    if (asks.length && rest.length) assert.ok(Math.max(...asks.map(start)) < Math.min(...rest.map(start)), row.id);
  });
  assert.ok(turned > 0);
});

const files = { "audio/clips/a.mp3": "aaa", "audio/clips/b.mp3": "bb", "audio/clips/c.mp3": "cccc", "audio/clips/d.mp3": "d", "audio/taigi/1.mp3": "tw" };
const small = (extra = {}) => ({ byText: { 甲: "audio/clips/a.mp3", 乙: "audio/clips/b.mp3", 丙: "audio/clips/c.mp3", 丁: "audio/clips/d.mp3", "tw:一": "audio/taigi/1.mp3" }, gain: {}, ...extra });
const from = (all) => (file) => Buffer.from(all[file]);
const names = (out) => Object.keys(out.packs);

test("a line recorded again changes the pack of its question and no other", () => {
  const groups = [["甲", "乙"], ["丙", "丁"]];
  const one = plan(small(), groups, new Map(), from(files));
  const two = plan(small(), groups, new Map(), from({ ...files, "audio/clips/b.mp3": "BBBBB" }));
  assert.equal(names(one).length, 2);
  assert.notEqual(names(one)[0], names(two)[0]);
  assert.equal(names(one)[1], names(two)[1]);
  assert.equal(two.packs[names(two)[0]].toString(), "aaaBBBBB");
});

test("a line of two questions, of another unit, or that is not 曉臻's file is left alone; a question with one line too", () => {
  const out = plan(small(), [["甲", "乙", "丙"], ["乙", "丁", "tw:一"]], new Map([["丙", 2]]), from(files));
  assert.deepEqual(out, { manifest: small(), packs: {}, packed: [], spare: [] });
  const some = plan(small(), [["甲", "乙", "丁", "tw:一"]], new Map([["丁", 1]]), from(files));
  assert.deepEqual(some.packed, ["甲", "乙", "丁"]);
  assert.equal(some.manifest.byText["tw:一"], "audio/taigi/1.mp3");
  assert.deepEqual(some.spare, ["audio/clips/a.mp3", "audio/clips/b.mp3", "audio/clips/d.mp3"]);
});

test("a wrong cut or a lost line is found", () => {
  const out = plan(small(), [["甲", "乙"]], new Map(), from(files));
  const bytes = (file) => out.packs[file] || from(files)(file);
  assert.deepEqual(differences(small(), out.manifest, from(files), bytes), []);
  const moved = { byText: { ...out.manifest.byText, 乙: out.manifest.byText.乙.replace("#3+", "#2+") } };
  assert.deepEqual(differences(small(), moved, from(files), bytes), ["乙"]);
  const lost = { byText: { ...out.manifest.byText } };
  delete lost.byText.丙;
  assert.deepEqual(differences(small(), lost, from(files), bytes), ["丙"]);
});

// The page on an iPhone. files: { address: bytes }; what is not there answers 404.
function iphone(site, list) {
  const asked = [];
  const played = [];
  class FakeContext {
    constructor() { this.state = "running"; this.sampleRate = 24000; }
    resume() { return Promise.resolve(); }
    get destination() { return {}; }
    createBuffer() { return {}; }
    decodeAudioData(bytes) { return Promise.resolve({ duration: 0.01, words: Buffer.from(bytes).toString("utf8") }); }
    createBufferSource() {
      const source = { connect() {}, disconnect() {}, stop() {}, start() { if (source.buffer.words) played.push(source.buffer.words); setTimeout(() => source.onended && source.onended(), 1); } };
      return source;
    }
  }
  const keep = { window: global.window, fetch: global.fetch, nav: Object.getOwnPropertyDescriptor(global, "navigator") };
  const page = { site, list, asked, played, down: false };
  global.window = { AudioContext: FakeContext, addEventListener() {} };
  Object.defineProperty(global, "navigator", { value: { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }, configurable: true, writable: true });
  global.fetch = async (url) => {
    asked.push(url);
    if (page.down) throw new Error("offline");
    const name = url.split("?")[0];
    if (name === "audio/manifest.json") return { ok: true, status: 200, json: async () => page.list };
    if (page.site[name]) return { ok: true, status: 200, arrayBuffer: async () => new Uint8Array(Buffer.from(page.site[name])).buffer };
    return { ok: false, status: 404 };
  };
  delete require.cache[require.resolve("../js/speech.js")];
  page.speech = require("../js/speech.js");
  page.restore = () => {
    global.window = keep.window; global.fetch = keep.fetch; Object.defineProperty(global, "navigator", keep.nav);
    delete require.cache[require.resolve("../js/speech.js")];
  };
  page.take = () => played.splice(0);
  return page;
}
const siteOf = (out, all) => ({ ...all, ...Object.fromEntries(Object.entries(out.packs).map(([name, bytes]) => [name, bytes.toString()])) });

test("a question loads one pack, once, and the next one's can be there before it is asked", async () => {
  const out = plan(small(), [["甲", "乙"], ["丙", "丁"]], new Map(), from(files));
  const page = iphone(siteOf(out, files), out.manifest);
  const packsAsked = () => page.asked.filter((url) => url.startsWith(PACKS));
  try {
    await page.speech.loadManifest("audio/manifest.json");
    assert.equal(await page.speech.speakSeq(["甲", "tw:一"], (part) => { if (part === 0) page.speech.packsAhead(["丙", "丁", "tw:一"]); }), true);
    assert.deepEqual(packsAsked(), names(out));
    assert.equal(await page.speech.speakSeq(["乙"]), true);
    assert.equal(await page.speech.speakSeq(["丙", "丁"]), true);
    assert.deepEqual(page.take(), ["aaa", "tw", "bb", "cccc", "d"]);
    assert.deepEqual(packsAsked(), names(out), "not asked again");
    assert.equal(page.asked.filter((url) => url === "audio/taigi/1.mp3").length, 1, "a file of its own is not loaded ahead");
  } finally { page.restore(); }
});

test("on a slow net the question is said before the rest of its pack is there; a net that breaks off is tried again", async () => {
  const out = plan(small(), [["甲", "乙", "丙"]], new Map(), from(files));
  const page = iphone(siteOf(out, files), out.manifest);
  const pieces = [];
  let give = null;
  const slow = () => ({ ok: true, status: 200, body: { getReader: () => ({ read: () => new Promise((resolve, reject) => { give = { resolve, reject }; if (pieces.length) resolve({ value: new Uint8Array(Buffer.from(pieces.shift())) }); }) }) } });
  const soon = () => new Promise((resolve) => { setTimeout(resolve, 20); });
  const plain = global.fetch;
  try {
    await page.speech.loadManifest("audio/manifest.json");
    global.fetch = async (url) => { page.asked.push(url); return slow(); };
    pieces.push("aa", "ab");
    const told = page.speech.speakSeq(["甲", "乙", "丙"]);
    await soon();
    assert.deepEqual(page.take(), ["aaa"], "said, with half of the next line there");
    // It breaks off: what is there is said, the pack is asked for again, and the rest is said too.
    pieces.push("b");
    give.resolve({ value: new Uint8Array(Buffer.from(pieces.shift())) });
    await soon();
    assert.deepEqual(page.take(), ["bb"]);
    global.fetch = plain;
    give.reject(new Error("broken off"));
    assert.equal(await told, true);
    assert.equal(page.asked.filter((url) => url.startsWith(PACKS)).length, 2);
  } finally { page.restore(); }
});

test("without a net the question is silent, as one line a file was; with it again it is said", async () => {
  const out = plan(small(), [["甲", "乙"]], new Map(), from(files));
  const page = iphone(siteOf(out, files), out.manifest);
  try {
    await page.speech.loadManifest("audio/manifest.json");
    page.down = true;
    assert.equal(await page.speech.speakSeq(["甲", "乙"]), false);
    assert.deepEqual(page.take(), []);
    assert.ok(!page.asked.some((url) => url.includes("?t=")), "a dead net is no reason to ask for the list");
    page.down = false;
    assert.equal(await page.speech.speakSeq(["甲", "乙"]), true);
    assert.deepEqual(page.take(), ["aaa", "bb"]);
  } finally { page.restore(); }
});

test("a page left open while a newer version went online finds the line where it is now", async () => {
  const before = plan(small(), [["甲", "乙"]], new Map(), from(files));
  const page = iphone(siteOf(before, files), before.manifest);
  try {
    await page.speech.loadManifest("audio/manifest.json?v=1");
    // The newer version: 乙 recorded again, 甲 not; the old pack is gone, and so are the single files.
    const again = { ...files, "audio/clips/b.mp3": "new b" };
    const after = plan(small(), [["甲", "乙"]], new Map(), from(again));
    page.site = siteOf(after, {});
    page.list = after.manifest;
    assert.equal(await page.speech.speakSeq(["甲", "乙"]), true);
    assert.deepEqual(page.take(), ["aaa", "new b"]);
    assert.equal(page.asked.filter((url) => url.startsWith("audio/manifest.json?t=")).length, 1, "one new list, not one a line");
    // Gone for good: silence, and the list is not asked for with every try.
    page.site = {};
    assert.equal(await page.speech.speakSeq(["丙"]), false);
    assert.equal(await page.speech.speakSeq(["丙"]), false);
    assert.equal(page.asked.filter((url) => url.startsWith("audio/manifest.json?t=")).length, 1);
  } finally { page.restore(); }
});
