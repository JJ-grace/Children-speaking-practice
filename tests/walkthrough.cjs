const fs = require("fs");
const path = require("path");
const puppeteer = require("/tmp/pw/node_modules/puppeteer-core");

const OUT = path.join(__dirname, "..", "screenshots");
const BASE = process.env.BOBO_URL || "http://127.0.0.1:8765";

function installFakes() {
  if (sessionStorage.getItem("bobo-keep") !== "1") localStorage.clear();
  class Fake {
    start() {
      const target = document.querySelector("[data-listen-target]");
      const heard = window.__BOBO_HEARD || (target ? target.getAttribute("data-listen-target") : "");
      setTimeout(() => {
        if (typeof this.onresult === "function") {
          const row = {
            isFinal: true,
            0: { transcript: heard, confidence: 0.92 },
            length: 1,
          };
          this.onresult({
            resultIndex: 0,
            results: { 0: row, length: 1 },
          });
        }
        if (typeof this.onend === "function") this.onend();
      }, 30);
    }
    stop() {
      if (typeof this.onend === "function") this.onend();
    }
    abort() {}
  }
  window.SpeechRecognition = Fake;
  window.webkitSpeechRecognition = Fake;
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file });
  return file;
}

async function click(page, selector) {
  await page.waitForSelector(selector, { visible: true });
  await page.click(selector);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "/usr/bin/google-chrome",
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--lang=zh-TW", "--font-render-hinting=none"],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(installFakes);
  try {
    await page.goto(BASE, { waitUntil: "networkidle0" });
    await page.waitForFunction(() => {
      const status = document.getElementById("app").dataset.voice;
      return status && status !== "pending";
    }, { timeout: 3000 });
    await page.waitForSelector("[data-screen=who]");
    await click(page, "[data-act=add-profile]");
    await page.waitForSelector("[data-child-name]");
    await page.type("[data-child-name]", "安安");
    await click(page, "[data-act=save-profile]");
    await page.waitForSelector("[data-act=save-pet]");
    await click(page, "[data-act=choose-pet][data-id=bobo]");
    await click(page, "[data-act=save-pet]");
    await click(page, "[data-act=hello]");
    await page.waitForSelector("[data-screen=home]");
    const homeText = await page.$eval("[data-screen=home]", (el) => el.innerText);
    if (!homeText.includes("發音／構音") || !homeText.includes("語言理解與表達")) {
      throw new Error(`home missing areas: ${homeText}`);
    }
    if (!homeText.includes("語言治療師")) throw new Error("missing disclaimer");
    if (!homeText.includes("5–10")) throw new Error("missing session length");
    const voiceStatus = await page.$eval("#app", (el) => el.dataset.voice);
    const pageText = await page.$eval("#app", (el) => el.innerText);
    if (voiceStatus !== "ready" && !pageText.includes("台灣中文")) {
      throw new Error(`expected Taiwan voice note, status ${voiceStatus}`);
    }
    if (voiceStatus === "ready" && pageText.includes("還沒有台灣中文")) {
      throw new Error("showed the missing-voice note even though a zh-TW voice exists");
    }
    await shot(page, "home.png");

    const primary = await page.$("[data-act=start-day]");
    const box = await primary.boundingBox();
    if (!box || box.height < 56 || box.width < 280) {
      throw new Error(`start button too small: ${JSON.stringify(box)}`);
    }

    await click(page, "[data-act=start-day]");
    await click(page, "[data-act=begin]");
    await page.waitForSelector("[data-kind=articulation] [data-act=listen]");
    await shot(page, "articulation.png");
    await click(page, "[data-act=listen]");
    await page.waitForSelector("[data-level=got-it]");
    const praise = await page.$eval(".feedback-say", (el) => el.textContent);
    if (/錯誤|失敗|障礙|診斷|異常/.test(praise)) throw new Error(praise);
    await shot(page, "articulation-feedback.png");
    await click(page, "[data-act=next]");

    await page.waitForSelector("[data-kind=articulation] [data-act=listen]");
    await page.evaluate(() => { window.__BOBO_HEARD = "書書書"; });
    await click(page, "[data-act=listen]");
    await page.waitForSelector("[data-level]");
    const level = await page.$eval("[data-level]", (el) => el.getAttribute("data-level"));
    const closeText = await page.$eval(".feedback-say", (el) => el.textContent);
    if (level === "got-it") throw new Error(`expected a non-match, got ${closeText}`);
    if (/錯誤|失敗|障礙/.test(closeText)) throw new Error(closeText);
    await shot(page, "articulation-close.png");
    await page.evaluate(() => { delete window.__BOBO_HEARD; });
    await click(page, "[data-act=next]");
    await click(page, "[data-act=continue-reward]");

    await click(page, "[data-act=begin]");
    await page.waitForSelector("[data-kind=comprehension] [data-ok='1']");
    await shot(page, "comprehension.png");
    await click(page, "[data-ok='0']");
    await click(page, "[data-ok='1']");
    await page.waitForSelector("[data-level=got-it]");
    await click(page, "[data-act=next]");
    await page.waitForSelector("[data-kind=comprehension] [data-ok='1']");
    await click(page, "[data-ok='1']");
    await click(page, "[data-act=next]");
    await click(page, "[data-act=continue-reward]");

    await click(page, "[data-act=begin]");
    await page.waitForSelector("[data-kind=expression] [data-act=listen]");
    await shot(page, "expression.png");
    await click(page, "[data-act=listen]");
    await page.waitForSelector("[data-level=got-it]");
    const heard = await page.$eval(".heard", (el) => el.textContent);
    if (!heard.includes("聽到")) throw new Error(heard);
    await shot(page, "expression-feedback.png");
    await click(page, "[data-act=next]");
    await page.waitForSelector("[data-kind=expression] [data-act=listen]");
    await click(page, "[data-act=listen]");
    await page.waitForSelector("[data-level]");
    await click(page, "[data-act=next]");
    await click(page, "[data-act=continue-reward]");

    await click(page, "[data-act=begin]");
    await click(page, "[data-act=listen]");
    await page.waitForSelector("[data-level]");
    await click(page, "[data-act=next]");
    await page.waitForSelector("[data-act=listen]");
    await click(page, "[data-act=listen]");
    await page.waitForSelector("[data-level]");
    await click(page, "[data-act=next]");
    await click(page, "[data-act=continue-reward]");

    await page.waitForSelector("[data-screen=day-done]");
    const doneText = await page.$eval("[data-screen=day-done]", (el) => el.innerText);
    if (!doneText.includes("今天的練習做完了")) throw new Error(doneText);
    if (await page.$("[data-act=start-day]")) throw new Error("day-done still offers another round");
    await shot(page, "day-done.png");

    await click(page, "[data-act=stickers]");
    await page.waitForSelector("[data-screen=stickers]");
    await shot(page, "stickers.png");
    await click(page, "[data-act=home]");
    await page.waitForSelector("[data-screen=home]");
    const after = await page.$eval("[data-screen=home]", (el) => el.innerText);
    if (!after.includes("今天玩完了")) throw new Error(after);
    await shot(page, "home-done.png");

    await click(page, "[data-act=parent]");
    await page.waitForSelector("[data-screen=parent]");
    const parentText = await page.$eval("[data-screen=parent]", (el) => el.innerText);
    if (!parentText.includes("聽到") && !parentText.includes("：")) {
      throw new Error(`history missing feedback: ${parentText.slice(0, 400)}`);
    }
    if (!parentText.includes("不會保存錄音")) throw new Error("missing privacy note");
    if (!parentText.includes("靜音") && !parentText.includes("美佳")) {
      throw new Error("missing sound instructions");
    }
    await shot(page, "parent.png");
    await page.evaluate(() => document.querySelector(".history-card")?.scrollIntoView({ block: "start" }));
    await shot(page, "parent-history.png");

    const beforeReload = await page.evaluate(() => {
      sessionStorage.setItem("bobo-keep", "1");
      return localStorage.getItem("bobo.history.v1");
    });
    await page.reload({ waitUntil: "networkidle0" });
    await page.waitForSelector("[data-screen=home]");
    const reloaded = await page.$eval("[data-screen=home]", (el) => el.innerText);
    if (!reloaded.includes("今天玩完了")) throw new Error("progress did not persist");
    const afterReload = await page.evaluate(() => localStorage.getItem("bobo.history.v1"));
    if (beforeReload !== afterReload) throw new Error("history changed across reload");
    const rows = JSON.parse(afterReload);
    if (!Array.isArray(rows) || rows.length < 6) throw new Error(`expected history rows, got ${rows.length}`);
    const areas = new Set(rows.map((row) => row.area));
    ["articulation", "comprehension", "expression"].forEach((area) => {
      if (!areas.has(area)) throw new Error(`history missing ${area}`);
    });

    if (errors.length) throw new Error(errors.join("\n"));
    console.log("walkthrough ok", { rows: rows.length, shots: fs.readdirSync(OUT) });
  } catch (err) {
    await shot(page, "failure.png").catch(() => {});
    console.error(errors);
    throw err;
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
