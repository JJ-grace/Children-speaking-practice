// Reads the questions one by one with Claude and makes a list of the ones worth another look: more than one
// right answer, unclear, wrong, or words nobody would say. It never changes a question: TY reads the list
// and decides (TY, 2026-12-29: 「那你開始寫程式 審題」).
//
// It runs in GitHub Actions only (.github/workflows/question-review.yml, started by hand):
//
//   MODE   dry    (what happens unless another is chosen) calls nothing and needs no key: how many questions,
//                 how many tokens, and about what it costs
//          trial  20 questions, of six units or of the one chosen
//          full   all questions, or all of the one unit chosen
//   UNIT   all (what happens unless another is chosen), or one of UNITS in collect.cjs, or new
//   FILE   only for new: questions that are not in the app yet, [{ id, text }] as JSON (readNew below)
//   MODEL  one of MODELS
//   CAP    US dollars. Nothing is sent that could take the whole run past it, breaks included.
//          And when what is left to ask would probably pass it, nothing is sent at all
//
// Asked through the Message Batches API: half the price, answers within an hour as a rule, a day at most.
//
// Going on after a break: Anthropic keeps the answers of a batch for 29 days. Every request is named after
// what is in it, so a new run first looks for answers to the same requests and asks only for the rest. Use
// "Re-run failed jobs" of the run that broke off: it takes the questions as they were then.
//
// What is sent: rules.md, a part of docs/new-questions.md and the texts of collect.cjs, all of them public
// in this repository. Nothing about a child.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { UNITS, LEFT_OUT, collect } = require("./collect.cjs");

// US dollars for a million tokens, 2026-12-29, https://platform.claude.com/docs/en/about-claude/pricing
// write and read: the rules at the start of every request, kept by Anthropic for 5 minutes. Batches: half of all four.
const MODELS = {
  "claude-opus-5-6": { name: "Opus 5.6", input: 4, write: 5, read: 0.2, output: 20 },
  "claude-fable-5-2": { name: "Fable 5.2（更強）", input: 8, write: 10, read: 0.2, output: 40 },
  "claude-sonnet-5-6": { name: "Sonnet 5.6（便宜一半）", input: 2, write: 2.5, read: 0.1, output: 10 },
  "claude-haiku-5-5": { name: "Haiku 5.5（最便宜，最弱）", input: 0.1, write: 0.125, read: 0.01, output: 0.5 },
};
const FIRST = Object.keys(MODELS)[0];
const BATCH = 0.5;
const EFFORT = "high";
const MOST_OUT = 16000;          // tokens of one answer, thoughts included. What a request can cost at most hangs on it
const KEPT_DAYS = 28;            // a day less than Anthropic keeps them
const PATIENCE = 330 * 60000;    // GitHub stops a job after 6 hours
const LOOK_EVERY = 60000;
const TRIAL_ONE = 20;            // questions of a trial of one unit
const TRIAL = { explore: 6, math: 4, find: 3, tell: 3, story: 2, sentence: 2 };

const KINDS = {
  two_answers: "不只一個答案說得通",
  wrong_fact: "答案或說明不對，或只有時候對",
  unclear: "聽一次聽不懂在問什麼",
  missing_answer: "說得通的答案沒算對",
  needs_source: "要再查證",
  no_point: "沒有教到東西",
  unnatural: "講法不自然",
  other: "其他",
};
const SURE = { high: "很確定", medium: "大概", low: "值得看一眼" };

const text = { type: "string" };
const object = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const SCHEMA = object({
  findings: {
    type: "array",
    items: object({
      id: text,
      kind: { type: "string", enum: Object.keys(KINDS) },
      quote: text,
      problem: text,
      why: text,
      suggestion: text,
      needs_picture: { type: "boolean" },
      sure: { type: "string", enum: Object.keys(SURE) },
    }),
  },
  fine: { type: "array", items: text },
});

