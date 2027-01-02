// Shows the pictures of img/zhuyin to Claude without saying what they are, asks what a child of 4 to 6 would call
// them, and sets that beside the word the app uses (TY, 2027-01-02: 「1 和 2 都做」). It changes no picture.
//
// It runs in GitHub Actions only (.github/workflows/picture-review.yml, started by hand):
//
//   MODE      dry (what happens unless another is chosen) asks nobody and needs no key; trial 40 pictures; full all
//   CAP       US dollars. Nothing is sent that could take the whole run past it, and when what is left to ask
//             would probably pass it, nothing is sent at all
//   PICTURES  the folder made by prepare.py
//
// How it asks, what it costs and going on after a break: scripts/question-review/review.cjs, whose ask() it uses.
// What is sent: rules.md here and the pictures, with a number instead of their name. Nothing about a child.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { MODELS, ask, dollars, guessTokens, money, newClient, safeWords } = require("../question-review/review.cjs");
const from = (name) => require(`../../js/${name}.js`);

const MODEL = "claude-opus-5-6";
const TOGETHER = 10;     // pictures in one request
const TRIAL = 40;
const THINK = 250;       // tokens written for one picture, thoughts included: a guess until the trial
const MOST_OUT = 8000;
const SIDE = 312;        // prepare.py
const DOTS = Math.ceil(SIDE / 28) ** 2;   // tokens of one picture
const CLEAR = ["yes", "maybe", "no"];

const text = { type: "string" };
const object = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const SCHEMA = object({
  pictures: { type: "array", items: object({ id: text, child: text, name: text, others: { type: "array", items: text }, clear: { type: "string", enum: CLEAR }, why: text }) },
});

// Every picture of the folder with the words the app has for it: 認識注音, then 學台語 and 學英文.
function pictures(folder = path.join(__dirname, "../../img/zhuyin")) {
  const words = new Map();
  const add = (pic, word) => { if (word) words.set(pic, [...new Set((words.get(pic) || []).concat(word))]); };
  from("zhuyin").WORDS.forEach((row) => add(row.pic, row.word));
  Object.values(from("taigi").DECKS).forEach((deck) => deck.items.forEach((row) => add(row.pic, row.hua)));
  from("english").WORDS.forEach((row) => add(row.pic, row.zh));
  // The order says nothing about what is in a picture, and is the same every time.
  const place = (pic) => crypto.createHash("sha256").update(pic).digest("hex");
  return fs.readdirSync(folder).filter((file) => file.endsWith(".webp")).map((file) => file.slice(0, -5))
    .sort((a, b) => (place(a) < place(b) ? -1 : 1))
    .map((pic) => ({ id: pic, words: words.get(pic) || [] }));
}

const trialOf = (items) => Array.from({ length: TRIAL }, (_, i) => items[Math.floor(((i + 0.5) * items.length) / TRIAL)]);

function readAnswer(request, message) {
  if (message.stop_reason !== "end_turn") return null;
  const last = message.content.filter((block) => block.type === "text").pop();
  let said;
  try { said = JSON.parse(last.text); } catch { return null; }
  if (!said || !Array.isArray(said.pictures)) return null;
  const findings = [];
  const seen = new Set();
  said.pictures.forEach((one) => {
    const item = request.items[Number(String(one.id).replace(/\D/g, "")) - 1];
    if (!item || seen.has(item.id) || !CLEAR.includes(one.clear)) return;
    seen.add(item.id);
    findings.push({ ...one, id: item.id });
  });
  return { findings, missed: request.items.map((item) => item.id).filter((id) => !seen.has(id)) };
}

function requestsOf(items, read) {
  const system = fs.readFileSync(path.join(__dirname, "rules.md"), "utf8").trim();
  const out = [];
  for (let i = 0; i < items.length; i += TOGETHER) {
    const own = items.slice(i, i + TOGETHER);
    const content = own.flatMap((item, n) => [{ type: "text", text: `圖 ${n + 1}` }, { type: "image", source: { type: "base64", media_type: "image/jpeg", data: read(item.id) } }]);
    const params = {
      model: MODEL,
      max_tokens: MOST_OUT,
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system,
      messages: [{ role: "user", content }],
    };
    out.push({ custom_id: `pictures-${crypto.createHash("sha256").update(JSON.stringify(params)).digest("hex").slice(0, 40)}`, params, unit: "pictures", items: own, think: THINK, read: readAnswer });
  }
  return out;
}

function estimate(count, think = THINK) {
  const system = guessTokens(fs.readFileSync(path.join(__dirname, "rules.md"), "utf8")) + 400;
  return dollars(MODEL, { input: Math.ceil(count / TOGETHER) * system + count * (DOTS + 8), output: count * think });
}

