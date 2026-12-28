// Puts the recordings of a further voice (docs/voices.md) into audio/voices/<id>/:
//
//     node scripts/pack_voice.js <id> <folder with the mp3 files of scripts/voice_lines.js>
//     node scripts/pack_voice.js <id>            only checks what is there
//
// PER lines that follow each other in the inventory (the parts of one word or question) share a file: the mp3
// files one after the other, unchanged. list.json gives [file, start, length] for each line. The page loads
// the file and plays the part (js/speech.js). So a voice needs about 1,200 files instead of 12,000.
//
// A line 曉臻 has no recording of gets this one in audio/manifest.json too, so that it is said whatever voice is
// picked (js/speech.js).
//
// Run again with a few more or a few newer recordings, it leaves every other line as it is. A file is named
// after what is in it, so a phone never plays an old one.
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { LIST, SAMPLE } = require("../js/voices.js");
const { list } = require("./inventory.js");
const { lines, fileOf } = require("./voice_lines.js");

const PER = 10;
const VOICES = path.join(__dirname, "..", "audio", "voices");
const MANIFEST = path.join(__dirname, "..", "audio", "manifest.json");
const OTHER = "audio/voices/";

function readList(dir) {
  const file = path.join(dir, "list.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { files: [], byText: {} };
}

// wanted: the lines a voice may have. from: the folder of new recordings.
function pack(dir, from, wanted = lines) {
  fs.mkdirSync(dir, { recursive: true });
  const old = readList(dir);
  const oldFiles = old.files.map((name) => fs.readFileSync(path.join(dir, name)));
  const groups = old.files.map(() => []);
  const fresh = [];
  const count = { added: 0, replaced: 0, kept: 0, missing: 0 };
  wanted.forEach(({ text }) => {
    const file = path.join(from, fileOf(text));
    const at = old.byText[text];
    const bytes = fs.existsSync(file) ? fs.readFileSync(file) : at ? oldFiles[at[0]].subarray(at[1], at[1] + at[2]) : null;
    if (!bytes || !bytes.length) { count.missing += 1; return; }
    count[!fs.existsSync(file) ? "kept" : at ? "replaced" : "added"] += 1;
    if (at) groups[at[0]].push({ text, bytes, start: at[1] });
    else fresh.push({ text, bytes });
  });
  // In the order they had, so a file with nothing new keeps its name.
  groups.forEach((group) => group.sort((a, b) => a.start - b.start));
  for (let i = 0; i < fresh.length; i += PER) groups.push(fresh.slice(i, i + PER));

  const out = { files: [], byText: {} };
  groups.filter((group) => group.length).forEach((group) => {
    const all = Buffer.concat(group.map((one) => one.bytes));
    const name = `${crypto.createHash("sha1").update(all).digest("hex").slice(0, 12)}.mp3`;
    let start = 0;
    group.forEach(({ text, bytes }) => { out.byText[text] = [out.files.length, start, bytes.length]; start += bytes.length; });
    out.files.push(name);
    fs.writeFileSync(path.join(dir, name), all);
  });
  old.files.filter((name) => !out.files.includes(name)).forEach((name) => fs.unlinkSync(path.join(dir, name)));
  fs.writeFileSync(path.join(dir, "list.json"), `${JSON.stringify({ files: out.files }).slice(0, -1)},"byText":{\n${Object.entries(out.byText).map(([text, at]) => `${JSON.stringify(text)}:${JSON.stringify(at)}`).join(",\n")}\n}}\n`);
  const said = out.byText[SAMPLE];
  if (said) fs.writeFileSync(path.join(dir, "sample.mp3"), fs.readFileSync(path.join(dir, out.files[said[0]])).subarray(said[1], said[1] + said[2]));
  return count;
}

// The manifest's recordings with what 曉臻 lacks taken from the first voice that has it. What is there keeps its
// place, so that two branches do not touch the same lines. voices: [{ id, list }], list as readList gives it.
function fillIn(byText, voices, texts = list.map((row) => row.text)) {
  const out = {};
  Object.keys(byText).concat(texts).forEach((text) => {
    if (out[text]) return;
    const has = byText[text];
    if (has && !has.startsWith(OTHER)) { out[text] = has; return; }
    const voice = voices.find((one) => one.list.byText[text]);
    if (!voice) return;
    const [file, start, length] = voice.list.byText[text];
    out[text] = `${OTHER}${voice.id}/${voice.list.files[file]}#${start}+${length}`;
  });
  return out;
}

const packed = () => LIST.slice(1).map(({ id }) => ({ id, list: readList(path.join(VOICES, id)) }));

// What is wrong with a voice's folder; [] when nothing is. A line that is not recorded is not wrong.
function problems(dir, wanted = lines) {
  const found = [];
  if (!fs.existsSync(path.join(dir, "list.json"))) return ["no list.json"];
  const { files, byText } = readList(dir);
  const may = new Set(wanted.map((line) => line.text));
  const size = files.map((name) => (fs.existsSync(path.join(dir, name)) ? fs.statSync(path.join(dir, name)).size : -1));
  size.forEach((bytes, i) => { if (bytes < 0) found.push(`${files[i]} is missing`); });
  Object.entries(byText).forEach(([text, [file, start, length]]) => {
    if (!may.has(text)) found.push(`「${text}」 is not a line for another voice`);
    if (size[file] !== -1 && !(length > 0 && start + length <= size[file])) found.push(`「${text}」 is not inside its file`);
  });
  const known = new Set([...files, "list.json", "sample.mp3"]);
  fs.readdirSync(dir).filter((name) => !known.has(name)).forEach((name) => found.push(`${name} is not used`));
  if (!fs.existsSync(path.join(dir, "sample.mp3"))) found.push(`no sample.mp3: 「${SAMPLE}」 is not recorded`);
  return found;
}

if (require.main === module) {
  const [id, from] = process.argv.slice(2);
  if (!/^[a-z][a-z0-9-]*$/.test(id || "")) {
    console.error("node scripts/pack_voice.js <id> [folder]");
    process.exit(1);
  }
  const dir = path.join(VOICES, id);
  if (from) {
    console.log(pack(dir, from));
    const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    manifest.byText = fillIn(manifest.byText, packed());
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
    if (!LIST.some((voice) => voice.id === id)) console.log(`${id} has no row in js/voices.js yet: add it and run this again, for the lines 曉臻 does not have`);
  }
  const found = problems(dir);
  console.log(found.length ? found.slice(0, 20).join("\n") : `${Object.keys(readList(dir).byText).length} of ${lines.length} lines, nothing wrong`);
  process.exitCode = found.length ? 1 : 0;
}

module.exports = { pack, problems, readList, fillIn, packed, VOICES, PER };
