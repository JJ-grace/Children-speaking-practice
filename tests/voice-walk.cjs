// 家長角落 → 設定 → 中文的聲音 (js/voices.js), on the simulated phone with a stand-in voice that is in no build.
// Needs jsdom, see tests/phone.cjs. Run: node tests/voice-walk.cjs
const fs = require("fs");
const os = require("os");
const path = require("path");
const { phone, ready, check, until, sleep } = require("./phone.cjs");
const { SAMPLE } = require("../js/voices.js");
const { lines, fileOf } = require("../scripts/voice_lines.js");
const { pack } = require("../scripts/pack_voice.js");

const ROW = { id: "b", name: "試試", note: "替身" };
function standIn(without = () => false) {
  const from = fs.mkdtempSync(path.join(os.tmpdir(), "voice-"));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "voice-"));
  lines.forEach(({ text }) => { if (!without(text)) fs.writeFileSync(path.join(from, fileOf(text)), `B:${text}`); });
  pack(dir, from);
  return Object.fromEntries(fs.readdirSync(dir).map((name) => [`audio/voices/b/${name}`, fs.readFileSync(path.join(dir, name))]));
}
const openSettings = async (p) => {
  p.gate(true, ".gear");
  await until(() => p.screen() === "parent");
  p.click('[data-act="parent-tab"][data-id="settings"]');
};
const progress = (p) => JSON.stringify(Object.entries(p.keep()).filter(([key]) => /^bobo\.(profiles|rewards|daily|history)\./.test(key)).sort());

(async () => {
  // With one voice nothing is different.
  const plain = await ready(phone());
  await openSettings(plain);
  check(!plain.q('[data-fold="voice"]') && !plain.doc.body.textContent.includes("中文的聲音"), "with 曉臻 alone 設定 shows no voice to pick");
  check(!plain.asked.some((url) => url.includes("voices")), "and nothing of another voice is asked for");
  const had = plain.all(".fold").length;

  const files = standIn();
  const p = await ready(phone({ voices: [ROW], files }));
  await openSettings(p);
  check(p.all(".fold").length === had + 1 && /中文的聲音曉臻/.test(p.q('[data-fold="voice"]').textContent), "with two voices there is one row more, and it says 曉臻");
  p.click('[data-act="fold"][data-id="voice"]');
  check(p.all(".voice-row").length === 2 && p.q('.voice-pick[aria-checked="true"]').dataset.id === "hsiaochen", "both are listed, 曉臻 is picked");
  p.shot("voice-open");
  check(!p.asked.some((url) => url.includes("voices")), "nothing of the other voice is loaded yet");

  p.spoken.length = 0;
  p.click('[data-act="voice-hear"][data-id="b"]');
  await until(() => p.spoken.length);
  p.click('[data-act="voice-hear"][data-id="hsiaochen"]');
  await until(() => p.spoken.length > 1);
  check(p.spoken.join("|") === `B:${SAMPLE}|${SAMPLE}`, `聽聽看 says the same line in each voice: ${p.spoken.join(" | ")}`);
  check(p.q('.voice-pick[aria-checked="true"]').dataset.id === "hsiaochen", "聽聽看 does not pick");

  const before = progress(p);
  p.click('[data-act="voice-pick"][data-id="b"]');
  check(p.q('.voice-pick[aria-checked="true"]').dataset.id === "b" && /試試/.test(p.q('[data-fold="voice"] .fold-head').textContent), "the pick shows at once");
  await until(() => p.w.BOBO.speech.pickedVoice().state === "ready");
  await sleep(10);
  check(p.asked.filter((url) => url.includes("voices/b/list.json")).length === 1, "its list is loaded once");
  check(progress(p) === before, "no child's progress changed");
  check(!p.w.BOBO.sync || !/bobo\.voice/.test(JSON.stringify(p.keep()["bobo.sync.v1"] || "")), "it is not in the family's shared data");

  p.spoken.length = 0;
  p.click('[data-act="home"]');
  await until(() => p.screen() === "home");
  const math = p.q('[data-act="math"]');
  p.tap(math);
  await until(() => p.spoken.length > 1);
  check(p.spoken.length > 1 && p.spoken.every((text) => text.startsWith("B:")), `a unit speaks in it: ${p.spoken.slice(0, 3).join(" | ")}`);

  // The page is opened again: still there. Without the row (taken out later): 曉臻.
  const again = await ready(phone({ saved: p.keep(), voices: [ROW], files, at: p.now }));
  await until(() => again.w.BOBO.speech.pickedVoice().state === "ready");
  check(again.w.BOBO.speech.pickedVoice().id === "b", "opened again, the phone keeps the voice");
  const out = await ready(phone({ saved: p.keep(), at: p.now }));
  check(out.w.BOBO.speech.pickedVoice().id === "", "a voice that was taken out later leaves 曉臻");

  // The list cannot be loaded: 設定 says so, and the next try works.
  const off = await ready(phone({ voices: [ROW] }));
  await openSettings(off);
  off.click('[data-act="fold"][data-id="voice"]');
  off.click('[data-act="voice-pick"][data-id="b"]');
  await until(() => /還沒載入/.test(off.doc.body.textContent));
  check(/還沒載入，先用曉臻/.test(off.doc.body.textContent), "without network 設定 says that 曉臻 speaks for now");
  Object.assign(off.files, files);
  off.click('[data-act="voice-pick"][data-id="b"]');
  await until(() => off.w.BOBO.speech.pickedVoice().state === "ready" && !/還沒載入/.test(off.doc.body.textContent));
  check(off.w.BOBO.speech.pickedVoice().state === "ready", "pressed again with network it is there");
  process.exit(process.exitCode || 0);
})();
