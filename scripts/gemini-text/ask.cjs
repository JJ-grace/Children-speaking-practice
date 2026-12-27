// Puts a question to Gemini in words, free of charge (TY, 2026-12-27: 「我想建一組免費key的」, 「想 30 題故事」,
// and 「兩個都要」: talking ideas over, and a second look at changes before he merges them).
//
// It runs in GitHub Actions only (.github/workflows/gemini-text.yml, started by hand), with the key of
// a project without billing. The paid key of the pictures is never used here, also not when the free
// one has run out.
//
//   DO        check (what happens unless ask is chosen): one short question, to see that the key works
//   PROMPT    a file beside this one, without .txt; QUESTION: the question itself. One of them, or both
//   FROM_RUN  goes on with the talk of an earlier run, whose number this is
//   FILES     files of this repository to send along, with commas; DIFF=yes: what BRANCH changes
//   BRANCH    where those files are (main when empty)
//   MODEL     one of MODELS
//
// Google may use what is sent on the free tier to improve its products, and questions and answers are
// public here: nothing about a child, no recording, no practice record, no name.
// What comes back is material to judge. It lands on the branch gemini-answers, never in the app.
const fs = require("fs");
const path = require("path");

// Free of charge on Google's price page, 2026-12-27.
// The first one is asked unless another is chosen: on that day it answered, the other two did not in time.
const MODELS = ["gemini-3.8-flash", "gemini-helium", "gemini-4-hydrogen"];
const ANSWERS = "gemini-answers";
const MOST = 400000; // characters in one request
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function readPrompt(name) {
  if (!NAME.test(name)) throw new Error("PROMPT: small letters, numbers and - only");
  return fs.readFileSync(path.join(__dirname, `${name}.txt`), "utf8");
}

// A text of this repository, as GitHub has it on a branch. Read only, nothing of it is run.
async function fromGitHub(env, ask, where, accept) {
  const res = await ask(`https://api.github.com/repos/${env.REPO}/${where}`, {
    headers: { accept: `application/vnd.github.${accept}`, authorization: `Bearer ${env.GITHUB_TOKEN}` },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${where}`);
  return res.text();
}

const fileAt = (env, ask, file, branch) => fromGitHub(env, ask, `contents/${file.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(branch)}`, "raw+json");

// The talk so far and the new question, in the form Gemini takes.
async function talkOf(env, ask) {
  const branch = env.BRANCH || "main";
  const parts = [env.PROMPT && readPrompt(env.PROMPT), String(env.QUESTION || "").trim()].filter(Boolean);
  if (!parts.length) throw new Error("no question: fill in PROMPT or QUESTION");
  for (const file of String(env.FILES || "").split(",").map((one) => one.trim()).filter(Boolean)) {
    parts.push(`=== ${file} ===\n${await fileAt(env, ask, file, branch)}`);
  }
  if (env.DIFF === "yes") {
    if (branch === "main") throw new Error("DIFF: say which BRANCH");
    parts.push(`=== ${branch} 改了什麼（git diff）===\n${await fromGitHub(env, ask, `compare/main...${encodeURIComponent(branch)}`, "diff")}`);
  }
  let before = [];
  if (env.FROM_RUN) {
    if (!/^\d+$/.test(env.FROM_RUN)) throw new Error("FROM_RUN: the number of a run");
    before = JSON.parse(await fileAt(env, ask, `runs/${env.FROM_RUN}/talk.json`, ANSWERS)).talk;
  }
  const talk = [...before, { role: "user", parts: [{ text: parts.join("\n\n") }] }];
  const size = JSON.stringify(talk).length;
  if (size > MOST) throw new Error(`${size} characters, at most ${MOST}: send fewer files`);
  return talk;
}

// An answer comes in pieces, one "data: {...}" a line. Its thoughts are asked for as well, and left out
// here: they come first, and node gives up when nothing has come in 300 seconds, which is shorter than
// Gemini thinks about 10 stories.
function answerIn(stream) {
  const pieces = stream.split(/\r?\n/).filter((line) => line.startsWith("data: ")).map((line) => JSON.parse(line.slice(6)));
  const firsts = pieces.map((piece) => (piece.candidates || [])[0] || {});
  const last = (list) => list.filter(Boolean).pop();
  const text = firsts.flatMap((first) => (first.content || {}).parts || []).filter((part) => part.text && !part.thought).map((part) => part.text).join("");
  const end = last(pieces.map((piece) => piece.promptFeedback && piece.promptFeedback.blockReason)) || last(firsts.map((first) => first.finishReason)) || "no reason given";
  if (!text) throw new Error(`no answer came back (${end})`);
  return { text, end, model: last(pieces.map((piece) => piece.modelVersion)), usage: last(pieces.map((piece) => piece.usageMetadata)) };
}

async function send(talk, model, key, ask, wait, log) {
  for (let turn = 1; ; turn += 1) {
    const res = await ask(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: talk, generationConfig: { thinkingConfig: { includeThoughts: true } } }),
      signal: AbortSignal.timeout(900000),
    });
    if (res.ok) return answerIn(await res.text());
    const error = (await res.json().catch(() => ({}))).error || {};
    log(`Gemini answered ${res.status} (try ${turn})`);
    if ((res.status === 429 || res.status === 503) && turn < 3) { await wait(turn * 30000); continue; }
    // The name of the limit that was reached says whether it is one of the free tier.
    const limits = (error.details || []).flatMap((one) => one.violations || []).map((one) => one.quotaId).filter(Boolean);
    throw new Error(`Gemini answered ${res.status}: ${String(error.message || "").slice(0, 600)} ${limits.join(", ")}`);
  }
}

async function run(env, ask = fetch, wait = (ms) => new Promise((done) => setTimeout(done, ms)), log = console.log) {
  const key = String(env.FREE_GEMINI_API_KEY || "").trim();
  if (!key) throw new Error("FREE_GEMINI_API_KEY is empty: add it in the repository's Settings > Secrets and variables > Actions");
  const model = env.MODEL || MODELS[0];
  if (!MODELS.includes(model)) throw new Error(`MODEL: one of ${MODELS.join(", ")}`);
  const asking = env.DO === "ask";
  try {
    const talk = asking ? await talkOf(env, ask) : [{ role: "user", parts: [{ text: "只回答一個字：好" }] }];
    const { text, end, model: used = model, usage = {} } = await send(talk, model, key, ask, wait, log);
    log(`${used} ${JSON.stringify(usage)}`);
    if (!asking) { log("The key works."); return; }
    talk.push({ role: "model", parts: [{ text }] });
    fs.mkdirSync(env.OUT, { recursive: true });
    fs.writeFileSync(path.join(env.OUT, "answer.md"), `${text.split(key).join("[key]")}\n`);
    fs.writeFileSync(path.join(env.OUT, "talk.json"), `${JSON.stringify({ model: used, end, talk }, null, 1).split(key).join("[key]")}\n`);
    log(end === "STOP" ? "The whole answer is saved." : `The answer is saved, but was cut off (${end}).`);
  } catch (err) {
    // On one line and not at its start: words that came back must not be read as a command of GitHub Actions.
    throw new Error(`Not answered: ${String((err && err.message) || err).split(key).join("[key]").replace(/\s+/g, " ")}`);
  }
}

module.exports = { MODELS, readPrompt, run };

if (require.main === module) {
  run(process.env).catch((err) => { console.error(err.message); process.exitCode = 1; });
}
