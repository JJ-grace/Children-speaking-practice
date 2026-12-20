const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const update = require("../js/update-check.js");
const root = path.join(__dirname, "..");

test("an open page moves to a newer build once, and never while opened from the repository", () => {
  assert.equal(update.decide("dev", "0123456789ab", null), "stay");
  assert.equal(update.decide("0123456789ab", "0123456789ab", null), "stay");
  assert.equal(update.decide("0123456789ab", "fedcba987654", null), "reload");
  assert.equal(update.decide("0123456789ab", "fedcba987654", "fedcba987654"), "stay", "already tried this build in this tab");
  assert.equal(update.decide("0123456789ab", "", null), "stay");
  assert.equal(update.decide("0123456789ab", "<script>", null), "stay");
  assert.equal(update.decide("0123456789ab", undefined, null), "stay");
});

test("the new address only changes v", () => {
  const base = "https://jj-grace.github.io/Children-speaking-practice/";
  assert.equal(update.freshUrl(base, "fedcba987654"), `${base}?v=fedcba987654`);
  assert.equal(update.freshUrl(`${base}?v=0123456789ab#x`, "fedcba987654"), `${base}?v=fedcba987654`);
});

test("index.html carries the build marker and loads the update check after the app", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /<meta name="app-build" content="dev">/);
  assert.ok(html.indexOf('src="js/update-check.js"') > html.indexOf('src="js/app.js"'));
  const doc = { querySelector: () => ({ getAttribute: () => "0123456789ab" }) };
  assert.equal(update.currentBuild(doc), "0123456789ab");
  assert.equal(update.currentBuild({ querySelector: () => null }), "dev");
});

test("the Pages deploy stamps every js/css address, the build marker and version.json", () => {
  const yml = fs.readFileSync(path.join(root, ".github/workflows/pages.yml"), "utf8");
  const block = yml.match(/- name: Stamp build\n\s+run: \|\n((?: {10}.*\n)+)/);
  assert.ok(block, "Stamp build step present");
  assert.ok(yml.indexOf("- name: Stamp build") < yml.indexOf("- name: Upload site"), "stamped before upload");
  const script = block[1].split("\n").map((line) => line.slice(10)).join("\n");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stamp-"));
  fs.copyFileSync(path.join(root, "index.html"), path.join(dir, "index.html"));
  fs.writeFileSync(path.join(dir, "run.sh"), script);
  execFileSync("bash", ["-e", "run.sh"], { cwd: dir, env: { ...process.env, GITHUB_SHA: "0123456789abcdef0123456789abcdef01234567" } });
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const addresses = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(addresses.length > 20);
  addresses.forEach((src) => assert.match(src, /\?v=0123456789ab$/, src));
  assert.match(html, /<meta name="app-build" content="0123456789ab">/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, "version.json"), "utf8")), { build: "0123456789ab" });
  fs.rmSync(dir, { recursive: true, force: true });
});