function rules(unit) {
  const doc = fs.readFileSync(path.join(__dirname, "../../docs/new-questions.md"), "utf8");
  const parts = doc.split(/^(?=## )/m).filter((part) => /^## (每一題|找出來|小小探險家|學數學)/.test(part));
  const more = unit === NEW ? `\n\n${fs.readFileSync(path.join(__dirname, "rules-new.md"), "utf8").trim()}` : "";
  return `${fs.readFileSync(path.join(__dirname, "rules.md"), "utf8").trim()}\n\n${parts.join("").trim()}${more}`;
}

// Questions before they go live (TY, 2027-01-02). The app on main does not have them, so they come from a file,
// new-questions.json on a branch of its own: only read as text, nothing of that branch is run.
const NEW = { id: "new", name: "新題（還沒上線）", check: "question", size: 2, think: 1500 };
const ALL = UNITS.concat(NEW);

function readNew(file) {
  const rows = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(rows) || !rows.length || rows.length > 200) throw new Error("FILE: a list of 1 to 200 questions");
  const ids = new Set();
  return rows.map(({ id, text: said }) => {
    if (!/^new:[a-z0-9-]{1,60}$/.test(id) || ids.has(id)) throw new Error("FILE: each id once, like new:clock-easy");
    if (typeof said !== "string" || said.length < 4 || said.length > 6000) throw new Error(`FILE: the text of ${id} has 4 to 6000 characters`);
    ids.add(id);
    return { id, unit: NEW.id, text: said };
  });
}

const unitOf = (id) => ALL.find((unit) => unit.id === id);
const CHECKS = { question: "檢查「題目」，句子自不自然也要看。", wording: "只檢查「句子自不自然」。" };

function requestOf(unit, items, model, system) {
  const params = {
    model,
    max_tokens: MOST_OUT,
    output_config: { effort: EFFORT, format: { type: "json_schema", schema: SCHEMA } },
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: `單元：${unit.name}\n${CHECKS[unit.check]}\n\n${items.map((item) => `編號 ${item.id}\n${item.text}`).join("\n\n")}` }],
  };
  return { custom_id: `review-${crypto.createHash("sha256").update(JSON.stringify(params)).digest("hex").slice(0, 40)}`, params, unit: unit.id, items };
}

function requestsOf(items, model) {
  return ALL.flatMap((unit) => {
    const own = items.filter((item) => item.unit === unit.id);
    const system = own.length ? rules(unit) : "";
    const out = [];
    for (let i = 0; i < own.length; i += unit.size) out.push(requestOf(unit, own.slice(i, i + unit.size), model, system));
    return out;
  });
}

// The same ones every time, from the start of a unit to its end.
function trialOf(items, unit = "all") {
  return Object.entries(unit === "all" ? TRIAL : { [unit]: TRIAL_ONE }).flatMap(([id, most]) => {
    const own = items.filter((item) => item.unit === id);
    const count = Math.min(most, own.length);
    return Array.from({ length: count }, (_, i) => own[Math.floor(((i + 0.5) * own.length) / count)]);
  });
}

// ---------- what it costs ----------

// Without a key nothing can be counted, so this is a guess, rather too high than too low: about 1.6 tokens for
// a Chinese character and 0.45 for any other. Before anything is sent, Anthropic counts for real, free of charge.
function guessTokens(value) {
  const all = Array.from(value).length;
  const wide = (value.match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/gu) || []).length;
  return Math.ceil(wide * 1.6 + (all - wide) * 0.45);
}

const dollars = (model, { input = 0, write = 0, read = 0, output = 0 }) => {
  const price = MODELS[model];
  return (BATCH * (input * price.input + write * price.write + read * price.read + output * price.output)) / 1e6;
};
const costOf = (model, usage) => dollars(model, { input: usage.input_tokens, write: usage.cache_creation_input_tokens || 0, read: usage.cache_read_input_tokens || 0, output: usage.output_tokens });
// The whole question paid at the dearest input price, and an answer as long as it may be.
const mostOf = (request, tokens) => dollars(request.params.model, { write: tokens * 1.05, output: request.params.max_tokens });
const likelyOf = (request, tokens) => dollars(request.params.model, { input: tokens, output: request.items.length * (request.think || unitOf(request.unit).think) });

function estimate(items, model, think = {}) {
  const requests = requestsOf(items, model);
  const rows = ALL.map((unit) => {
    const own = requests.filter((request) => request.unit === unit.id);
    const count = own.reduce((sum, request) => sum + request.items.length, 0);
    const input = own.reduce((sum, request) => sum + guessTokens(request.params.system[0].text) + guessTokens(request.params.messages[0].content) + 300, 0);
    const output = Math.round(count * (think[unit.id] || unit.think));
    return { unit, count, requests: own.length, input, output, cost: dollars(model, { input, output }) };
  }).filter((row) => row.count);
  const sum = (name) => rows.reduce((total, row) => total + row[name], 0);
  return { rows, count: sum("count"), requests: sum("requests"), input: sum("input"), output: sum("output"), cost: sum("cost") };
}

