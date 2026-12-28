const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const voices = require("../js/voices.js");
const { list } = require("../scripts/inventory.js");
const { lines, linesOf, kindOf, fileOf } = require("../scripts/voice_lines.js");
const { pack, problems, readList, withTellers, tellers, VOICES, PER } = require("../scripts/pack_voice.js");
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8"));

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "voice-"));
const put = (dir, texts, mark = "") => texts.forEach((text) => fs.writeFileSync(path.join(dir, fileOf(text)), `${mark}${text}`));
const said = (dir, text) => {
  const { files, byText } = readList(dir);
  const [file, start, length] = byText[text];
  return fs.readFileSync(path.join(dir, files[file])).subarray(start, start + length).toString("utf8");
};

test("曉臻 is the first voice and the one for a voice this version does not know", () => {
  assert.equal(voices.LIST[0].id, "hsiaochen");
  assert.equal(voices.dirOf("hsiaochen"), "");
  assert.equal(voices.find("taken-out").id, "hsiaochen");
  assert.equal(voices.find(null).id, "hsiaochen");
  assert.ok(manifest.byText[voices.SAMPLE]);
  // sync.js shares only profiles, rewards, daily, history and meta.
  assert.doesNotMatch(voices.KEY, /^bobo\.(profiles|rewards|daily|history|meta)\./);
});

test("every voice of the list has a sound folder, and there is no folder without a row", () => {
  const ids = voices.LIST.slice(1).map((voice) => voice.id);
  assert.equal(new Set(ids).size, ids.length);
  voices.LIST.forEach((voice) => assert.ok(voice.name && /^[a-z][a-z0-9-]*$/.test(voice.id)));
  ids.forEach((id) => assert.deepEqual(problems(path.join(VOICES, id)).slice(0, 5), [], id));
  // The voices that tell stories: every line is there, and the manifest has them all.
  const told = voices.TELLERS.map((voice) => voice.id);
  told.forEach((id) => {
    assert.ok(/^[a-z][a-z0-9-]*$/.test(id) && !ids.includes(id));
    linesOf(id).forEach(({ text }) => assert.ok(readList(path.join(VOICES, id)).byText[text], `not recorded yet by ${id}: ${text}`));
    assert.deepEqual(problems(path.join(VOICES, id), linesOf(id), false).slice(0, 5), [], id);
  });
  assert.deepEqual(withTellers(manifest, tellers()), manifest, "node scripts/pack_voice.js <id> <folder> writes it");
  assert.deepEqual(fs.existsSync(VOICES) ? fs.readdirSync(VOICES).sort() : [], ids.concat(told).sort());
});

test("注音, 慢慢說, 英文, 台語 and the real sounds are not recorded for another voice", () => {
  const texts = new Set(lines.map((line) => line.text));
  assert.ok(lines.length > 11000);
  assert.equal(new Set(lines.map((line) => line.file)).size, lines.length, "two lines with one file name");
  lines.forEach(({ text }) => {
    assert.ok(manifest.byText[text], text);
    assert.doesNotMatch(text, /[ㄅ-ㄩˊˇˋ˙]|^(en|tw|sound):/);
  });
  ["ㄅ", "˙ㄅㄚ", "en:apple"].forEach((text) => { assert.ok(manifest.byText[text], text); assert.ok(!texts.has(text), text); });
  assert.ok(!texts.has("蘋") && !texts.has("帽"), "characters of 慢慢說");
  assert.ok(texts.has("貓") && texts.has("蘋果") && texts.has("跟我說：蘋果"));
  const kinds = new Set(list.map(kindOf));
  assert.deepEqual([...kinds].sort(), ["", "en", "slow", "sound", "told", "tw", "zhuyin"]);
});

