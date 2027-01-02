// Asks Gemini to draw pictures for the app (TY, 2026-12-27: 「我是要你可以指揮他」, 「畫圖」).
//
// It runs in GitHub Actions only (.github/workflows/gemini-art.yml, started by hand), because the key is
// a secret there. It never touches img/: what comes back is put on the branch gemini-drawings, someone
// looks at it, and a picture goes into the app in a pull request of its own.
//
//   DO        check (what happens unless draw is chosen): asks whether the key works and the model is
//             there, draws nothing and costs nothing; it cannot tell whether money has been paid in
//             draw: draws
//   LIST      a file beside this one, without .json: the style, the pictures to copy it from, and one row
//             per picture (name = the file in img/zhuyin, looks = what the old picture is taken for).
//             "icon": true = trials for the app's icon: filled to the edges instead of see-through
//   ONLY      names from the list, with commas; empty = all of it
//   FIX       what to change, for one picture of an earlier run (FROM_RUN), which is sent along; DRAWINGS
//             is where that branch is, runs/<number of the run>/<name>.png (an icon comes back as .jpg)
//
// Every picture costs money: at most MOST in a run, one request each, and no second try once a picture
// may have been made.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const MODEL = "gemini-nano-banana-3";
const URL_ = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}`;
const MOST = 12;
const PRICE = 0.0336; // US$ for one 1K picture, 2026-12-27; the words and pictures sent add about 0.002
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function readList(name) {
  if (!NAME.test(name || "")) throw new Error("LIST: small letters, numbers and - only");
  return JSON.parse(fs.readFileSync(path.join(__dirname, `${name}.json`), "utf8"));
}

// Which rows to draw. fix: a correction, for exactly one picture.
function choose(list, only, fix) {
  const names = String(only || "").split(",").map((one) => one.trim()).filter(Boolean);
  const unknown = names.filter((name) => !list.pictures.some((row) => row.name === name));
  if (unknown.length) throw new Error(`not in the list: ${unknown.join(", ")}`);
  const rows = names.length ? list.pictures.filter((row) => names.includes(row.name)) : list.pictures;
  if (fix && rows.length !== 1) throw new Error("a correction is for one picture: put its name in ONLY");
  if (rows.length > MOST) throw new Error(`${rows.length} pictures, at most ${MOST} in a run`);
  return rows;
}

const TYPES = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg" };
const ENDINGS = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp" };
const picture = (file) => ({ inlineData: { mimeType: TYPES[path.extname(file)], data: fs.readFileSync(file).toString("base64") } });

// refs: files to copy the style from. previous: the picture to correct.
function request(list, row, fix, previous) {
  const parts = list.refs.map((ref) => picture(path.join(ROOT, ref)));
  let text = `${list.style}\n\n${row.prompt}`;
  if (fix) {
    parts.push(picture(previous));
    text += `\n\n最後一張附圖是上次畫的。照著它重畫，畫風不變，只改這裡：${fix}`;
  }
  parts.push({ text });
  return {
    contents: [{ role: "user", parts }],
    generationConfig: {
      responseModalities: ["TEXT", "IMAGE"],
      imageConfig: Object.assign({ aspectRatio: "1:1", imageSize: "1K" }, list.icon ? {} : { background: "TRANSPARENT" }),
    },
  };
}

// The drawing in an answer. A part marked thought is a sketch on the way.
function drawingIn(answer) {
  const first = (answer.candidates || [])[0] || {};
  const part = ((first.content || {}).parts || []).find((one) => one.inlineData && !one.thought);
  if (part) return { type: part.inlineData.mimeType, data: Buffer.from(part.inlineData.data, "base64") };
  const why = (answer.promptFeedback && answer.promptFeedback.blockReason) || first.finishReason || "no reason given";
  return { why: `no picture came back (${why})` };
}

async function draw(body, key, ask, wait) {
  for (let turn = 1; ; turn += 1) {
    const res = await ask(`${URL_}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(180000),
    });
    if (res.ok) return res.json();
    const said = await res.json().catch(() => ({}));
    // Too many at once, or busy: nothing was drawn, so asking again is not paid twice.
    if ((res.status === 429 || res.status === 503) && turn < 3) { await wait(turn * 20000); continue; }
    const words = String((said.error && said.error.message) || "").split(key).join("[key]").slice(0, 300);
    throw new Error(`Gemini answered ${res.status}: ${words}`);
  }
}

