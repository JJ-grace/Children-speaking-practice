// 搬家 (js/move.js): a phone on the old address takes its progress to the new one with the 家庭碼.
// The switch is on here only. Needs jsdom, like tests/two-devices.cjs. Run: node tests/move-walk.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const repo = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const OLD = "https://jj-grace.github.io/Children-speaking-practice/";
const NEW = "https://example.test/";

const rows = {};
const usage = [];
const asked = [];
let online = true;
async function serverFetch(url, opts) {
  asked.push(String(url));
  if (!String(url).includes("/rpc/")) return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
  if (!online) throw new TypeError("Failed to fetch");
  const name = url.split("/rpc/")[1];
  const body = JSON.parse(opts.body);
  if (name === "usage_report") { usage.push(body); return { ok: true, status: 204, json: async () => null }; }
  let out;
  if (name === "family_pull") {
    out = Object.values(rows).filter((r) => r.family === body.p_family && r.version !== (body.p_known || {})[r.doc_key]).map((r) => ({ doc_key: r.doc_key, version: r.version, blob: r.blob }));
  } else {
    const id = `${body.p_family}|${body.p_doc_key}`;
    const cur = rows[id];
    if (!body.p_version && !cur) { rows[id] = { family: body.p_family, doc_key: body.p_doc_key, version: 1, blob: body.p_blob }; out = { ok: true, version: 1 }; }
    else if (cur && cur.version === body.p_version) { cur.version += 1; cur.blob = body.p_blob; out = { ok: true, version: cur.version }; }
    else out = { ok: false, version: cur ? cur.version : 0, blob: cur ? cur.blob : null };
  }
  return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(out)) };
}

function device(url, seed, on) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url, runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  const d = { w, doc: w.document, copied: "" };
  Object.defineProperty(w.navigator, "clipboard", { value: { writeText: async (text) => { d.copied = text; } } });
  w.fetch = serverFetch;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {};
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, seed[k]));
  for (const src of scripts) {
    w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
    if (src === "js/move.js" && on) Object.assign(w.BOBO.move.SETTINGS, { on: true, newAddress: NEW });
  }
  return d;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (d) => d.doc.getElementById("app").textContent.replace(/\s+/g, " ");
const has = (d, sel) => Boolean(d.doc.querySelector(sel));
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }
function click(d, sel) {
  const el = d.doc.querySelector(sel);
  if (!el) throw new Error(`no ${sel}. Screen: ${text(d).slice(0, 300)}`);
  el.dispatchEvent(new d.w.MouseEvent("click", { bubbles: true }));
}
const until = async (ok) => { for (let i = 0; i < 100 && !ok(); i += 1) await sleep(50); };
const kid = "m1abc-xyz123";
const slot = (d, kind) => JSON.parse(d.w.localStorage.getItem(`bobo.${kind}.v1.${kid}`));
const seed = {
  "bobo.profiles.v1": JSON.stringify({ activeId: "", profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
  [`bobo.rewards.v1.${kid}`]: JSON.stringify({ coins: 37, coinsEarned: 37, xp: 30, stickers: ["apple"] }),
  [`bobo.meta.v1.${kid}`]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "rabbit", mathKnown: ["count"] }),
};