const money = (value) => `US$${value < 0.1 ? value.toFixed(3) : value.toFixed(2)}`;
const thousands = (value) => value.toLocaleString("en-US");

function dryReport(items, unit) {
  const all = estimate(items, FIRST);
  const some = trialOf(items, unit);
  const trial = estimate(some, FIRST);
  const whole = unit === "all" ? "全部" : unitOf(unit).name;
  return [
    "## 審題：先估價（沒有呼叫 Claude，沒有花錢）",
    "",
    `用 ${MODELS[FIRST].name}，半價的批次。${whole}約 **${money(all.cost)}**，試跑 ${trial.count} 題約 **${money(trial.cost)}**。`,
    "花費大多是 Claude 想和寫的字，那是猜的，實際可能是一半到兩倍。試跑完會用真的數字再估一次。",
    "",
    "| 單元 | 看什麼 | 項目 | 送出次數 | 讀進去（約） | 想和寫（猜） | 約多少錢 |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: |",
    ...all.rows.map((row) => `| ${row.unit.name} | ${row.unit.check === "question" ? "答案和講法" : "只看講法"} | ${row.count} | ${row.requests} | ${thousands(row.input)} | ${thousands(row.output)} | ${money(row.cost)} |`),
    `| 全部 | | ${all.count} | ${all.requests} | ${thousands(all.input)} | ${thousands(all.output)} | ${money(all.cost)} |`,
    "",
    `| 換別的 Claude | ${whole} | 試跑 |`,
    "| --- | ---: | ---: |",
    ...Object.keys(MODELS).map((model) => `| ${MODELS[model].name} | ${money(estimate(items, model).cost)} | ${money(estimate(some, model).cost)} |`),
    "",
    ...(unit === "all" ? ["沒有送去看的：", "", ...LEFT_OUT.map(([what, why]) => `- **${what}**：${why}`), ""] : []),
  ].join("\n");
}

// ---------- asking ----------

// What came back, or null when it can't be used. Ids that were not asked about are dropped.
function answerOf(request, message) {
  if (message.stop_reason !== "end_turn") return null;
  const last = message.content.filter((block) => block.type === "text").pop();
  let said;
  try { said = JSON.parse(last.text); } catch { return null; }
  if (!said || !Array.isArray(said.findings) || !Array.isArray(said.fine)) return null;
  const asked = new Set(request.items.map((item) => item.id));
  const findings = said.findings.filter((one) => one && asked.has(one.id) && KINDS[one.kind] && SURE[one.sure]);
  const seen = new Set(findings.map((one) => one.id).concat(said.fine));
  return { findings, missed: [...asked].filter((id) => !seen.has(id)) };
}

