// scripts/gemini-text: what is sent to Gemini and what is printed, with a made-up Gemini (no key).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { MODELS, readPrompt, run } = require("../scripts/gemini-text/ask.cjs");

const KEY = "made-up-key-123";
const workflow = fs.readFileSync(path.join(__dirname, "../.github/workflows/gemini-text.yml"), "utf8");
const reply = (status, body) => ({ ok: status === 200, status, json: async () => body });
const said = (text, finishReason = "STOP") => reply(200, { candidates: [{ finishReason, content: { parts: [{ text: "想一下", thought: true }, { text }] } }] });
const none = async () => {};

async function go(env, answers) {
  const sent = [];
  const lines = [];
  const ask = async (url, options) => { sent.push({ url, options }); return answers[Math.min(sent.length, answers.length) - 1]; };
  let result;
  try { result = await run({ FREE_GEMINI_API_KEY: KEY, ...env }, ask, none, (line) => lines.push(line)); } catch (err) { result = err; }
  return { sent, lines, result };
}

test("only the free key is used, also when just the paid one is there", async () => {
  assert.ok(!/secrets\.GEMINI_API_KEY/.test(workflow));
  const { sent, result } = await go({ FREE_GEMINI_API_KEY: "", GEMINI_API_KEY: KEY }, [said("好")]);
  assert.match(result.message, /FREE_GEMINI_API_KEY is empty/);
  assert.equal(sent.length, 0);
});

test("the models to choose from are the free ones", async () => {
  MODELS.forEach((model) => assert.ok(workflow.includes(`- ${model}\n`), model));
  const { sent, result } = await go({ MODEL: "gemini-4-carbon" }, [said("好")]);
  assert.match(result.message, /MODEL/);
  assert.equal(sent.length, 0);
});

test("unless ask is chosen, only a short question is sent", async () => {
  const { sent, result } = await go({ DO: "", PROMPT: "stories-1" }, [said("好")]);
  assert.equal(result, true);
  assert.ok(sent[0].options.body.length < 200);
});

test("ask sends the whole prompt, and the key only in its header", async () => {
  const { sent } = await go({ DO: "ask", PROMPT: "stories-1" }, [said("一\n二")]);
  assert.equal(JSON.parse(sent[0].options.body).contents[0].parts[0].text, readPrompt("stories-1"));
  assert.ok(!sent[0].url.includes(KEY) && !sent[0].options.body.includes(KEY));
  assert.equal(sent[0].options.headers["x-goog-api-key"], KEY);
});

test("no line of an answer starts as a command, and thoughts and the key are left out", async () => {
  const { lines } = await go({ DO: "ask", PROMPT: "stories-1" }, [said(`一\r::error::x\n${KEY}`)]);
  assert.deepEqual(lines.slice(0, 3), ["| 一", "| ::error::x", "| [key]"]);
  assert.ok(!lines.join().includes("想一下"));
});

test("an answer that was cut off, or is missing, does not pass as whole", async () => {
  assert.equal((await go({}, [said("一", "MAX_TOKENS")])).result, false);
  assert.match((await go({}, [reply(200, { promptFeedback: { blockReason: "SAFETY" } })])).result.message, /SAFETY/);
});

test("a busy Gemini is asked again, a reached limit is named, a wrong key is not tried twice", async () => {
  assert.equal((await go({}, [reply(503, {}), said("好")])).result, true);
  const limit = reply(429, { error: { message: "quota", details: [{ violations: [{ quotaId: "PerDay-FreeTier" }] }] } });
  const full = await go({}, [limit]);
  assert.equal(full.sent.length, 3);
  assert.match(full.result.message, /429: quota PerDay-FreeTier/);
  const wrong = await go({}, [reply(400, { error: { message: `API key ${KEY} not valid` } })]);
  assert.equal(wrong.sent.length, 1);
  assert.ok(!wrong.result.message.includes(KEY));
});

test("a prompt's name cannot point outside its folder", () => {
  ["../ask", "a/b", "", "stories-1.txt"].forEach((name) => assert.throws(() => readPrompt(name)));
});