test("a voice is packed into shared files and filled in bit by bit", () => {
  const dir = temp();
  const from = temp();
  const texts = lines.slice(0, 25).map((line) => line.text).concat(voices.SAMPLE);
  put(from, texts);
  assert.deepEqual(pack(dir, from), { added: 26, replaced: 0, kept: 0, missing: lines.length - 26 });
  assert.deepEqual(problems(dir), []);
  assert.equal(readList(dir).files.length, Math.ceil(26 / PER));
  texts.forEach((text) => assert.equal(said(dir, text), text));
  assert.equal(fs.readFileSync(path.join(dir, "sample.mp3"), "utf8"), voices.SAMPLE);

  // One more line and one recorded again: the files without them keep their names.
  const before = readList(dir).files;
  const again = temp();
  put(again, [lines[30].text]);
  put(again, [texts[0]], "new ");
  assert.deepEqual(pack(dir, again), { added: 1, replaced: 1, kept: 25, missing: lines.length - 27 });
  assert.deepEqual(problems(dir), []);
  const after = readList(dir).files;
  assert.equal(after.length, before.length + 1);
  assert.notEqual(after[0], before[0]);
  assert.deepEqual(after.slice(1, 3), before.slice(1, 3));
  assert.equal(said(dir, texts[0]), `new ${texts[0]}`);
  texts.slice(1).concat(lines[30].text).forEach((text) => assert.equal(said(dir, text), text));

  // A line the app no longer says goes; one that is not for another voice is found.
  pack(dir, temp(), lines.slice(1));
  assert.ok(!readList(dir).byText[lines[0].text]);
  const bad = readList(dir);
  bad.byText["ㄅ"] = [0, 0, 3];
  bad.byText[lines[1].text] = [0, 0, 1e9];
  fs.writeFileSync(path.join(dir, "list.json"), JSON.stringify(bad));
  fs.unlinkSync(path.join(dir, bad.files[1]));
  assert.equal(problems(dir).length, 3);
});

// The page on an iPhone (Web Audio): what is loaded, and what is said by whom.
function iphone(files, { fail = [], list: known = manifest } = {}) {
  const asked = [];
  const played = [];
  class FakeContext {
    constructor() { this.state = "running"; this.sampleRate = 24000; }
    resume() { return Promise.resolve(); }
    get destination() { return {}; }
    createBuffer() { return {}; }
    decodeAudioData(bytes) { return Promise.resolve({ duration: 0.01, words: Buffer.from(bytes).toString("utf8") }); }
    createGain() { return { gain: {}, connect() {}, disconnect() {} }; }
    createBufferSource() {
      const source = { connect() {}, disconnect() {}, stop() {}, start() { if (source.buffer.words) played.push(source.buffer.words); setTimeout(() => source.onended && source.onended(), 1); } };
      return source;
    }
  }
  const keep = { window: global.window, fetch: global.fetch };
  global.window = { AudioContext: FakeContext, addEventListener() {} };
  Object.defineProperty(global, "navigator", { value: { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }, configurable: true, writable: true });
  global.fetch = async (url) => {
    asked.push(url);
    const name = url.split("?")[0];
    if (fail.includes(name)) throw new Error("offline");
    if (name === "audio/manifest.json") return { ok: true, json: async () => known };
    if (files[name]) return { ok: true, json: async () => JSON.parse(files[name]), arrayBuffer: async () => new Uint8Array(files[name]).buffer };
    if (name.startsWith("audio/clips/") || name.startsWith("audio/taigi/")) return { ok: true, arrayBuffer: async () => new TextEncoder().encode(`first:${name}`).buffer };
    return { ok: false };
  };
  delete require.cache[require.resolve("../js/speech.js")];
  const speech = require("../js/speech.js");
  const restore = () => { global.window = keep.window; global.fetch = keep.fetch; delete require.cache[require.resolve("../js/speech.js")]; };
  const first = (text) => `first:${known.byText[text]}`;
  return { speech, asked, played, restore, first, take: () => played.splice(0) };
}

function standIn(texts, mark = "B:") {
  const dir = temp();
  const from = temp();
  put(from, texts, mark);
  pack(dir, from);
  return Object.fromEntries(fs.readdirSync(dir).map((name) => [`audio/voices/b/${name}`, fs.readFileSync(path.join(dir, name))]));
}

