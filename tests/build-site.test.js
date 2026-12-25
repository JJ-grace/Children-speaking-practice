const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

// scripts/build_site.sh makes the folder Cloudflare serves. The real recordings and pictures are
// stood in for by one small file each, so this stays quick.
const root = path.join(__dirname, "..");
const SHA = "0123456789abcdef0123456789abcdef01234567";

function source() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-"));
  fs.copyFileSync(path.join(root, "index.html"), path.join(dir, "index.html"));
  ["js", "css"].forEach((part) => fs.cpSync(path.join(root, part), path.join(dir, part), { recursive: true }));
  fs.mkdirSync(path.join(dir, "img"));
  fs.writeFileSync(path.join(dir, "img/a.webp"), "a");
  fs.mkdirSync(path.join(dir, "audio/clips"), { recursive: true });
  fs.writeFileSync(path.join(dir, "audio/manifest.json"), "{}");
  fs.writeFileSync(path.join(dir, "audio/clips/a.mp3"), "a");
  ["tests", "scripts", "screenshots"].forEach((part) => {
    fs.mkdirSync(path.join(dir, part));
    fs.writeFileSync(path.join(dir, part, "x.txt"), "x");
  });
  return dir;
}

const run = (dir) => spawnSync("bash", [path.join(root, "scripts/build_site.sh")], {
  env: { ...process.env, SITE_SRC: dir, GITHUB_SHA: "", WORKERS_CI_COMMIT_SHA: SHA }, encoding: "utf8",
});

test("the Cloudflare folder has the app and nothing else, stamped like the GitHub Pages one", () => {
  const dir = source();
  const done = run(dir);
  assert.equal(done.status, 0, done.stderr);
  const out = path.join(dir, "dist");
  assert.deepEqual(fs.readdirSync(out).sort(), ["_headers", "audio", "css", "img", "index.html", "js", "version.json"]);

  // pages.yml's own Stamp build step, run on the same page, gives the same page and version.json.
  const yml = fs.readFileSync(path.join(root, ".github/workflows/pages.yml"), "utf8");
  const script = yml.match(/- name: Stamp build\n\s+run: \|\n((?: {10}.*\n)+)/)[1].split("\n").map((line) => line.slice(10)).join("\n");
  execFileSync("bash", ["-ec", script], { cwd: dir, env: { ...process.env, GITHUB_SHA: SHA } });
  ["index.html", "version.json"].forEach((name) => {
    assert.equal(fs.readFileSync(path.join(out, name), "utf8"), fs.readFileSync(path.join(dir, name), "utf8"), name);
  });

  // Every file the page loads is in the folder, at an address that also works at the top of a domain.
  const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
  [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)/g)].forEach(([, file]) => assert.ok(fs.existsSync(path.join(out, file)), file));
  assert.doesNotMatch(html, /(?:src|href)="\//);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("too large a file, or a folder that is not its own, stops the build", () => {
  const dir = source();
  fs.writeFileSync(path.join(dir, "img/big.webp"), Buffer.alloc(26214401));
  const big = run(dir);
  assert.notEqual(big.status, 0);
  assert.match(big.stderr, /25 MiB/);
  const over = spawnSync("bash", [path.join(root, "scripts/build_site.sh"), dir], { env: { ...process.env, SITE_SRC: dir, WORKERS_CI_COMMIT_SHA: SHA }, encoding: "utf8" });
  assert.notEqual(over.status, 0);
  assert.ok(fs.existsSync(path.join(dir, "index.html")), "the source is still there");
  fs.rmSync(dir, { recursive: true, force: true });
});

test("wrangler.jsonc serves that folder and names no address yet", () => {
  const text = fs.readFileSync(path.join(root, "wrangler.jsonc"), "utf8").replace(/^\s*\/\/.*$/gm, "");
  const config = JSON.parse(text);
  assert.equal(config.assets.directory, "./dist");
  assert.equal(config.build.command, "bash scripts/build_site.sh");
  assert.equal(config.preview_urls, false);
  assert.equal(config.main, undefined, "no Worker code: every request is a free static one");
});
