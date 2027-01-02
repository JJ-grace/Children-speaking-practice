// scripts/question-review: what is sent to Claude, what it can cost and what is saved, with a made-up Claude.
// No key, no network, and Anthropic's package is not needed.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { UNITS, LEFT_OUT, isLeftOut, collect } = require("../scripts/question-review/collect.cjs");
const { MODELS, trialOf, requestsOf, estimate, dollars, run } = require("../scripts/question-review/review.cjs");

const KEY = "sk-ant-made-up-key-123";
const workflow = fs.readFileSync(path.join(__dirname, "../.github/workflows/question-review.yml"), "utf8");
const jobOf = (name) => workflow.split(/\n(?=  [a-z]+:\n)/).find((part) => part.startsWith(`  ${name}:\n`));
const items = collect();
const from = (name) => require(`../js/${name}.js`);

const idsIn = (request) => [...request.params.messages[0].content.matchAll(/^編號 (.+)$/gm)].map((found) => found[1]);
const allFine = (ids) => ({ findings: [], fine: ids });
const finding = (id, more) => ({ id, kind: "two_answers", quote: "一句", problem: "兩個都對", why: "都說得通", suggestion: "換一句", needs_picture: false, sure: "high", ...more });

// say(ids, turn): what Claude answers, or { stop } for another end, or { error }.
function madeUpClaude({ say = allFine, usage = { input_tokens: 1000, output_tokens: 500 }, polls = 1, before = [] } = {}) {
  const store = new Map(before.map((batch) => [batch.id, batch]));
  const sent = [];
  let turn = 0;
  const answer = (request) => {
    const said = say(idsIn(request), turn);
    if (said.error) return { type: "errored", error: { error: { type: said.error } } };
    return { type: "succeeded", message: { stop_reason: said.stop || "end_turn", usage, content: [{ type: "text", text: typeof said === "string" ? said : JSON.stringify(said) }] } };
  };
  const client = {
    counted: 0,
    messages: {
      countTokens: async () => { client.counted += 1; return { input_tokens: 5000 }; },
      batches: {
        list: () => [...store.values()].reverse(),
        create: async ({ requests }, options) => {
          turn += 1;
          sent.push({ requests, options });
          const batch = { id: `b${store.size}`, created_at: new Date().toISOString(), processing_status: "in_progress", left: polls, results: requests.map((request) => ({ custom_id: request.custom_id, result: answer(request) })).reverse() };
          store.set(batch.id, batch);
          return batch;
        },
        retrieve: async (id) => {
          const batch = store.get(id);
          batch.left -= 1;
          if (batch.left <= 0) batch.processing_status = "ended";
          return batch;
        },
        results: async (id) => (async function* () { yield* store.get(id).results; })(),
      },
    },
  };
  return { client, sent, store };
}

async function go(env, claude = madeUpClaude(), more = {}) {
  const OUT = fs.mkdtempSync(path.join(os.tmpdir(), "question-review-"));
  const GITHUB_STEP_SUMMARY = path.join(OUT, "summary.md");
  const logs = [];
  let error = null;
  await run({ ANTHROPIC_API_KEY: KEY, MODE: "trial", CAP: "15", OUT, GITHUB_STEP_SUMMARY, ...env }, { client: claude.client, items, wait: async () => {}, log: (line) => logs.push(line), ...more }).catch((err) => { error = err; });
  const saved = (name) => (fs.existsSync(path.join(OUT, name)) ? fs.readFileSync(path.join(OUT, name), "utf8") : null);
  return { error, logs: logs.join("\n"), list: saved("list.md"), json: JSON.parse(saved("list.json") || "null"), summary: saved("summary.md") };
}

