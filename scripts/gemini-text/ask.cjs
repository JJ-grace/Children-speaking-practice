// Sends one prompt to Gemini and prints the answer in the log of the run (TY, 2026-12-27:
// 「我想建一組免費key的」, 「想 30 題故事」).
//
// It runs in GitHub Actions only (.github/workflows/gemini-text.yml, started by hand), with the key of
// a project without billing. The paid key of the pictures is never used here, also not when the free
// one has run out.
//
//   DO      check (what happens unless ask is chosen): one short question, to see that the key works
//           ask: sends the prompt
//   PROMPT  a file beside this one, without .txt
//   MODEL   one of MODELS
//
// Google may use what is sent on the free tier to improve its products, and the log is public: a prompt
// holds nothing about a child, no recording, no practice record, no name.
// What comes back is material to judge. Nothing here puts it into the app.
const fs = require("fs");
const path = require("path");

// Free of charge on Google's price page, 2026-12-27.
const MODELS = ["gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash"];
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function readPrompt(name) {
  if (!NAME.test(name || "")) throw new Error("PROMPT: small letters, numbers and - only");
  return fs.readFileSync(path.join(__dirname, `${name}.txt`), "utf8");
}

function textIn(answer) {
  const first = (answer.candidates || [])[0] || {};
  const text = ((first.content || {}).parts || []).filter((part) => part.text && !part.thought).map((part) => part.text).join("");
  const why = (answer.promptFeedback && answer.promptFeedback.blockReason) || first.finishReason || "no reason given";
  if (!text) throw new Error(`no answer came back (${why})`);
  return { text, whole: first.finishReason === "STOP", why };
}

async function send(text, model, key, ask, wait) {
  for (let turn = 1; ; turn += 1) {
    const res = await ask(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text }] }] }),
      signal: AbortSignal.timeout(280000),
    });
    if (res.ok) return res.json();
    const error = (await res.json().catch(() => ({}))).error || {};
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
  const prompt = env.DO === "ask" ? readPrompt(env.PROMPT) : "只回答一個字：好";
  try {
    const answer = await send(prompt, model, key, ask, wait);
    const { text, whole, why } = textIn(answer);
    // "| " before every line: text that came back must not be read as a command of GitHub Actions.
    text.split(/\r\n|\r|\n/).forEach((line) => log(`| ${line.split(key).join("[key]")}`));
    log(`${answer.modelVersion || model} ${JSON.stringify(answer.usageMetadata || {})}`);
    log(whole ? "The whole answer is above." : `The answer was cut off (${why}).`);
    return whole;
  } catch (err) {
    throw new Error(String((err && err.message) || err).split(key).join("[key]").replace(/\s+/g, " "));
  }
}

module.exports = { MODELS, readPrompt, run };

if (require.main === module) {
  run(process.env).then((whole) => { process.exitCode = whole ? 0 : 1; }, (err) => { console.error(`| ${err.message}`); process.exitCode = 1; });
}