(async () => {
  // As shipped, nothing shows on either address.
  const shipped = device(OLD, seed, false);
  await sleep(200);
  check(has(shipped, '[data-screen="home"]') && !/搬家/.test(shipped.doc.body.innerHTML), "switched off: nothing about moving on the old address");
  shipped.w.close();

  // The old address, with the usage summary turned off by the parent.
  usage.length = 0;
  const off = JSON.stringify({ choice: "off", deviceId: "11111111-1111-4111-8111-111111111111", profiles: {}, days: {} });
  const A = device(OLD, Object.assign({ "bobo.analytics.v1": off }, seed), true);
  await sleep(200);
  check(has(A, '[data-screen="home"]') && has(A, '[data-act="newhome"] svg'), "switched on: the strip is on the old home screen");
  click(A, '[data-act="newhome"]');
  check(has(A, '[data-screen="newhome"]') && text(A).includes("小明"), "it opens the page with the steps, and names the child");
  check(has(A, '[data-act="newhome-code"]') && !has(A, "[data-family-code]"), "no 家庭碼 yet: a button makes one");

  online = false;
  click(A, '[data-act="newhome-code"]');
  await until(() => has(A, '[role="alert"]'));
  check(has(A, '[role="alert"]') && !has(A, '[data-act="newhome-copy"]'), "no internet: it says so and gives no code to copy");
  online = true;
  click(A, '[data-act="newhome-code"]');
  await until(() => has(A, '[data-act="newhome-copy"]'));
  click(A, '[data-act="newhome-copy"]');
  await sleep(20);
  check(/^[0-9A-Z]{4}(-[0-9A-Z]{4}){2}$/.test(A.copied) && text(A).includes("✓ 已複製"), "the code is copied");
  const links = [...A.doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
  check(links.length === 1 && links[0] === NEW, "the link to the new address carries nothing");
  const bare = A.copied.replace(/-/g, "");
  check(!asked.some((url) => url.includes(bare) || url.includes(A.copied)), "the code is in no address the app asked for");

  // The new address: the same files, switched on too, on an empty phone.
  const B = device(NEW, {}, true);
  await sleep(200);
  check(has(B, '[data-screen="welcome"]') && !has(B, ".newhome-note"), "no strip on the new address");
  click(B, '[data-act="family"]');
  B.doc.querySelector("[data-family-input]").value = A.copied;
  click(B, '[data-act="sync-check"]');
  await until(() => has(B, '[data-screen="who"] [data-act="use-profile"]'));
  click(B, '[data-act="use-profile"]');
  await sleep(100);
  check(has(B, '[data-screen="home"]') && slot(B, "rewards").coins === 37 && slot(B, "rewards").stickers.includes("apple"), "the coins and stickers are there");
  check(slot(B, "meta").petId === "rabbit" && slot(B, "meta").mathKnown.includes("count"), "so are the friend and what was learned");
  check(JSON.parse(B.w.localStorage.getItem("bobo.analytics.v1")).choice === "off" && usage.length === 0, "the usage summary stays off, and nothing was sent");

  // Going on at the old address for a while loses nothing.
  click(A, '[data-act="home"]');
  A.w.BOBO.store.saveRewards(Object.assign(A.w.BOBO.store.loadRewards(), { coins: 45, coinsEarned: 45 }));
  await until(() => Object.keys(rows).some((id) => id.endsWith("rewards") && rows[id].version > 1));
  B.w.dispatchEvent(new B.w.Event("online"));
  await until(() => slot(B, "rewards").coins === 45);
  check(slot(B, "rewards").coins === 45, "coins earned later at the old address arrive at the new one");

  // A phone that is already in the family: the code is there, after everything went up.
  const saved = {};
  for (let i = 0; i < A.w.localStorage.length; i += 1) { const k = A.w.localStorage.key(i); saved[k] = A.w.localStorage.getItem(k); }
  const C = device(OLD, saved, true);
  await sleep(200);
  click(C, '[data-act="newhome"]');
  check(!has(C, '[data-act="newhome-copy"]'), "already in a family: first it uploads");
  await until(() => has(C, '[data-act="newhome-copy"]'));
  check(C.doc.querySelector("[data-family-code]").textContent === A.copied, "then it shows the same code");

  // Nobody has played here: a plain link.
  const D = device(OLD, {}, true);
  await sleep(200);
  check(D.doc.querySelector('[data-screen="welcome"]') && D.doc.querySelector(".newhome-note").getAttribute("href") === NEW, "a phone with no child gets a link to the new address");
  process.exit(process.exitCode || 0);
})().catch((err) => { console.error(err); process.exit(1); });