// patient: false leaves alone what is still running, which may be another program's. Nobody then waits an hour for
// it; the worst that can happen is that a run that broke off is paid twice, so only for the few new questions.
// Also used by scripts/picture-review, whose requests bring their own think and read.
async function ask(requests, { client, cap, wait, now, log, patient = true }) {
  const { batches } = client.messages;
  const wanted = new Map(requests.map((request) => [request.custom_id, request]));
  const answers = new Map();
  const useless = new Map(); // paid for, but no use: asked again once
  const refused = new Map(); // not paid for: asked again once in this run
  const read = new Set();
  const more = (map, id) => map.set(id, (map.get(id) || 0) + 1);
  const used = {};           // tokens written, by unit
  let spent = 0;
  const started = now();

  async function readAnswers(batch) {
    if (read.has(batch.id)) return;
    read.add(batch.id);
    for await (const { custom_id: id, result } of await batches.results(batch.id)) {
      const request = wanted.get(id);
      if (!request) continue;
      if (result.type === "succeeded") {
        const { usage } = result.message;
        spent += costOf(request.params.model, usage);
        const own = used[request.unit] || (used[request.unit] = { items: 0, input: 0, write: 0, read: 0, output: 0 });
        own.items += request.items.length;
        own.input += usage.input_tokens;
        own.write += usage.cache_creation_input_tokens || 0;
        own.read += usage.cache_read_input_tokens || 0;
        own.output += usage.output_tokens;
        const answer = (request.read || answerOf)(request, result.message);
        if (answer) answers.set(id, answer);
        else more(useless, id);
      } else if (result.type === "errored") {
        more(refused, id);
        log(`一次沒有成功：${result.error && result.error.error ? result.error.error.type : "沒有說原因"}`);
      }
    }
  }

  async function ended(batch) {
    let latest = batch;
    while (latest.processing_status !== "ended") {
      if (now() - started > PATIENCE) throw new Error("還沒全部回來，GitHub 的時間快到了。晚一點在這次執行按 Re-run failed jobs，會接著等，已經問過的不會再付一次");
      await wait(LOOK_EVERY);
      latest = await batches.retrieve(batch.id);
    }
    return latest;
  }

  // What earlier runs asked, also one that broke off before its answers came. The newest come first.
  for await (const batch of batches.list({ limit: 100 })) {
    if (now() - Date.parse(batch.created_at) > KEPT_DAYS * 86400000) break;
    if (batch.archived_at) continue;
    if (batch.processing_status !== "ended" && !patient) continue;
    if (batch.processing_status !== "ended") log("之前送出的還在跑，先等它");
    await readAnswers(await ended(batch));
  }
  refused.clear();
  if (answers.size) log(`之前已經問過 ${answers.size} 次，直接拿來用（那些花了 ${money(spent)}）`);

  const waiting = () => requests.filter(({ custom_id: id }) => !answers.has(id) && (useless.get(id) || 0) < 2 && (refused.get(id) || 0) < 2);
  const most = new Map();
  let likely = 0;
  for (const request of waiting()) {
    const { model, output_config: output, system, messages } = request.params;
    const { input_tokens: tokens } = await client.messages.countTokens({ model, output_config: output, system, messages });
    most.set(request.custom_id, mostOf(request, tokens));
    likely += likelyOf(request, tokens);
  }

  let stopped = likely > 0 && likely > cap - spent;
  if (likely) log(`還要問的約 ${money(likely)}，上限還有 ${money(Math.max(0, cap - spent))}`);
  if (stopped) log("估起來會超過上限，所以沒有送出");
  while (!stopped && waiting().length) {
    let left = cap - spent;
    const wave = waiting().filter((request) => {
      const fits = most.get(request.custom_id) <= left;
      if (fits) left -= most.get(request.custom_id);
      return fits;
    });
    if (!wave.length) { stopped = true; break; }
    log(`送出 ${wave.length} 次（還有 ${waiting().length - wave.length} 次排在後面），最多會花 ${money(cap - spent - left)}，等 Claude 回答`);
    // Never sent twice by itself: if the connection breaks here, it may have arrived all the same.
    const batch = await batches.create({ requests: wave.map(({ custom_id, params }) => ({ custom_id, params })) }, { maxRetries: 0 });
    await readAnswers(await ended(batch));
    log(`目前一共花了 ${money(spent)}`);
  }
  return { answers, spent, stopped, used };
}

// ---------- the list ----------

// Words from outside, on one line, and not read as Markdown.
const plain = (value) => String(value || "").replace(/\s+/g, " ").trim().replace(/[\\`*_[\]<>|#~]/g, (sign) => `\\${sign}`);

function resultOf(requests, { answers, spent, stopped, used }, model, mode, unit) {
  const itemOf = new Map(requests.flatMap((request) => request.items.map((item) => [item.id, item])));
  const order = Object.keys(SURE);
  const place = new Map(ALL.map((unit, i) => [unit.id, i]));
  const findings = [...answers.values()].flatMap((answer) => answer.findings).map((one) => ({ ...one, unit: itemOf.get(one.id).unit, said: itemOf.get(one.id).text }))
    .sort((a, b) => place.get(a.unit) - place.get(b.unit) || order.indexOf(a.sure) - order.indexOf(b.sure) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const unread = requests.flatMap((request) => (answers.has(request.custom_id) ? answers.get(request.custom_id).missed : request.items.map((item) => item.id)));
  return { mode, unit, model, items: itemOf.size, unread, stopped, spent: Number(spent.toFixed(4)), used, findings };
}

function listOf(result) {
  const { findings, unread } = result;
  const lines = [
    `# 審題結果：${findings.length} 則值得看`,
    "",
    `看了 ${result.items - unread.length} 項（${MODELS[result.model].name}）。這只是清單，題目都沒有改。`,
    "Claude 只看文字，看不到圖、聽不到錄音，也可能看錯。",
    "",
  ];
  if (result.stopped) lines.push("**碰到設定的花費上限就停了，還有題目沒看。** 把上限調高再跑一次，看過的不會再付錢。", "");
  if (unread.length) lines.push(`沒有看到的 ${unread.length} 項：${unread.map((id) => `\`${id}\``).join("、")}`, "");
  let number = 0;
  ALL.forEach((unit) => {
    const own = findings.filter((one) => one.unit === unit.id);
    if (!own.length) return;
    lines.push(`## ${unit.name}（${own.length}）`, "");
    own.forEach((one) => {
      number += 1;
      lines.push(`### ${number}. ${KINDS[one.kind]}（${SURE[one.sure]}）`, "", `編號 \`${one.id}\``, "");
      if (unit.check === "question") lines.push(...one.said.split("\n").filter((line) => !line.startsWith("程式裡的題目")).map((line) => `> ${plain(line)}  `), "");
      lines.push(`- **哪一句：** ${plain(one.quote)}`, `- **問題：** ${plain(one.problem)}`, `- **為什麼：** ${plain(one.why)}`, `- **建議：** ${plain(one.suggestion)}`);
      if (one.needs_picture) lines.push("- **要看圖才能確定。**");
      lines.push("");
    });
  });
  return `${lines.join("\n").trim()}\n`;
}

