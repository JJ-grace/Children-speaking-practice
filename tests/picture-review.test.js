// scripts/picture-review: what is shown to Claude, what comes back and what is saved, with a made-up Claude.
// No key, no network, and neither Anthropic's package nor Pillow is needed.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pictures, trialOf, requestsOf, estimate, how, run } = require("../scripts/picture-review/review.cjs");

const KEY = "sk-ant-made-up-key-123";
const workflow = fs.readFileSync(path.join(__dirname, "../.github/workflows/picture-review.yml"), "utf8");
const jobOf = (name) => workflow.split(/\n(?=  [a-z]+:\n)/).find((part) => part.startsWith(`  ${name}:\n`));
const items = pictures();
const read = (id) => Buffer.from(`picture of nothing ${id.length}`).toString("base64");

function madeUpClaude(say) {
  const sent = [];
  return {
    sent,
    messages: {
      countTokens: async () => ({ input_tokens: 3000 }),
      batches: {
        list: () => [],
        create: async ({ requests }) => { sent.push(...requests); return { id: "b", processing_status: "ended" }; },
        retrieve: async () => ({ id: "b", processing_status: "ended" }),
        results: async () => (async function* () {
          for (const request of sent) {
            const count = request.params.messages[0].content.filter((part) => part.type === "image").length;
            const rows = Array.from({ length: count }, (_, i) => ({ id: `圖 ${i + 1}`, child: "東西", name: "東西", others: [], clear: "no", why: "看不出來", ...(say ? say(i) : {}) }));
            yield { custom_id: request.custom_id, result: { type: "succeeded", message: { stop_reason: "end_turn", usage: { input_tokens: 3000, output_tokens: 1000 }, content: [{ type: "text", text: JSON.stringify({ pictures: rows }) }] } } };
          }
        }()),
      },
    },
  };
}

async function go(env, client = madeUpClaude()) {
  const OUT = fs.mkdtempSync(path.join(os.tmpdir(), "picture-review-"));
  const GITHUB_STEP_SUMMARY = path.join(OUT, "summary.md");
  let error = null;
  await run({ ANTHROPIC_API_KEY: KEY, MODE: "trial", CAP: "5", OUT, GITHUB_STEP_SUMMARY, ...env }, { client, items, read, wait: async () => {}, log: () => {} }).catch((err) => { error = err; });
  const saved = (name) => (fs.existsSync(path.join(OUT, name)) ? fs.readFileSync(path.join(OUT, name), "utf8") : null);
  return { error, list: saved("list.md"), json: JSON.parse(saved("list.json") || "null"), summary: saved("summary.md") };
}

test("every picture of img/zhuyin is shown once, and each has a word", () => {
  assert.equal(items.length, fs.readdirSync(path.join(__dirname, "../img/zhuyin")).length);
  assert.deepEqual(items.filter((item) => !item.words.length), []);
  assert.deepEqual(requestsOf(items, read).flatMap((request) => request.items.map((item) => item.id)), items.map((item) => item.id));
  assert.equal(new Set(requestsOf(items, read).map((request) => request.custom_id)).size, Math.ceil(items.length / 10));
});

test("nothing that is sent says what is in a picture", () => {
  const [request] = requestsOf(items.slice(0, 10), () => "xxxx");
  const said = JSON.stringify(request.params.messages);
  request.items.forEach((item) => [item.id].concat(item.words).forEach((word) => assert.ok(!said.includes(word), word)));
});

test("a dry run asks nobody, and a trial is 40 pictures for well under a dollar", async () => {
  const claude = madeUpClaude();
  const { error, summary } = await go({ MODE: "dry", ANTHROPIC_API_KEY: "" }, claude);
  assert.equal(error, null);
  assert.equal(claude.sent.length, 0);
  assert.match(summary, /沒有花錢/);
  assert.equal(new Set(trialOf(items).map((item) => item.id)).size, 40);
  assert.ok(estimate(40) < 0.5 && estimate(items.length) < 8);
});

test("the answers stand beside the app's words, by the number of the picture", async () => {
  const claude = madeUpClaude((i) => (i === 0 ? { child: "|a|\n::error::", why: KEY } : {}));
  const { error, json, list, summary } = await go({}, claude);
  assert.equal(error, null);
  assert.equal(json.answers.length, 40);
  assert.deepEqual(json.unread, []);
  const first = trialOf(items)[0];
  const row = json.answers.find((one) => one.id === first.id);
  assert.deepEqual(row.words, first.words);
  assert.match(row.child, /error/);
  assert.ok(!list.includes(KEY) && !JSON.stringify(json).includes(KEY) && !/^::/m.test(list));
  assert.match(summary, /全部約 US\$/);
});

test("a number nobody gave, a second answer and a missing one do no harm", async () => {
  const { json } = await go({}, madeUpClaude((i) => ({ 0: { id: "圖 99" }, 1: { id: "圖 3" } })[i] || {}));
  assert.equal(json.answers.length, 32);
  assert.equal(json.unread.length, 8);
});

test("the same thing under a slightly other name is not a difference", () => {
  const said = (child, name = "別的", others = []) => ({ child, name, others });
  assert.equal(how(said("小貓"), ["貓咪"]), "child");
  assert.equal(how(said("水鳥", "鴨子"), ["鴨子"]), "name");
  assert.equal(how(said("車", "卡車", ["貨車"]), ["貨車"]), "child");
  assert.equal(how(said("樂器", "琴", ["二胡"]), ["二胡"]), "others");
  assert.equal(how(said("吉他", "琵琶"), ["二胡"]), "none");
});

test("nothing is sent when it would probably cost more than the cap", async () => {
  const claude = madeUpClaude();
  const { json } = await go({ MODE: "full", CAP: "1" }, claude);
  assert.equal(claude.sent.length, 0);
  assert.ok(json.stopped && json.unread.length === items.length);
});

test("the workflow starts by hand only, and the key and the right to write are never together", () => {
  const on = workflow.slice(workflow.indexOf("\non:"), workflow.indexOf("\npermissions:"));
  assert.ok(/workflow_dispatch:/.test(on) && !/push|pull_request|schedule|workflow_run/.test(on));
  assert.match(on, /default: dry/);
  assert.match(workflow, /\npermissions: \{\}\n/);
  assert.equal(workflow.match(/\$\{\{ secrets\./g).length, 1);
  const ask = jobOf("ask");
  assert.ok(/secrets\.ANTHROPIC_API_KEY/.test(ask) && /contents: read/.test(ask) && !/write/.test(ask));
  assert.match(ask, /github\.ref == 'refs\/heads\/main'/);
  assert.match(ask, /--require-hashes/);
  assert.ok(ask.indexOf("prepare.py") < ask.indexOf("secrets.ANTHROPIC_API_KEY"));
  assert.ok(!/actions\/checkout/.test(jobOf("save")));
  workflow.split(/\n\s+run: /).slice(1).forEach((step) => assert.ok(!step.split(/\n {6}- |\n {2}\w/)[0].includes("${{"), step));
});