test("the picked voice says what it has; a line it lacks, 注音 and 慢慢說 stay with 曉臻", async () => {
  const files = standIn(["跟我說：", "蘋果", "貓", "跟我說：蘋果", "你答對了！", "這是", voices.SAMPLE].filter((text) => lines.some((line) => line.text === text)));
  const { speech, asked, restore, first, take } = iphone(files);
  try {
    await speech.loadManifest("audio/manifest.json");
    await speech.speak("蘋果");
    assert.deepEqual(take(), [first("蘋果")]);
    assert.ok(!asked.some((url) => url.includes("voices")), "nothing of another voice is loaded before it is picked");

    assert.equal(await speech.setVoice("b", "audio/voices/b/", "?v=1"), true);
    assert.deepEqual(asked.filter((url) => url.includes("voices")), ["audio/voices/b/list.json?v=1"], "only the list");
    const parts = [];
    assert.equal(await speech.speakSeq(["蘋果", "貓"], (i) => parts.push(i)), true);
    assert.deepEqual(take(), ["B:蘋果", "B:貓"]);
    assert.deepEqual(parts, [0, 1]);

    // One line in one go is one person.
    assert.ok(!files["audio/voices/b/list.json"].toString().includes("\"兔子\""));
    await speech.speakSeq(["蘋果", "兔子"]);
    assert.deepEqual(take(), [first("蘋果"), first("兔子")]);
    await speech.speakSeq(["ㄅ", "蘋果"]);
    assert.deepEqual(take(), [first("ㄅ"), first("蘋果")]);
    // 慢慢說 of a word whose parts it has, and a word it does not have.
    await speech.speakSeq(["貓", "貓"], undefined, { first: true });
    assert.deepEqual(take(), [first("貓"), first("貓")]);
    // English beside it stays Jenny, 台語 the dictionary.
    await speech.speakSeq(["蘋果", "en:apple"]);
    assert.deepEqual(take(), ["B:蘋果", first("en:apple")]);
    const tw = Object.keys(manifest.byText).find((text) => text.startsWith("tw:"));
    await speech.speakSeq([tw, "蘋果"]);
    assert.deepEqual(take(), [first(tw), "B:蘋果"]);

    // Back at once, with nothing to wait for.
    speech.setVoice("hsiaochen", "");
    await speech.speak("蘋果");
    assert.deepEqual(take(), [first("蘋果")]);
  } finally { restore(); }
});

test("a voice that cannot be loaded leaves 曉臻, never silence", async () => {
  const files = standIn(["蘋果", "貓"]);
  const pack1 = Object.keys(files).find((name) => /[0-9a-f]{12}\.mp3$/.test(name));
  const one = iphone(files, { fail: [pack1] });
  try {
    await one.speech.loadManifest("audio/manifest.json");
    await one.speech.setVoice("b", "audio/voices/b/", "");
    assert.equal(await one.speech.speakSeq(["蘋果", "貓"]), true);
    assert.deepEqual(one.take(), [one.first("蘋果"), one.first("貓")]);
  } finally { one.restore(); }
  const two = iphone(files, { fail: ["audio/voices/b/list.json"] });
  try {
    await two.speech.loadManifest("audio/manifest.json");
    assert.equal(await two.speech.setVoice("b", "audio/voices/b/", ""), false);
    assert.deepEqual(two.speech.pickedVoice(), { id: "b", state: "failed" });
    await two.speech.speak("蘋果");
    assert.deepEqual(two.take(), [two.first("蘋果")]);
  } finally { two.restore(); }
});

test("the first line of the day waits a moment for the picked voice, not longer", async () => {
  const files = standIn(["蘋果"]);
  const { speech, restore, take } = iphone(files);
  const real = global.fetch;
  try {
    global.fetch = (url) => new Promise((resolve) => setTimeout(resolve, url.includes("list.json") ? 60 : 5)).then(() => real(url));
    speech.setVoice("b", "audio/voices/b/", "");
    speech.loadManifest("audio/manifest.json");
    await speech.speak("蘋果");
    assert.deepEqual(take(), ["B:蘋果"]);
    speech.setVoice("hsiaochen", "");
    global.fetch = (url) => (url.includes("list.json") ? new Promise(() => {}) : real(url));
    speech.setVoice("b", "audio/voices/b/", "");
    const from = Date.now();
    await speech.speak("蘋果");
    assert.ok(Date.now() - from < 2500);
    assert.match(take()[0], /^first:/);
  } finally { restore(); }
});

// TY, 2026-12-28: 「只有故事用新的聲音」.
const data = require("../js/data.js");
const stories = data.listenStories.concat(data.pictureStories);
const TELLER = voices.TELLERS[0].id;
function toldFiles() {
  const dir = temp();
  const from = temp();
  put(from, linesOf(TELLER).map((line) => line.text), "T:");
  pack(dir, from, linesOf(TELLER));
  const files = Object.fromEntries(fs.readdirSync(dir).map((name) => [`audio/voices/${TELLER}/${name}`, fs.readFileSync(path.join(dir, name))]));
  return { files, known: withTellers(manifest, { [TELLER]: readList(dir) }) };
}