// 「小貓」「貓咪」「貓」: the same to the eye of this program. The rest is for a person to look at.
const bare = (word) => String(word).replace(/[\s「」（）()]/g, "").replace(/^(?:小|大)(?=.)/, "").replace(/(?<=.)子$/, "");
const same = (a, b) => { const [x, y] = [bare(a), bare(b)]; return Boolean(x && y) && (x === y || x.includes(y) || y.includes(x)); };
function how({ child, name, others }, words) {
  const hit = (said) => words.some((word) => same(said, word));
  if (hit(child)) return "child";
  if (hit(name)) return "name";
  return others.some(hit) ? "others" : "none";
}

const plain = (value) => String(value || "").replace(/\s+/g, " ").trim().replace(/[\\`*_[\]<>|#~]/g, (sign) => `\\${sign}`);
function listOf({ answers, spent }) {
  const rows = answers.filter((row) => row.how !== "child" || row.clear !== "yes");
  const order = (row) => ["none", "others", "name", "child"].indexOf(row.how) * 3 - CLEAR.indexOf(row.clear);
  return `${[
    `# 注音的圖：${answers.length} 張，${rows.length} 張要再看`,
    "",
    `${MODELS[MODEL].name} 不知道答案，只看圖說像什麼。程式只比字，別的叫法也會在這裡。花了 ${money(spent)}。`,
    "",
    "| 圖 | app 的詞 | 小朋友會說 | 大人看像 | 也像 | 清楚嗎 | 哪裡看不出來 |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...rows.sort((a, b) => order(a) - order(b) || (a.id < b.id ? -1 : 1)).map((row) => `| ${[row.id, row.words.join("、"), row.child, row.name, row.others.join("、"), { yes: "清楚", maybe: "不太清楚", no: "看不出來" }[row.clear], row.why].map(plain).join(" | ")} |`),
  ].join("\n")}\n`;
}

async function run(env, { client, items = pictures(), wait = (ms) => new Promise((done) => setTimeout(done, ms)), now = Date.now, log = console.log, read = (id) => fs.readFileSync(path.join(env.PICTURES, `${id}.jpg`)).toString("base64") } = {}) {
  const note = (words) => { log(words); if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${words}\n\n`); };
  const mode = env.MODE || "dry";
  if (!["dry", "trial", "full"].includes(mode)) throw new Error("MODE: dry, trial or full");
  if (mode === "dry") {
    note(`沒有花錢。${items.length} 張約 ${money(estimate(items.length))}，試 ${TRIAL} 張約 ${money(estimate(TRIAL))}。`);
    return null;
  }
  const key = String(env.ANTHROPIC_API_KEY || "").trim();
  if (!key) throw new Error("ANTHROPIC_API_KEY is empty");
  const cap = Number(env.CAP);
  if (!(cap > 0 && cap <= 100)) throw new Error("CAP: US dollars, more than 0 and at most 100");
  const chosen = mode === "trial" ? trialOf(items) : items;
  try {
    const requests = requestsOf(chosen, read);
    const asked = await ask(requests, { client: client || newClient(key), cap, wait, now, log });
    const wordsOf = new Map(items.map((item) => [item.id, item.words]));
    const answers = [...asked.answers.values()].flatMap((answer) => answer.findings)
      .map(({ id, child, name, others, clear, why }) => ({ id, words: wordsOf.get(id), child, name, others, clear, why, how: how({ child, name, others }, wordsOf.get(id)) }))
      .sort((a, b) => (a.id < b.id ? -1 : 1));
    const seen = new Set(answers.map((row) => row.id));
    const unread = chosen.map((item) => item.id).filter((id) => !seen.has(id));
    const result = { mode, model: MODEL, pictures: chosen.length, unread, stopped: asked.stopped, spent: Number(asked.spent.toFixed(4)), used: asked.used, answers };
    fs.mkdirSync(env.OUT, { recursive: true });
    fs.writeFileSync(path.join(env.OUT, "list.md"), listOf(result).split(key).join("[key]"));
    fs.writeFileSync(path.join(env.OUT, "list.json"), `${JSON.stringify(result, null, 1).split(key).join("[key]")}\n`);
    note(`看了 ${answers.length} 張，花了 ${money(asked.spent)}。${unread.length ? `沒看到 ${unread.length} 張。` : ""}${asked.stopped ? "碰到花費上限就停了。" : ""}`);
    if (mode === "trial" && answers.length) note(`照這次的字數，全部約 ${money(estimate(items.length, asked.used.pictures.output / answers.length))}。`);
    return result;
  } catch (err) {
    throw new Error(`沒有做完：${safeWords(err, key)}`);
  }
}

module.exports = { pictures, trialOf, requestsOf, estimate, how, run };

if (require.main === module) {
  run(process.env).catch((err) => { console.error(err.message); process.exitCode = 1; });
}
