// The lines a further voice is recorded for (docs/voices.md), as [{ text, file }]:
//
//     node scripts/voice_lines.js > /tmp/voice-lines.json
//
// Everything of scripts/inventory.js but what is the same beside every voice:
//   注音      any line with a bopomofo symbol: TY picked how each one sounds, ㄌ is his own recording, and
//             the tones and syllables no character has are made by moving the pitch (generate_audio.py)
//   慢慢說    the characters said one at a time: a character alone has many readings, and which recording
//             stands for which was found by listening to 曉臻 (js/slow.js)
//   英文      en:…, Jenny
//   台語      tw:…, the MOE dictionary's own recordings, which may not be changed
//   真的聲音  sound:…, of 小小探險家 (docs/sounds.md)
//   說故事    a story told by a voice of its own (js/voices.js, TELLERS)
//
// The lines of one of those voices:
//
//     node scripts/voice_lines.js lively > /tmp/voice-lines.json
const crypto = require("crypto");
const { list, slowOnly } = require("./inventory.js");
const data = require("../js/data.js");
const storyTalk = require("../js/story-talk.js");
const { MISSED } = require("../js/chimes.js");
const stamps = require("../js/day-stamps.js").lines;
const { TELLERS } = require("../js/voices.js");

const ZHUYIN = /[\u3105-\u312f\u02ca\u02c7\u02cb\u02d9]/;
const OTHERS = /^(en|tw|sound):/;

function kindOf(row) {
  if (OTHERS.test(row.text)) return row.text.slice(0, row.text.indexOf(":"));
  if (row.src) return "src";
  if (row.voice) return "told";
  if (ZHUYIN.test(row.text) || /\{[~=]/.test(row.spoken || "")) return "zhuyin";
  return slowOnly.has(row.text) ? "slow" : "";
}

const fileOf = (text) => `${crypto.createHash("sha1").update(text).digest("hex").slice(0, 12)}.mp3`;
const lines = list.filter((row) => !kindOf(row)).map(({ text }) => ({ text, file: fileOf(text) }));


// Everything that is heard while such a voice tells her stories: the stories, what is said between their
// pictures, the button that leads to one, a wrong pick and the stamp at the end.
const AROUND = ["說話練習，", MISSED, stamps.stamp, stamps.full];
function toldLines(id) {
  const own = data.listenStories.concat(data.pictureStories).filter((story) => story.voice === id);
  return [...new Set(AROUND.concat(storyTalk.lines(own)))].map((text) => ({ text, file: fileOf(text) }));
}
const linesOf = (id) => (TELLERS.some((voice) => voice.id === id) ? toldLines(id) : lines);

if (require.main === module) process.stdout.write(JSON.stringify(linesOf(process.argv[2]), null, 1));
module.exports = { lines, linesOf, kindOf, fileOf };