test("the 28 stories of 2026-12-28 are told by the new voice, the older 40 are not", () => {
  assert.equal(stories.filter((story) => story.voice === TELLER).length, 28);
  assert.equal(stories.filter((story) => !story.voice).length, 40);
  const texts = new Set(linesOf(TELLER).map((line) => line.text));
  stories.filter((story) => story.voice).forEach((story) => {
    assert.ok(voices.TELLERS.some((voice) => voice.id === story.voice), story.id);
    story.panels.forEach((panel) => assert.ok(texts.has(panel.text) && texts.has(panel.hint), panel.text));
  });
  stories.filter((story) => !story.voice).forEach((story) => story.panels.forEach((panel) => assert.ok(!texts.has(panel.text), panel.text)));
  ["說話練習，", "換你說！", "你答對了！", "答錯囉，沒關係。", "你得到一個章！"].forEach((text) => assert.ok(texts.has(text), text));
  // 曉臻 has no need of a line only the new voice says; what other units say too stays hers.
  const alone = list.filter((row) => row.voice);
  assert.equal(alone.length, 252);
  assert.ok(alone.every((row) => row.voice === TELLER && !/clips/.test(manifest.byText[row.text] || "")));
  ["換你說！", "你答對了！", "答錯囉，沒關係。"].forEach((text) => assert.match(manifest.byText[text], /^audio\/clips\//));
});

test("a story with a voice of its own is hers from the first word to the last, whatever voice is picked", async () => {
  const { files, known } = toldFiles();
  const story = stories.find((one) => one.voice);
  const line = story.panels[0].text;
  const { speech, asked, restore, first, take } = iphone({ ...files, ...standIn(["你答對了！", "換你說！", "蘋果", "貓"]) }, { list: known });
  const say = async () => {
    await speech.speakSeq(["換你說！", "第二張，發生什麼事？"], undefined, { listen: true, by: TELLER });
    assert.deepEqual(take(), ["T:換你說！", "T:第二張，發生什麼事？"]);
    await speech.speak(`你答對了！${line}`, undefined, { by: TELLER });
    assert.deepEqual(take(), ["T:你答對了！", `T:${line}`]);
    speech.sayFirst("說話練習，");
    await speech.speakSeq([line, "是哪一張圖？"], undefined, { by: TELLER });
    assert.deepEqual(take(), ["T:說話練習，", `T:${line}`, "T:是哪一張圖？"]);
  };
  try {
    await speech.loadManifest("audio/manifest.json");
    await say();
    assert.ok(!asked.some((url) => url.includes("list.json")), "no list to wait for");
    // Everything else, the same words too, stays with 曉臻, or with the voice the phone has.
    await speech.speakSeq(["你答對了！", "蘋果"]);
    assert.deepEqual(take(), [first("你答對了！"), first("蘋果")]);
    await speech.speakSeq(["換你說！", "貓"], undefined, { listen: true, by: "" });
    assert.deepEqual(take(), [first("換你說！"), first("貓")]);
    await speech.setVoice("b", "audio/voices/b/", "");
    await say();
    await speech.speakSeq(["你答對了！", "蘋果"]);
    assert.deepEqual(take(), ["B:你答對了！", "B:蘋果"]);
  } finally { restore(); }
});

test("only a story asks for its voice, and it is not one to pick in 設定", () => {
  const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  assert.equal(app.split("by: (story && story.voice)").length, 2);
  assert.equal(app.match(/\bby:/g).length, 1);
  // Nothing in a story is said around lsSay.
  const from = app.indexOf("function lsPlace(");
  const part = app.slice(from, app.indexOf("function lsNext("));
  assert.doesNotMatch(part, /speech\.speak/);
  voices.TELLERS.forEach((voice) => {
    assert.ok(!voices.LIST.some((row) => row.id === voice.id));
    assert.equal(voices.find(voice.id).id, "hsiaochen");
  });
  assert.equal(voices.many(), voices.LIST.length > 1);
});

test("the manifest gets a teller's lines whole; byText only what nobody else says", () => {
  const rows = [{ text: "甲" }, { text: "乙", voice: "t" }, { text: "丙", voice: "t" }, { text: "丁", voice: "t" }];
  const told = { t: { files: ["a.mp3"], byText: { 甲: [0, 0, 5], 乙: [0, 5, 6], 丙: [0, 11, 7] } } };
  const out = withTellers({ voice: "v", byText: { 甲: "audio/clips/a.mp3", 丁: "audio/voices/t/old.mp3#0+5" }, gain: {} }, told, rows);
  assert.deepEqual(out, {
    voice: "v",
    byText: { 甲: "audio/clips/a.mp3", 乙: "audio/voices/t/a.mp3#5+6", 丙: "audio/voices/t/a.mp3#11+7" },
    gain: {},
    voices: { t: { 甲: "audio/voices/t/a.mp3#0+5", 乙: "audio/voices/t/a.mp3#5+6", 丙: "audio/voices/t/a.mp3#11+7" } },
  });
});
