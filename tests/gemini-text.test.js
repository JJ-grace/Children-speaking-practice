// scripts/gemini-text: what is sent to Gemini and what is saved, with a made-up Gemini and GitHub (no key).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { MODELS, readPrompt, run } = require("../scripts/gemini-text/ask.cjs");

const KEY = "made-up-key-123";
const workflow = fs.readFileSync(path.join(__dirname, "../.github/workflows/gemini-text.yml"), "utf8");
const reply = (status, body) => ({ ok: status === 200, status, json: async () => body, text: async () => body });
const stream = (...pieces) => reply(200, pieces.map((piece) => `data: ${JSON.stringify(piece)}\r\n\r\n`).join(""));
// In two pieces, after a thought.
const said = (text, finishReason = "STOP") => stream(
  { candidates: [{ content: { parts: [{ text: "想一下", thought: true }, { text: text.slice(0, 1) }] } }] },
  { candidates: [{ finishReason, content: { parts: [{ text: text.slice(1) }] } }] },
);

// github: what GitHub has, by the end of the address.
async function go(env, answers, github = {}) {
  const OUT = fs.mkdtempSync(path.join(os.tmpdir(), "gemini-text-"));
  const sent = [];
  const asked = [];
  const ask = async (url, options) => {
    if (url.startsWith("https://api.github.com/repos/me/app/")) {
      asked.push({ url, options });
      const found = Object.keys(github).find((end) => url.endsWith(end));
      return found ? reply(200, github[found]) : reply(404, "");
    }
    sent.push({ url, options, talk: JSON.parse(options.body).contents });
    return answers[Math.min(sent.length, answers.length) - 1];
  };
  let error = null;
  await run({ FREE_GEMINI_API_KEY: KEY, GITHUB_TOKEN: "t", REPO: "me/app", OUT, ...env }, ask, async () => {}, () => {}).catch((err) => { error = err; });
  const saved = (name) => (fs.existsSync(path.join(OUT, name)) ? fs.readFileSync(path.join(OUT, name), "utf8") : null);
  return { sent, asked, error, answer: saved("answer.md"), talk: saved("talk.json") };
}

test("only the free key is used, also when just the paid one is there", async () => {
  assert.ok(!/secrets\.GEMINI_API_KEY/.test(workflow));
  const { sent, error } = await go({ FREE_GEMINI_API_KEY: "", GEMINI_API_KEY: KEY }, [said("好")]);
  assert.match(error.message, /FREE_GEMINI_API_KEY is empty/);
  assert.equal(sent.length, 0);
});

test("the models to choose from are the free ones", async () => {
  MODELS.forEach((model) => assert.ok(workflow.includes(`- ${model}\n`), model));
  const { sent, error } = await go({ MODEL: "gemini-4-carbon" }, [said("好")]);
  assert.match(error.message, /MODEL/);
  assert.equal(sent.length, 0);
});

test("what is typed in goes through the environment, never into the shell", () => {
  workflow.split(/\n\s+run: /).slice(1).forEach((step) => assert.ok(!step.split(/\n {6}- |\n {2}\w/)[0].includes("${{"), step));
});

test("unless ask is chosen, only a short question is sent and nothing is saved", async () => {
  const { sent, error, answer } = await go({ DO: "", QUESTION: "長長的問題" }, [said("好")]);
  assert.equal(error, null);
  assert.equal(sent[0].talk[0].parts[0].text, "只回答一個字：好");
  assert.equal(answer, null);
});

test("thoughts are asked for, so that something comes early, and are not saved", async () => {
  const { sent, talk, answer } = await go({ DO: "ask", QUESTION: "想" }, [said("好")]);
  assert.equal(JSON.parse(sent[0].options.body).generationConfig.thinkingConfig.includeThoughts, true);
  assert.ok(!talk.includes("想一下") && !answer.includes("想一下"));
});

test("a prompt from a file, and the key only in its header", async () => {
  const { sent, answer } = await go({ DO: "ask", PROMPT: "stories-1" }, [said(`一\n${KEY}`)]);
  assert.equal(sent[0].talk[0].parts[0].text, readPrompt("stories-1"));
  assert.ok(!sent[0].url.includes(KEY) && !sent[0].options.body.includes(KEY));
  assert.equal(sent[0].options.headers["x-goog-api-key"], KEY);
  assert.equal(answer, "一\n[key]\n");
});

test("files and changes of a branch are sent along, and GitHub never gets the key", async () => {
  const github = { "contents/js/a.js?ref=claude%2Fnew": "const a = 1;", "compare/main...claude%2Fnew": "+const a = 1;" };
  const { sent, asked } = await go({ DO: "ask", QUESTION: "找錯", FILES: "js/a.js", DIFF: "yes", BRANCH: "claude/new" }, [said("沒有")], github);
  const text = sent[0].talk[0].parts[0].text;
  assert.ok(text.startsWith("找錯\n") && text.includes("=== js/a.js ===\nconst a = 1;") && text.includes("+const a = 1;"));
  assert.ok(!JSON.stringify(asked).includes(KEY));
});

test("the next round takes the talk of the earlier run along", async () => {
  const first = await go({ DO: "ask", QUESTION: "想點子" }, [said("養魚")]);
  const second = await go({ DO: "ask", QUESTION: "還有呢", FROM_RUN: "12" }, [said("種花")], { "contents/runs/12/talk.json?ref=gemini-answers": first.talk });
  assert.deepEqual(second.sent[0].talk.map((one) => [one.role, one.parts[0].text]), [["user", "想點子"], ["model", "養魚"], ["user", "還有呢"]]);
  assert.equal(JSON.parse(second.talk).talk.length, 4);
});

test("no question, a missing file, a wrong name or too much text: nothing is sent", async () => {
  const wrong = [{}, { QUESTION: "看", FILES: "js/none.js" }, { PROMPT: "../ask" }, { PROMPT: "stories-1.txt" }, { QUESTION: "看", DIFF: "yes" },
    { QUESTION: "看", FROM_RUN: "../1" }, { QUESTION: "長".repeat(400001) }];
  for (const env of wrong) {
    const { sent, error } = await go({ DO: "ask", ...env }, [said("好")]);
    assert.ok(error, JSON.stringify(env).slice(0, 80));
    assert.equal(sent.length, 0);
  }
});

test("an answer that was cut off is saved and says so, a missing one is an error", async () => {
  assert.equal(JSON.parse((await go({ DO: "ask", QUESTION: "想" }, [said("一", "MAX_TOKENS")])).talk).end, "MAX_TOKENS");
  assert.match((await go({}, [stream({ promptFeedback: { blockReason: "SAFETY" } })])).error.message, /SAFETY/);
});

test("a busy Gemini is asked again, a reached limit is named, a wrong key is not tried twice", async () => {
  assert.equal((await go({}, [reply(503, {}), said("好")])).error, null);
  const limit = reply(429, { error: { message: "quota", details: [{ violations: [{ quotaId: "PerDay-FreeTier" }] }] } });
  const full = await go({}, [limit]);
  assert.equal(full.sent.length, 3);
  assert.match(full.error.message, /429: quota PerDay-FreeTier/);
  const wrong = await go({}, [reply(400, { error: { message: `API key ${KEY} not valid\n::error::x` } })]);
  assert.equal(wrong.sent.length, 1);
  assert.ok(!wrong.error.message.includes(KEY) && !wrong.error.message.includes("\n"));
});