// Is the key right, and does it reach the model? Reads the model's name card, which is free.
async function check(key, env, ask, log) {
  const line = { model: MODEL };
  try {
    const res = await ask(URL_, { headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(60000) });
    const said = await res.json().catch(() => ({}));
    line.ok = res.ok && said.name === `models/${MODEL}`;
    if (!line.ok) line.why = `Gemini answered ${res.status}: ${String((said.error && said.error.message) || said.name || "").slice(0, 300)}`;
  } catch (err) {
    line.ok = false;
    line.why = String((err && err.message) || err);
  }
  if (line.why) line.why = line.why.split(key).join("[key]");
  fs.mkdirSync(env.OUT, { recursive: true });
  fs.writeFileSync(path.join(env.OUT, "run.json"), `${JSON.stringify({ check: line }, null, 2)}\n`);
  log(line.ok ? "The key works. Nothing was drawn." : line.why);
  return line.ok;
}

async function run(env, ask = fetch, wait = (ms) => new Promise((done) => setTimeout(done, ms)), log = console.log) {
  const key = String(env.GEMINI_API_KEY || "").trim();
  if (!key) throw new Error("GEMINI_API_KEY is empty: add it in the repository's Settings > Secrets and variables > Actions");
  if (env.DO !== "draw") return check(key, env, ask, log);
  const fix = String(env.FIX || "").trim();
  const list = readList(env.LIST);
  const rows = choose(list, env.ONLY, fix);
  if (fix && !/^\d+$/.test(env.FROM_RUN || "")) throw new Error("FROM_RUN: the number of the run that drew the picture");
  const earlier = fix ? [".png", ".jpg"].map((end) => path.join(env.DRAWINGS, "runs", env.FROM_RUN, `${rows[0].name}${end}`)) : [];
  const before = earlier.find((file) => fs.existsSync(file)) || "";
  if (fix && !before) throw new Error(`run ${env.FROM_RUN} has no ${rows[0].name}.png`);
  fs.mkdirSync(env.OUT, { recursive: true });

  const report = [];
  for (const row of rows) {
    const line = { name: row.name, word: row.word };
    try {
      const answer = await draw(request(list, row, fix, before), key, ask, wait);
      const got = drawingIn(answer);
      line.usage = answer.usageMetadata;
      if (got.why) throw new Error(got.why);
      // Kept whatever it is: it is paid for. Without a see-through background Gemini answers with a JPEG.
      fs.writeFileSync(path.join(env.OUT, `${row.name}${ENDINGS[got.type] || ".bin"}`), got.data);
      if (!list.icon && got.type !== "image/png") throw new Error(`expected a PNG, got ${got.type}`);
      line.ok = true;
      log(`${row.name} ${row.word}: drawn`);
    } catch (err) {
      line.ok = false;
      line.why = String((err && err.message) || err).split(key).join("[key]");
      log(`${row.name} ${row.word}: ${line.why}`);
    }
    report.push(line);
    // A key that is wrong or has no billing fails the same way every time.
    if (/answered 40[0134]/.test(line.why || "")) break;
  }
  const drawn = report.filter((line) => line.ok).length;
  fs.writeFileSync(path.join(env.OUT, "run.json"), `${JSON.stringify({ model: MODEL, list: env.LIST, fix, report }, null, 2)}\n`);
  log(`${drawn} of ${rows.length} drawn, about US$${(drawn * PRICE).toFixed(2)} for the pictures`);
  return drawn === rows.length;
}

module.exports = { MOST, readList, choose, request, drawingIn, run };

if (require.main === module) {
  run(process.env).then((all) => { process.exitCode = all ? 0 : 1; }, (err) => { console.error(err.message); process.exitCode = 1; });
}
