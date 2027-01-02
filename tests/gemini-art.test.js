// scripts/gemini-art: what is sent to Gemini and what comes back, with a made-up Gemini (no key, no cost).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const zhuyin = require("../js/zhuyin.js");
const { MOST, readList, choose, request, drawingIn, run } = require("../scripts/gemini-art/draw.cjs");

const ROOT = path.join(__dirname, "..");
const LISTS = fs.readdirSync(path.join(ROOT, "scripts/gemini-art")).filter((file) => file.endsWith(".json")).map((file) => file.slice(0, -5));
const KEY = "made-up-key-123";
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "gemini-art-"));
const reply = (status, body) => ({ ok: status === 200, status, json: async () => body });
const drawn = (text) => reply(200, { candidates: [{ content: { parts: [{ text: "好的" }, { thought: true, inlineData: { mimeType: "image/png", data: "c2tldGNo" } }, { inlineData: { mimeType: "image/png", data: Buffer.from(text).toString("base64") } }] } }] });
const none = async () => {};
const jpeg = (text) => reply(200, { candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/jpeg", data: Buffer.from(text).toString("base64") } }] } }] });

test("every list names pictures the app has, once each, and fits in a run", () => {
  assert.ok(LISTS.length > 0);
  LISTS.forEach((name) => {
    const list = readList(name);
    list.refs.forEach((ref) => assert.ok(fs.existsSync(path.join(ROOT, ref)), ref));
    const names = list.pictures.map((row) => row.name);
    assert.equal(new Set(names).size, names.length);
    assert.ok(names.length <= MOST, name);
    list.pictures.forEach((row) => {
      if (!list.icon) assert.ok(zhuyin.WORDS.some((entry) => entry.pic === row.name && entry.word === row.word), `${row.name} ${row.word}`);
      assert.ok(row.prompt.includes("主角"), row.name);
    });
  });
});

test("a list's name cannot point outside its folder", () => {
  ["../draw", "a/b", "", "trial-1.json"].forEach((name) => assert.throws(() => readList(name)));
});

test("only the pictures asked for, and never too many", () => {
  const list = readList("trial-1");
  assert.deepEqual(choose(list, "bun, dolphin").map((row) => row.name), ["bun", "dolphin"]);
  assert.throws(() => choose(list, "bun,apple"), /apple/);
  assert.throws(() => choose(list, "", "再胖一點"), /one picture/);
  const many = { pictures: Array.from({ length: MOST + 1 }, (_, i) => ({ name: `p${i}` })) };
  assert.throws(() => choose(many, ""), /at most/);
});

test("the request: style pictures first, words last, a square 1K picture without background", () => {
  const list = readList("trial-1");
  const body = request(list, list.pictures[0], "", "");
  const parts = body.contents[0].parts;
  assert.equal(parts.length, list.refs.length + 1);
  assert.equal(parts[0].inlineData.mimeType, "image/webp");
  assert.ok(parts.at(-1).text.includes(list.pictures[0].prompt));
  assert.deepEqual(body.generationConfig.imageConfig, { aspectRatio: "1:1", imageSize: "1K", background: "TRANSPARENT" });
});

test("an icon is filled to the edges: nothing see-through is asked for", () => {
  const list = readList("icon-1");
  const { imageConfig } = request(list, list.pictures[0], "", "").generationConfig;
  assert.deepEqual(imageConfig, { aspectRatio: "1:1", imageSize: "1K" });
});

test("the finished drawing is kept, not a sketch, and the key is only in the header", async () => {
  const out = temp();
  const asked = [];
  const said = [];
  const all = await run({ GEMINI_API_KEY: KEY, DO: "draw", LIST: "trial-1", ONLY: "bun,rag", OUT: out }, async (url, what) => { asked.push([url, what]); return drawn("picture"); }, none, (line) => said.push(line));
  assert.equal(all, true);
  assert.equal(asked.length, 2);
  asked.forEach(([url, what]) => {
    assert.equal(what.headers["x-goog-api-key"], KEY);
    assert.ok(url.endsWith(":generateContent"));
    assert.ok(!url.includes(KEY) && !what.body.includes(KEY));
  });
  assert.equal(fs.readFileSync(path.join(out, "bun.png"), "utf8"), "picture");
  assert.ok(!said.join("").includes(KEY));
});

test("a correction sends the earlier picture along", async () => {
  const before = temp();
  fs.mkdirSync(path.join(before, "runs/123"), { recursive: true });
  fs.writeFileSync(path.join(before, "runs/123/bun.png"), "old");
  let body;
  const env = { GEMINI_API_KEY: KEY, DO: "draw", LIST: "trial-1", ONLY: "bun", FIX: "皺褶再清楚一點", FROM_RUN: "123", DRAWINGS: before, OUT: temp() };
  await run(env, async (url, what) => { body = JSON.parse(what.body); return drawn("new"); }, none, () => {});
  const parts = body.contents[0].parts;
  assert.equal(Buffer.from(parts.at(-2).inlineData.data, "base64").toString(), "old");
  assert.ok(parts.at(-1).text.includes("皺褶再清楚一點"));
  await assert.rejects(run(Object.assign({}, env, { FROM_RUN: "124" }), none, none, () => {}), /no bun\.png/);
  await assert.rejects(run(Object.assign({}, env, { FROM_RUN: "../123" }), none, none, () => {}), /FROM_RUN/);
});

test("busy: asked again; a wrong key: stops at once and is never printed", async () => {
  let turns = 0;
  const env = { GEMINI_API_KEY: KEY, DO: "draw", LIST: "trial-1", ONLY: "bun", OUT: temp() };
  assert.equal(await run(env, async () => { turns += 1; return turns < 3 ? reply(503, {}) : drawn("ok"); }, none, () => {}), true);
  assert.equal(turns, 3);

  turns = 0;
  const out = temp();
  const said = [];
  const all = await run({ GEMINI_API_KEY: KEY, DO: "draw", LIST: "trial-1", OUT: out }, async () => { turns += 1; return reply(400, { error: { message: `API key ${KEY} not valid` } }); }, none, (line) => said.push(line));
  assert.equal(all, false);
  assert.equal(turns, 1);
  assert.ok(!said.join("").includes(KEY) && !fs.readFileSync(path.join(out, "run.json"), "utf8").includes(KEY));
  await assert.rejects(run({ LIST: "trial-1", OUT: temp() }, none, none, () => {}), /GEMINI_API_KEY is empty/);
});

test("a paid picture is always kept: an icon comes back as a JPEG, a word picture that does is kept and reported", async () => {
  const icon = readList("icon-1").pictures[0].name;
  const env = { GEMINI_API_KEY: KEY, DO: "draw", LIST: "icon-1", ONLY: icon, OUT: temp() };
  assert.equal(await run(env, async () => jpeg("icon"), none, () => {}), true);
  assert.equal(fs.readFileSync(path.join(env.OUT, `${icon}.jpg`), "utf8"), "icon");

  const word = { GEMINI_API_KEY: KEY, DO: "draw", LIST: "trial-1", ONLY: "bun", OUT: temp() };
  assert.equal(await run(word, async () => jpeg("bun"), none, () => {}), false);
  assert.equal(fs.readFileSync(path.join(word.OUT, "bun.jpg"), "utf8"), "bun");

  const before = temp();
  fs.mkdirSync(path.join(before, "runs/7"), { recursive: true });
  fs.writeFileSync(path.join(before, `runs/7/${icon}.jpg`), "old");
  let body;
  await run({ ...env, FIX: "臉再大一點", FROM_RUN: "7", DRAWINGS: before, OUT: temp() }, async (url, what) => { body = JSON.parse(what.body); return jpeg("new"); }, none, () => {});
  assert.equal(body.contents[0].parts.at(-2).inlineData.mimeType, "image/jpeg");

  // The job that saves them takes every ending the script can write.
  const yml = fs.readFileSync(path.join(ROOT, ".github/workflows/gemini-art.yml"), "utf8");
  ["*.png", "*.jpg", "*.webp", "*.bin", "run.json"].forEach((file) => assert.ok(yml.includes(`-name '${file}'`) || yml.includes(`-name ${file} `), file));
});

test("an answer without a picture says why", () => {
  assert.match(drawingIn({ promptFeedback: { blockReason: "SAFETY" } }).why, /SAFETY/);
  assert.match(drawingIn({ candidates: [{ finishReason: "NO_IMAGE" }] }).why, /NO_IMAGE/);
});

test("the key test draws nothing, and is what happens unless drawing is chosen", async () => {
  for (const DO of [undefined, "", "check", "DRAW"]) {
    const asked = [];
    const out = temp();
    const all = await run({ GEMINI_API_KEY: KEY, DO, LIST: "trial-1", OUT: out }, async (url, what) => { asked.push([url, what]); return reply(200, { name: "models/gemini-nano-banana-3" }); }, none, () => {});
    assert.equal(all, true);
    assert.equal(asked.length, 1);
    assert.ok(!asked[0][0].includes("generateContent") && !asked[0][1].method && !asked[0][1].body);
    assert.deepEqual(fs.readdirSync(out), ["run.json"]);
  }
  const out = temp();
  const said = [];
  assert.equal(await run({ GEMINI_API_KEY: KEY, OUT: out }, async () => reply(400, { error: { message: `API key ${KEY} not valid` } }), none, (line) => said.push(line)), false);
  assert.match(said.join(""), /400.*not valid/);
  assert.ok(!said.join("").includes(KEY) && !fs.readFileSync(path.join(out, "run.json"), "utf8").includes(KEY));
});

test("the workflow starts by hand only, and the key and the right to write are never in one job", () => {
  const yml = fs.readFileSync(path.join(ROOT, ".github/workflows/gemini-art.yml"), "utf8");
  const on = yml.slice(yml.indexOf("\non:"), yml.indexOf("\npermissions:"));
  assert.ok(on.includes("workflow_dispatch"));
  assert.ok(!/^ {2}(push|pull_request|pull_request_target|schedule|workflow_run|issue_comment|repository_dispatch):/m.test(on));
  assert.match(on, /do:[\s\S]*?default: check\n/);
  const [ask, save] = yml.slice(yml.indexOf("\n  ask:")).split("\n  save:");
  assert.ok(ask.includes("secrets.GEMINI_API_KEY") && !ask.includes(": write"));
  assert.ok(save.includes("contents: write") && !save.includes("secrets."));
  assert.equal(yml.split("secrets.").length, 2, "the key goes to one step");
  assert.equal(yml.split("git push").length, 2);
  assert.ok(save.includes("git push origin HEAD:refs/heads/gemini-drawings"));
  assert.ok(!save.includes("node "), "nothing of the repository runs where it can write");
  // What is typed when starting it reaches the script as data, never inside a command.
  const commands = yml.split("\n      - ").map((step) => step.split(/\n {8}run:/)[1] || "").join("\n");
  assert.ok(commands.includes("git push") && !commands.includes("${{"));
});
