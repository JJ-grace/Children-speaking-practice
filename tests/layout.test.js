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
  assert.deepEqual(units.map((row) => row[1]), ["session", "ls", "zy", "en", "tw", "jump"]);
  units.forEach(([, unit, start]) => {
    assert.equal(src.split(`micSlot("${unit}"`).length - 1, 2, `${unit}: the same button before and while it records`);
    assert.ok(!src.includes(`data-act="${start}"`), `${unit}: 「我來說」 only comes from micSlot`);
  });
  assert.equal((src.match(/= openMic\(|[^\w]openMic\(/g) || []).length - 1, units.length, "a new place that listens needs the same design");
});

test("on short screens (iPhone SE) the home buttons get shorter so the page fits; taller phones keep their sizes", () => {
  const block = (css.match(/@media \(max-height: 620px\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert.match(block, /\.home-cta \{ min-height: 70px; \}/);
  assert.match(block, /\.home-math \{ min-height: 70px; \}/);
  assert.match(block, /\.home-learn > button \{ min-height: 70px;/);
  assert.match(block, /\.home-tiles \.tile \{ min-height: 72px; \}/);
  assert.match(css, /@media \(max-height: 620px\) \{\n  \.home-screen \.pet-stage \{ min-height: 152px; \}\n  \.home-row \{ height: 46px; \}/);
  // header 72 + bottom padding 18 + two rows of three buttons 70 (with the 8px between
  // the rows and 6px under them) + bottom row 72 + three 8px gaps, plus the smallest
  // picture and the row under it, stays within an iPhone SE's Safari height (about 548px).
  assert.ok(72 + 18 + (70 + 8 + 70 + 6) + 72 + 3 * 8 + 152 + 46 <= 548);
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

// TY, 2026-12-23: 「第一個按鈕 繼續練習 改成 說話練習」.
test("the first home button is always called 說話練習: before, during and after the day's practice", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  assert.ok(!src.includes("\"繼續練習\""));
  assert.match(src, /act: "start-day", icon: "⭐", label: "說話練習"/);
  // TY: 「第一個鈕字還是沒有固定」: also once the day is done (寶盒, another round).
  const home = src.slice(src.indexOf("function homeAction()"), src.indexOf("function homeAction()") + 1200);
  const labels = [...home.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(labels, ["說話練習", "說話練習", "說話練習"]);
});

// TY, 2026-12-23: 「那頁也改」: the page after the day's practice says 說話練習 too, in its
// button and in what the pet says, and the new line is recorded.
test("the day-done page's button and line say 說話練習, recorded in HsiaoChen", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const page = src.slice(src.indexOf("function renderDayDone()"), src.indexOf("function renderDayDone()") + 1600);
  assert.match(page, /data-act="extra-round">\$\{ico\("🔁", "說話練習"\)\}/);
  assert.ok(!page.includes("再練一輪"));
  const line = "今天的練習做完了，想再玩就按說話練習！";
  assert.equal(require("../js/pets.js").lines.dayDone, line);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8"));
  assert.ok(manifest.byText[line] && fs.existsSync(path.join(__dirname, "..", manifest.byText[line])));
  assert.ok(!manifest.byText["今天的練習做完了。想再玩，就按再練一輪。"]);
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