// Only what helps, on one line: no key, no number of the account, no address.
function safeWords(err, key) {
  const said = String((err && err.message) || err);
  return (key ? said.split(key).join("[key]") : said)
    .replace(/sk-ant-[\w-]+/g, "[key]").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{20,}/gi, "[id]").replace(/\b(req|org|wrkspc|msgbatch)_\w+/g, "[id]").replace(/\S+@\S+/g, "[mail]")
    .replace(/\s+/g, " ").slice(0, 500);
}

function newClient(key) {
  const Anthropic = require("@anthropic-ai/sdk");
  return new Anthropic({ apiKey: key });
}

async function run(env, { client, items = null, wait = (ms) => new Promise((done) => setTimeout(done, ms)), now = Date.now, log = console.log } = {}) {
  const mode = env.MODE || "dry";
  if (!["dry", "trial", "full"].includes(mode)) throw new Error("MODE: dry, trial or full");
  const unit = env.UNIT || "all";
  if (unit !== "all" && !unitOf(unit)) throw new Error(`UNIT: all, ${ALL.map((one) => one.id).join(", ")}`);
  const every = unit === NEW.id ? readNew(env.FILE) : items || collect();
  const own = unit === "all" ? every : every.filter((item) => item.unit === unit);
  const note = (words) => { if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${words}\n`); };
  if (mode === "dry") {
    const report = dryReport(own, unit);
    log(report);
    note(report);
    return null;
  }
  const key = String(env.ANTHROPIC_API_KEY || "").trim();
  if (!key) throw new Error("ANTHROPIC_API_KEY is empty: add it in the repository's Settings > Secrets and variables > Actions");
  const model = env.MODEL || FIRST;
  if (!Object.hasOwn(MODELS, model)) throw new Error(`MODEL: one of ${Object.keys(MODELS).join(", ")}`);
  const cap = Number(env.CAP);
  if (!(cap > 0 && cap <= 100)) throw new Error("CAP: US dollars, more than 0 and at most 100");
  const chosen = mode === "trial" ? trialOf(own, unit) : own;
  const requests = requestsOf(chosen, model);
  try {
    const asked = await ask(requests, { client: client || newClient(key), cap, wait, now, log, patient: unit !== NEW.id });
    const result = resultOf(requests, asked, model, mode, unit);
    const words = [`看了 ${result.items - result.unread.length} 項，${result.findings.length} 則值得看，花了 ${money(asked.spent)}。`];
    if (result.stopped) words.push("碰到花費上限就停了，還有題目沒看。");
    if (mode === "trial") {
      const think = Object.fromEntries(Object.entries(asked.used).map(([id, { output, items: count }]) => [id, output / count]));
      words.push(`照這次的字數，${unit === "all" ? "全部" : unitOf(unit).name}跑一次約 ${money(estimate(own, model, think).cost)}。`);
    }
    fs.mkdirSync(env.OUT, { recursive: true });
    fs.writeFileSync(path.join(env.OUT, "list.md"), listOf(result).split(key).join("[key]"));
    fs.writeFileSync(path.join(env.OUT, "list.json"), `${JSON.stringify(result, null, 1).split(key).join("[key]")}\n`);
    words.forEach((line) => log(line));
    note(words.join("\n\n"));
    return result;
  } catch (err) {
    throw new Error(`沒有做完：${safeWords(err, key)}`);
  }
}

module.exports = { MODELS, KINDS, TRIAL, collect, requestsOf, trialOf, estimate, dollars, listOf, run, ask, guessTokens, money, newClient, safeWords };

if (require.main === module) {
  run(process.env).catch((err) => { console.error(err.message); process.exitCode = 1; });
}
