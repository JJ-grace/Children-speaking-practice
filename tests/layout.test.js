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
  for (const route of ["shop", "nest", "stories", "games", "collection", "stickers", "parent", "session", "listen-story"]) {
    assert.equal(flow.barFor(route).left, "home", route);
  }
});

// TY (2026-12-21): 檢查所有需要講話錄音的地方是否都是顯示黃色麥克風 一樣的設計.
// Every place that opens the microphone shows, while it listens, the yellow microphone with
// rings (.listen-cue), a live caption, and the gold 「我說完了」 button that stops it.
test("every screen that listens shows the same yellow microphone and 「我說完了」", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const stops = ["stop-listen", "ls-stop", "zy-stop", "en-stop", "tw-stop", "check-stop", "jump-stop"];
  stops.forEach((act) => {
    const at = src.indexOf(`data-act="${act}"`);
    assert.ok(at > 0, act);
    const before = src.slice(Math.max(0, at - 900), at);
    assert.match(before, /class="listen-cue"/, `${act}: yellow microphone`);
    assert.match(before, /data-caption role="status"/, `${act}: caption`);
    const button = src.slice(src.lastIndexOf("<button", at), src.indexOf("</button>", at));
    assert.match(button, /btn-gold mic-live/, `${act}: gold button`);
    assert.match(button, /我說完了/, `${act}: 我說完了`);
  });
  // Each place that calls speech.listen has one of those stop buttons.
  const listens = (src.match(/speech\.listen\(/g) || []).length;
  assert.equal(listens, stops.length, "a new place that listens needs the same design");
});

test("on short screens (iPhone SE) the home buttons get shorter so the page fits; taller phones keep their sizes", () => {
  const block = (css.match(/@media \(max-height: 620px\) \{([\s\S]*?)\n\}/) || [])[1] || "";
  assert.match(block, /\.home-cta \{ min-height: 70px; \}/);
  assert.match(block, /\.home-math \{ min-height: 70px; \}/);
  assert.match(block, /\.home-learn > \.home-zy, \.home-learn > \.home-en, \.home-learn > \.home-tw \{ min-height: 72px;/);
  assert.match(block, /\.home-tiles \.tile \{ min-height: 72px; \}/);
  assert.match(block, /\.home-screen \.pet-stage \{ min-height: 200px; \}/);
  // header 72 + bottom padding 18 + 說話練習 and 學數學 70 + 認識注音, 學英文, 學台語 72 (with the 8px
  // between the rows and 6px under them) + bottom row 72 + two 8px gaps, plus the smallest
  // picture, stays within an iPhone SE's Safari height (about 548px).
  assert.ok(72 + 18 + (70 + 8 + 72 + 6) + 72 + 2 * 8 + 200 <= 548);
});

test("a question fits on one iPhone screen: 再聽一次 sits beside 下一題 and pictures shrink with the screen height (TY: 按鈕無法在一個頁面完整顯示，要上下拉)", () => {
  const fs = require("fs");
  const path = require("path");
  const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
  const zy = src.slice(src.indexOf("function zyActions"), src.indexOf("function storyLockText"));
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
  const line = "今天的練習做完了。想再玩，就按說話練習。";
  assert.equal(require("../js/pets.js").lines.dayDone, line);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "audio", "manifest.json"), "utf8"));
  assert.ok(manifest.byText[line] && fs.existsSync(path.join(__dirname, "..", manifest.byText[line])));
  assert.ok(!manifest.byText["今天的練習做完了。想再玩，就按再練一輪。"]);
});
