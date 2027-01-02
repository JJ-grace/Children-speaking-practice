const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const css = fs.readFileSync(path.join(__dirname, "..", "css", "app.css"), "utf8");
const flow = require("../js/flow.js");

test("the top bar with 回家 and the coins stays on screen while a long page scrolls", () => {
  const rules = [...css.matchAll(/(^|\n)\.top\s*\{([^}]*)\}/g)].map((m) => m[2]).join("\n");
  assert.match(rules, /position:\s*sticky/);
  assert.match(rules, /top:\s*0/);
  assert.match(rules, /background:/);
  const overlay = css.match(/\.overlay\s*\{([^}]*)\}/)[1];
  const z = (block) => Number((block.match(/z-index:\s*(\d+)/) || [])[1] || 0);
  assert.ok(z(rules) > 0 && z(rules) < z(overlay), "bar sits above the page but under the parent gate");
});

test("every page that scrolls has 回家 in that bar", () => {
  for (const route of ["shop", "nest", "stories", "games", "collection", "parent", "session", "listen-story"]) {
    assert.equal(flow.barFor(route).left, "home", route);
  }
});

// TY (2026-12-21): 檢查所有需要講話錄音的地方是否都是顯示黃色麥克風 一樣的設計.
// Every place that opens the microphone goes through askThenListen, openMic, micCue and micSlot
// (js/app.js), so all of them show the ear, the yellow microphone and 「我說完了」 the same way.
test("every screen that listens shows the same yellow microphone and 「我說完了」", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  // The one more is 同意 on the first set-up's 麥克風 page (tryMic), for a parent: a phone asks only when the mic opens.
  const trial = src.slice(src.indexOf("function tryMic"), src.indexOf("function endSetup"));
  assert.equal((trial.match(/speech\.listen\(/g) || []).length, 1);
  assert.equal((src.replace(trial, "").match(/speech\.listen\(/g) || []).length, 1, "only openMic opens the microphone for the child");
  assert.equal((src.match(/class="listen-cue"/g) || []).length, 1, "only micCue draws it");
  const units = [...src.slice(src.indexOf("const MIC_ACTS"), src.indexOf("const MIC_STOPS")).matchAll(/^ {4}(\w+): \["([\w-]+)", "([\w-]+)"\]/gm)];
  assert.deepEqual(units.map((row) => row[1]), ["session", "ls", "zy", "en", "tw", "jump", "silly"]);
  // 胡說機 draws its page in js/silly-play.js (tests/silly.test.js).
  units.filter((row) => row[1] !== "silly").forEach(([, unit, start]) => {
    assert.equal(src.split(`micSlot("${unit}"`).length - 1, 2, `${unit}: the same button before and while it records`);
    assert.ok(!src.includes(`data-act="${start}"`), `${unit}: 「我來說」 only comes from micSlot`);
  });
  assert.equal((src.match(/= openMic\(|[^\w]openMic\(/g) || []).length - 1, units.length - 1, "a new place that listens needs the same design");
});

test("on short screens (iPhone SE) the home buttons get shorter so the page fits; taller phones keep their sizes", () => {
  const block = (css.match(/@media \(max-height: 620px\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert.match(block, /\.home-cta \{ min-height: 70px; \}/);
  assert.match(block, /\.home-math \{ min-height: 70px; \}/);
  assert.match(block, /\.home-learn > button \{ min-height: 70px;/);
  assert.match(block, /\.home-tiles \.tile \{ min-height: 72px; \}/);
  assert.match(css, /@media \(max-height: 620px\) \{\n  \.home-screen \.pet-stage \{ min-height: calc\(142px - var\(--name-high\)\); \}\n  \.home-row \{ height: 56px; \}/);
  // header 72 + bottom padding 18 + two rows of three buttons 70 (with the 8px between
  // the rows and 6px under them) + bottom row 72 + three 8px gaps, plus the smallest
  // picture and the row under it, stays within an iPhone SE's Safari height (about 548px).
  // The line with the name takes its 42px from the picture.
  assert.ok(72 + 42 + 18 + (70 + 8 + 70 + 6) + 72 + 3 * 8 + (142 - 42) + 56 <= 548);
});

test("a question fits on one iPhone screen: 再聽一次 sits beside 下一題 and pictures shrink with the screen height (TY: 按鈕無法在一個頁面完整顯示，要上下拉)", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const zy = src.slice(src.indexOf("function zyActions"), src.indexOf("function renderStory()"));
  assert.match(zy, /btn-row zy-row/, "注音: 再聽一次 and 下一題 in one row");
  assert.match(src, /<div class="zy-hero">/, "注音: the symbol and its picture side by side");
  const story = src.slice(src.indexOf("function renderListenStory"), src.indexOf("function openZhuyinList"));
  assert.ok((story.match(/btn-row zy-row/g) || []).length >= 3, "stories: the small buttons share a row");
  ["\\.zy-big \\{ width: min\\(168px, 26svh\\)", "\\.zy-pic-pick \\{ min-height: min\\(112px, 16svh\\)", "\\.stage \\{ width: min\\(78vw, 260px, 28svh\\)", "\\.ls-scene \\{ width: min\\(100%, calc\\(26svh"].forEach((rule) => {
    assert.match(css, new RegExp(rule), rule);
  });
});

// TY, 2026-12-23: 「第一個按鈕 繼續練習 改成 說話練習」, 「第一個鈕字還是沒有固定」; 2026-12-28 on the box and the
// picture that changed once the day was done: 「可以，拿掉」.
test("the first home button is always 說話練習, with one picture", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const icons = require("../js/icons.js");
  assert.match(src, /say: `<button type="button" class="home-cta\$\{mood\("say"\)\}" data-act="start-day" aria-label="說話練習\$\{told\("say"\)\}">\s*\$\{face\("say"\)\}/);
  assert.match(src, /say: \{ act: "start-day", icon: "say", name: "說話練習" \}/, "集章 and 換一個玩 show the same picture");
  assert.match(icons.svg("say"), /^<svg class="ico ico-say"/);
  ["openTreasure", "day-done", "extra-round", "今天的練習做完了"].forEach((gone) => assert.ok(!src.includes(`${gone}"`) && !src.includes(`${gone}(`), gone));
});

test("the last page of a round of 說話練習 is like the other units', with 聽故事, and its line is recorded", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const page = src.slice(src.indexOf("function renderSayDone()"), src.indexOf("function renderRest()"));
  assert.deepEqual([...page.matchAll(/data-act="([^"]+)">\$\{(?:ico\("[^"]+", |againLabel\()"([^"]+)"\)\}/g)].map((m) => [m[1], m[2]]), [["start-day", "say"], ["stories", "聽故事"], ["home", "回首頁"]]);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8"));
  const clip = manifest.byText[require("../js/pets.js").lines.sayDone];
  assert.ok(clip && fs.existsSync(path.join(__dirname, "..", clip)));
});

// TY (2026-12-28), 猜猜是誰: 「跑掉了」. The pet had no height, so it was gone and its hat and cape stood
// beside the page. A picture that is placed absolutely needs a .pet-body with a size of its own.
test("wherever a pet's picture is placed absolutely, the body with its clothes fills the same box", () => {
  for (const [, selectors, body] of css.matchAll(/(?:^|\n)([^{}\n@]+)\{([^}]*)\}/g)) {
    if (!/position:\s*absolute/.test(body) || !/\.pet-art/.test(selectors)) continue;
    const list = selectors.split(",").map((part) => part.trim());
    if (!list.some((part) => / img$/.test(part))) continue;
    assert.ok(list.some((part) => /\.pet-body$/.test(part)), selectors.trim());
  }
});