test("every question of the app is read, or left out on purpose", () => {
  const read = new Set(items.flatMap((item) => item.cards));
  const bank = from("question-bank").make({ data: from("data"), zhuyin: from("zhuyin"), house: from("zy-house"), english: from("english"), taigi: from("taigi"), math: from("math"), explore: from("explore"), moles: from("moles") });
  const missing = bank.units().flatMap((unit) => bank.cards(unit).filter((card) => !read.has(`${unit}/${card}`) && !isLeftOut(unit, card)).map((card) => `${unit}/${card}`));
  assert.deepEqual(missing, []);
  UNITS.forEach((unit) => assert.ok(items.some((item) => item.unit === unit.id), unit.id));
  assert.ok(LEFT_OUT.every(([what, why]) => what && why));
});

test("each item stands once, with something to read in it", () => {
  assert.equal(new Set(items.map((item) => item.id)).size, items.length);
  items.forEach((item) => {
    assert.match(item.id, /^[a-z]+:[A-Za-z0-9-]+$/);
    // In what the program has of a picture, null is an empty square.
    assert.ok(!/undefined|null|\[object/.test(item.text.replace(/\n程式裡的題目：.*/, "")), `${item.id}: ${item.text}`);
    assert.ok(item.text.length > 3 && item.text.length < 3000, `${item.id}: ${item.text.length}`);
  });
});

test("the choices are the words that are said aloud, with the right one named", () => {
  const melon = items.find((item) => item.id === "explore:melon").text;
  assert.match(melon, /1「西瓜浮起來」 2「石頭浮起來」 3「兩個都沉下去」\n答案：「西瓜浮起來」/);
});

test("小小探險家: the sources go along by name, with what its maker noted, and the other units stay as they are", () => {
  const plain = collect({ notes: null });
  const noted = collect({ notes: { melon: { sources: ["農業部", { name: "臺灣大百科", url: "https://x.test/a" }], others: "石頭比水重", doubt: "小西瓜也會浮嗎" }, toString: { sources: [] } } });
  const textOf = (list, id) => list.find((item) => item.id === id).text;
  assert.equal(textOf(noted, "explore:melon"), `${textOf(plain, "explore:melon")}\n備註・來源：農業部、臺灣大百科\n備註・其他選項為什麼不對：石頭比水重\n備註・還不確定的地方：小西瓜也會浮嗎`);
  const other = plain.find((item) => item.unit === "explore" && item.id !== "explore:melon");
  assert.equal(textOf(noted, other.id), `${other.text}\n備註・來源：沒有`);
  assert.deepEqual(noted.filter((item) => item.unit !== "explore"), plain.filter((item) => item.unit !== "explore"));
  assert.ok(!/備註/.test(plain.map((item) => item.text).join("")));
});

test("小小探險家: what scripts/question-table/sources.json says is what is sent", () => {
  const textOf = (id) => items.find((item) => item.id === `explore:${id}`).text;
  const facts = require("../scripts/question-table/sources.json").questions;
  from("explore").KEYS.forEach((id) => {
    const fact = facts[id];
    (fact.sources || []).forEach((one) => assert.ok(textOf(id).includes(one.name), id));
    if (!fact.sources) assert.match(textOf(id), /\n備註・來源：沒有/);
    [fact.others, fact.doubt, fact.changed].filter(Boolean).forEach((note) => assert.ok(textOf(id).includes(note), id));
  });
  assert.ok(!/https?:/.test(items.map((item) => item.text).join("")));
});

test("the words shown as right for a story are the ones the app takes", () => {
  const talk = from("story-talk");
  const { listenStories, pictureStories } = from("data");
  listenStories.concat(pictureStories).forEach((story) => {
    const { text } = items.find((item) => item.id === `story:${story.id}`);
    const shown = [...text.matchAll(/說到其中一個(?:也|就)算對：(.*)/g)].map((found) => found[1].split("、"));
    const asked = story.panels.filter((panel) => panel.hint);
    assert.equal(shown.length, asked.length, story.id);
    asked.forEach((panel, i) => {
      assert.ok(shown[i].length > 1, `${story.id} ${i + 1}`);
      shown[i].forEach((word) => assert.equal(talk.judgeQuiz(panel, word).level, "got-it", `${story.id} ${i + 1} ${word}`));
    });
  });
  // 看圖說故事: one thing of the picture in a sentence is enough, and the question comes only after a miss.
  const told = items.find((item) => item.id === `story:${pictureStories[0].id}`).text;
  assert.match(told, /第一張，發生什麼事？　一句話裡說到其中一樣/);
  assert.match(told, /沒說到才改問/);
});

test("the same questions are asked in the same words each time, so that nothing is paid twice", () => {
  const names = (list) => requestsOf(list, "claude-opus-5-6").map((request) => request.custom_id);
  const first = names(items);
  assert.deepEqual(names(collect()), first);
  assert.equal(new Set(first).size, first.length);
  first.forEach((name) => assert.match(name, /^[a-zA-Z0-9_-]{1,64}$/));
  assert.notEqual(requestsOf(items, "claude-sonnet-5-6")[0].custom_id, first[0]);
});

test("every item is asked about once, with the rules TY gave for new questions", () => {
  const requests = requestsOf(items, "claude-opus-5-6");
  assert.deepEqual(requests.flatMap(idsIn), items.map((item) => item.id));
  const { system } = requests[0].params;
  assert.match(system[0].text, /只有一個答案說得通/);
  assert.match(system[0].text, /## 每一題/);
  assert.match(system[0].text, /## 小小探險家/);
  assert.ok(!/## 新單元要加的地方/.test(system[0].text));
});

test("a dry run needs no key and asks nobody", async () => {
  const claude = madeUpClaude();
  const { error, summary, list } = await go({ MODE: "", ANTHROPIC_API_KEY: "" }, claude);
  assert.equal(error, null);
  assert.equal(claude.sent.length + claude.client.counted, 0);
  assert.match(summary, /全部約 \*\*US\$\d/);
  Object.values(MODELS).forEach((model) => assert.ok(summary.includes(model.name)));
  assert.equal(list, null);
});

test("a trial is 20 questions of six units, and costs well under a dollar", () => {
  const trial = trialOf(items);
  assert.equal(new Set(trial.map((item) => item.id)).size, 20);
  assert.equal(new Set(trial.map((item) => item.unit)).size, 6);
  assert.ok(estimate(trial, "claude-opus-5-6").cost < 0.5);
});

test("a batch costs half: 1 million read and 1 million written with Opus 5.6 are 12 dollars", () => {
  assert.equal(dollars("claude-opus-5-6", { input: 1e6, output: 1e6 }), 12);
});

test("the list has the question, the problem and the suggestion, the surest first", async () => {
  const claude = madeUpClaude({ say: (ids) => (ids[0].startsWith("explore:") ? { findings: [finding(ids[1], { sure: "low" }), finding(ids[0], { needs_picture: true })], fine: ids.slice(2) } : allFine(ids)) });
  const { error, list, json, summary } = await go({}, claude);
  assert.equal(error, null);
  assert.match(list, /審題結果：2 則/);
  assert.ok(list.indexOf("很確定") < list.indexOf("值得看一眼"));
  assert.match(list, /> 題目：/);
  assert.match(list, /要看圖才能確定/);
  assert.equal(json.findings[0].unit, "explore");
  assert.deepEqual(json.unread, []);
  assert.match(summary, /全部跑一次約 US\$/);
});

test("ids nobody asked about are dropped, and items without a word are named as not read", async () => {
  const claude = madeUpClaude({ say: (ids) => ({ findings: [finding("explore:nobody")], fine: ids.slice(1) }) });
  const { json, list } = await go({}, claude);
  assert.equal(json.findings.length, 0);
  assert.equal(json.unread.length, 6);
  assert.match(list, /沒有看到的 6 項/);
});

test("words that came back can't become Markdown, a command of GitHub Actions or a key", async () => {
  const claude = madeUpClaude({ say: (ids) => ({ findings: [finding(ids[0], { problem: `[按我](https://x.test)\n::add-mask::x <b>${KEY}` })], fine: ids.slice(1) }) });
  const { list, json, logs, summary } = await go({}, claude);
  assert.ok(list.includes("\\[按我\\]") && list.includes("\\<b\\>"));
  assert.ok(!/^::/m.test(list + logs + summary));
  assert.ok(!(list + JSON.stringify(json) + logs + summary).includes(KEY));
});

test("one unit alone: only its questions are estimated, tried and asked", async () => {
  const own = items.filter((item) => item.unit === "explore");
  const dry = await go({ MODE: "dry", UNIT: "explore" });
  assert.match(dry.summary, /小小探險家約 \*\*US\$/);
  assert.ok(!/學數學/.test(dry.summary));
  const claude = madeUpClaude();
  const { error, json } = await go({ MODE: "full", UNIT: "explore", CAP: "5" }, claude);
  assert.equal(error, null);
  assert.deepEqual(new Set(claude.sent.flatMap((batch) => batch.requests.flatMap(idsIn))), new Set(own.map((item) => item.id)));
  assert.deepEqual([json.unit, json.items, json.stopped, json.unread.length], ["explore", own.length, false, 0]);
  assert.equal(json.used.explore.items, own.length);
  assert.ok(json.spent <= 5);
  const trial = await go({ UNIT: "story" });
  assert.equal(trial.json.items, 20);
});

test("when the questions would probably cost more than the cap, nothing is sent", async () => {
  const claude = madeUpClaude();
  const { error, json, logs } = await go({ MODE: "full", UNIT: "explore", CAP: "2" }, claude);
  assert.equal(error, null);
  assert.equal(claude.sent.length, 0);
  assert.equal(json.stopped, true);
  assert.equal(json.spent, 0);
  assert.match(logs, /沒有送出/);
});

test("nothing is sent that could pass the cap, and the rest follows with what is left", async () => {
  // At most 0.17 dollars a request (16,000 tokens written), really 0.007: the first batch is small, then more fit.
  const claude = madeUpClaude();
  const { error, json } = await go({ CAP: "0.5" }, claude);
  assert.equal(error, null);
  assert.deepEqual(claude.sent.map((batch) => batch.requests.length), [2, 2, 2]);
  assert.equal(json.stopped, false);
  const small = await go({ CAP: "0.1" }, madeUpClaude());
  assert.equal(small.json.stopped, true);
  assert.equal(small.json.unread.length, 20);
  assert.match(small.list, /花費上限/);
});

test("the cap holds when answers are as long as they may be", async () => {
  const claude = madeUpClaude({ usage: { input_tokens: 5000, output_tokens: 16000 } });
  const { json } = await go({ CAP: "0.5" }, claude);
  assert.ok(json.spent <= 0.5, String(json.spent));
  assert.equal(json.stopped, true);
});

test("after a break the answers are fetched, not asked for again", async () => {
  const claude = madeUpClaude({ polls: 99 });
  let clock = Date.now();
  const broken = await go({}, claude, { now: () => (clock += 60 * 60000) });
  assert.match(broken.error.message, /Re-run failed jobs/);
  assert.equal(claude.sent.length, 1);
  claude.store.forEach((batch) => { batch.left = 1; });
  const { error, json } = await go({}, claude);
  assert.equal(error, null);
  assert.equal(claude.sent.length, 1);
  assert.equal(claude.client.counted, 6);
  assert.ok(json.spent > 0);
  assert.deepEqual(json.unread, []);
});

test("a batch of something else, or too old to have answers, is left alone", async () => {
  const other = { id: "other", created_at: new Date().toISOString(), processing_status: "ended", results: [{ custom_id: "theirs", result: { type: "errored" } }] };
  const old = { id: "old", created_at: "2020-01-01T00:00:00Z", processing_status: "ended", results: null };
  const claude = madeUpClaude({ before: [old, other] });
  const { error, json } = await go({}, claude);
  assert.equal(error, null);
  assert.deepEqual(json.unread, []);
});

test("an answer that can't be used is asked for once more, and only once", async () => {
  const claude = madeUpClaude({ say: (ids, turn) => (ids[0].startsWith("math:") && turn < 2 ? { stop: "schema_enforcement_failed" } : allFine(ids)) });
  const { json } = await go({}, claude);
  assert.deepEqual(claude.sent.map((batch) => batch.requests.length), [6, 1]);
  assert.deepEqual(json.unread, []);
  const never = madeUpClaude({ say: (ids) => (ids[0].startsWith("math:") ? "不是 JSON" : ids[0].startsWith("find:") ? { error: "api_error" } : allFine(ids)) });
  const given = await go({}, never);
  assert.equal(never.sent.length, 2);
  assert.deepEqual(new Set(given.json.unread.map((id) => id.split(":")[0])), new Set(["math", "find"]));
});

test("a batch is never sent a second time by the package itself", async () => {
  const claude = madeUpClaude();
  await go({}, claude);
  assert.deepEqual(claude.sent[0].options, { maxRetries: 0 });
});

test("an error says what helps, without the key or the account", async () => {
  const claude = madeUpClaude();
  claude.client.messages.batches.create = async () => { throw new Error(`429 org_abc123 1b4e28ba-2fa1-11d2-883f-0016d3cca427 me@x.test\n::error::${KEY}`); };
  const { error, list } = await go({}, claude);
  assert.match(error.message, /^沒有做完：429 \[id\] \[id\] \[mail\] /);
  assert.ok(!error.message.includes(KEY) && !error.message.includes("\n"));
  assert.equal(list, null);
});

const NEW_ROWS = [{ id: "new:clock-easy", text: "畫面：一個時鐘\n題目：這是幾點？" }, { id: "new:clock-hard", text: "畫面：兩個時鐘\n題目：過了幾個小時？" }, { id: "new:tone", text: "畫面：四張卡片\n題目：獅子的獅" }];
const fileOf = (rows) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "new-questions-")), "new-questions.json");
  fs.writeFileSync(file, typeof rows === "string" ? rows : JSON.stringify(rows));
  return file;
};

test("questions that are not in the app yet are read from a file, with their own rules, and nothing else is asked", async () => {
  const claude = madeUpClaude({ say: (ids) => ({ findings: [finding(ids[0])], fine: ids.slice(1) }) });
  const { error, json, list } = await go({ MODE: "full", UNIT: "new", FILE: fileOf(NEW_ROWS) }, claude);
  assert.equal(error, null);
  const { requests } = claude.sent[0];
  assert.deepEqual(requests.flatMap(idsIn), NEW_ROWS.map((row) => row.id));
  requests.forEach((request) => assert.match(request.params.system[0].text, /還沒上線的新題/));
  assert.ok(!/還沒上線的新題/.test(requestsOf(items, "claude-opus-5-6")[0].params.system[0].text));
  assert.equal(json.items, 3);
  assert.match(list, /## 新題（還沒上線）（2）/);
  const dry = await go({ MODE: "dry", UNIT: "new", FILE: fileOf(NEW_ROWS) });
  assert.match(dry.summary, /新題（還沒上線） \| 答案和講法 \| 3 \|/);
});

test("new questions do not wait for what another program left running", async () => {
  const running = { id: "other", created_at: new Date().toISOString(), processing_status: "in_progress", left: 1e9, results: [] };
  const claude = madeUpClaude({ before: [running] });
  const { error, json } = await go({ MODE: "full", UNIT: "new", FILE: fileOf(NEW_ROWS) }, claude);
  assert.equal(error, null);
  assert.equal(json.unread.length, 0);
  assert.equal(running.left, 1e9);
});

test("a file of new questions that is not one stops before anything is asked", async () => {
  const [row] = NEW_ROWS;
  for (const rows of ["no", "{}", [], [row, row], [{ ...row, id: "math:add" }], [{ ...row, id: "new:A b" }], [{ ...row, text: "" }], [{ ...row, text: 5 }], [{ ...row, text: "長".repeat(6001) }]]) {
    const claude = madeUpClaude();
    const { error } = await go({ MODE: "full", UNIT: "new", FILE: fileOf(rows) }, claude);
    assert.ok(error, JSON.stringify(rows).slice(0, 80));
    assert.equal(claude.sent.length + claude.client.counted, 0);
  }
  assert.ok((await go({ MODE: "full", UNIT: "new", FILE: "" })).error);
});

test("wrong settings stop before anything is asked", async () => {
  for (const env of [{ MODE: "all" }, { UNIT: "nothing" }, { UNIT: "toString" }, { MODEL: "claude-of-tomorrow" }, { MODEL: "toString" }, { CAP: "" }, { CAP: "1000" }, { CAP: "-1" }, { ANTHROPIC_API_KEY: "" }]) {
    const claude = madeUpClaude();
    const { error } = await go(env, claude);
    assert.ok(error, JSON.stringify(env));
    assert.equal(claude.sent.length + claude.client.counted, 0);
  }
});

test("the workflow starts by hand only, and the key and the right to write are never together", () => {
  const on = workflow.slice(workflow.indexOf("\non:"), workflow.indexOf("\npermissions:"));
  assert.ok(/workflow_dispatch:/.test(on) && !/push|pull_request|schedule|workflow_run/.test(on));
  assert.match(on, /default: dry/);
  assert.match(workflow, /\npermissions: \{\}\n/);
  assert.ok(!/secrets\./.test(jobOf("estimate")) && !/secrets\./.test(jobOf("save")));
  assert.equal(workflow.match(/\$\{\{ secrets\./g).length, 1);
  const ask = jobOf("ask");
  assert.ok(/contents: read/.test(ask) && !/write/.test(ask));
  assert.match(ask, /github\.ref == 'refs\/heads\/main'/);
  assert.ok(ask.indexOf("npm ci --ignore-scripts") < ask.indexOf("secrets.ANTHROPIC_API_KEY"));
  assert.ok(!/actions\/checkout/.test(jobOf("save")));
});

test("of the branch with new questions only the one file is fetched, and never kept with a key to it", () => {
  ["estimate", "ask"].forEach((job) => {
    const step = jobOf(job).split(/\n {6}- /).find((part) => part.includes("inputs.from"));
    assert.match(step, /if: inputs\.unit == 'new'/);
    assert.match(step, /path: new\n\s+sparse-checkout: new-questions\.json\n\s+sparse-checkout-cone-mode: false\n\s+persist-credentials: false/);
    assert.match(jobOf(job), /FILE: new\/new-questions\.json/);
  });
  assert.equal(workflow.match(/inputs\.from/g).length, 2);
});

test("what is typed in goes through the environment, never into the shell", () => {
  workflow.split(/\n\s+run: /).slice(1).forEach((step) => assert.ok(!step.split(/\n {6}- |\n {2}\w/)[0].includes("${{"), step));
});

test("every unit can be chosen", () => {
  const unit = workflow.slice(workflow.indexOf("\n      unit:"), workflow.indexOf("\n      model:"));
  assert.deepEqual([...unit.matchAll(/^ {10}- (\w+)$/gm)].map((found) => found[1]), ["all", ...UNITS.map((one) => one.id), "new"]);
  assert.match(unit, /default: all/);
  ["estimate", "ask"].forEach((job) => assert.match(jobOf(job), /UNIT: \$\{\{ inputs\.unit \}\}/));
});

test("the models to choose from have a price", () => {
  const offered = [...workflow.matchAll(/^ +- (claude-[a-z0-9-]+)$/gm)].map((found) => found[1]);
  assert.ok(offered.length > 1);
  offered.forEach((model) => assert.ok(MODELS[model], model));
});
