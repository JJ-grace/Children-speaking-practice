// Three simulated devices (jsdom) sharing one in-memory copy of the Supabase sync functions.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/two-devices.cjs
const fs = require("fs");
const path = require("path");
const { JSDOM } = require(process.env.JSDOM_PATH || "/tmp/jsd/node_modules/jsdom");
const answerGate = require("./parent-gate.cjs");
const repo = process.argv[2] || path.join(__dirname, "..");
const html = fs.readFileSync(path.join(repo, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);

const rows = {};
const usage = []; // what usage_report was sent (匿名使用摘要)
let online = true;
async function serverFetch(url, opts) {
  if (!String(url).includes("/rpc/")) return { ok: false, status: 404, json: async () => ({}), text: async () => "" };
  if (!online) throw new TypeError("Failed to fetch");
  const name = url.split("/rpc/")[1];
  const body = JSON.parse(opts.body);
  let out;
  if (name === "usage_report") { usage.push(body); return { ok: true, status: 204, json: async () => null }; }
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

function device(name, seed) {
  const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ""), { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  Object.defineProperty(w, "crypto", { value: globalThis.crypto });
  w.fetch = serverFetch;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {};
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.console.error = (...a) => console.log(`[${name} error]`, ...a);
  if (seed) Object.keys(seed).forEach((k) => w.localStorage.setItem(k, seed[k]));
  for (const src of scripts) w.eval(fs.readFileSync(path.join(repo, src), "utf8"));
  return { name, w, doc: w.document };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (d) => d.doc.getElementById("app").textContent.replace(/\s+/g, " ");
function click(d, sel) {
  const el = d.doc.querySelector(sel);
  if (!el) throw new Error(`${d.name}: no ${sel}. Screen: ${text(d).slice(0, 300)}`);
  el.dispatchEvent(new d.w.MouseEvent("click", { bubbles: true }));
}
function act(d, a, extra) {
  d.doc.getElementById("app").insertAdjacentHTML("beforeend", `<button data-act="${a}" ${extra || ""} id="h-${a}"></button>`);
  click(d, `#h-${a}`);
  if (a === "parent") answerGate(d.doc);
}
function check(ok, msg) { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) process.exitCode = 1; }

(async () => {
  const kid = "m1abc-xyz123";
  const seed = {
    "bobo.profiles.v1": JSON.stringify({ activeId: "", profiles: [{ id: kid, name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    [`bobo.rewards.v1.${kid}`]: JSON.stringify({ coins: 10, coinsEarned: 10, xp: 30, stickers: ["apple"] }),
    [`bobo.meta.v1.${kid}`]: JSON.stringify({ helloSeen: true, petChosen: true, petId: "bobo" }),
  };
  const A = device("A", seed);
  await sleep(300);
  // One child on A: the app opens straight into 小明's home (TY, 2026-12-23).
  check(!!A.doc.querySelector('[data-screen="home"]') && text(A).includes("小明"), "A opens straight into 小明's home");
  await sleep(100);
  act(A, "parent");
  click(A, '[data-act="parent-tab"][data-id="settings"]');
  await sleep(50);
  check(!!A.doc.querySelector('[data-sync="off"]'), "A parent settings has 家庭同步 (off)");
  click(A, '[data-act="sync-create"]');
  await sleep(800);
  const codeEl = A.doc.querySelector("[data-family-code]");
  check(!!codeEl, "A shows a family code");
  const code = codeEl ? codeEl.textContent.trim() : "";
  console.log("  code:", code, " server docs:", Object.keys(rows).length);
  check(Object.values(rows).every((r) => !r.blob.includes("小明")), "server has no plaintext name");

  const B = device("B", {});
  await sleep(300);
  check(!!B.doc.querySelector('[data-screen="welcome"] [data-act="guest-start"]'), "B (new phone) opens on the welcome page with ▶ 開始玩");
  check(!!B.doc.querySelector('[data-screen="welcome"] [data-act="family"]'), "B welcome page offers the family code button");
  click(B, '[data-act="family"]');
  await sleep(50);
  B.doc.querySelector("[data-family-input]").value = code.toLowerCase().replace(/-/g, " ");
  click(B, '[data-act="sync-check"]');
  await sleep(1000);
  check(text(B).includes("小明") && !!B.doc.querySelector('[data-act="use-profile"]'), "B joined and sees 小明 on who screen");
  click(B, '[data-act="use-profile"]');
  await sleep(100);
  const chip = (d) => { const c = d.doc.querySelector(".coin-chip strong"); return c ? c.textContent : "?"; };
  console.log("  B route screen:", (B.doc.querySelector("[data-screen]") || {}).dataset?.screen, "coins:", chip(B));
  check(chip(B) === "10", "B home shows 10 coins");

  // A gets 5 more coins (as if from practice) -> A auto-syncs after its 3 s wait.
  const st = A.w.BOBO.store;
  const r = st.loadRewards(); r.coins += 5; r.coinsEarned += 5; st.saveRewards(r);
  await sleep(3800);
  B.w.dispatchEvent(new B.w.Event("online"));
  await sleep(800);
  check(chip(B) === "15", `B home updates to 15 coins without reload (got ${chip(B)})`);

  // Offline on B: change stays, then goes up.
  online = false;
  const sb = B.w.BOBO.store; const rb = sb.loadRewards(); rb.coins += 2; sb.saveRewards(rb);
  await sleep(3500);
  online = true;
  B.w.dispatchEvent(new B.w.Event("online"));
  await sleep(800);
  act(A, "parent");
  A.w.dispatchEvent(new A.w.Event("online"));
  await sleep(800);
  check(st.loadRewards().coins === 17, `A has 17 coins after B was offline (got ${st.loadRewards().coins})`);
  check(!!A.doc.querySelector('[data-sync="on"]') && text(A).includes("上次同步"), "A settings show 上次同步");

  // Leave on B keeps the data.
  act(B, "parent");
  click(B, '[data-act="parent-tab"][data-id="settings"]');
  click(B, '[data-act="sync-leave"]');
  click(B, '[data-act="sync-leave-yes"]');
  await sleep(50);
  check(!!B.doc.querySelector('[data-sync="off"]') && sb.loadRewards().coins === 17, "B left the family and kept its data");
  // C already has its own child: maps it to 小明.
  const C = device("C", {
    "bobo.profiles.v1": JSON.stringify({ activeId: "", profiles: [{ id: "c1", name: "明明", avatar: "🌸", color: "#E07A7A" }, { id: "c2", name: "小美", avatar: "⭐", color: "#3E8F78" }] }),
    "bobo.rewards.v1.c1": JSON.stringify({ coins: 4, coinsEarned: 4 }),
    "bobo.meta.v1.c1": JSON.stringify({ helloSeen: true, petChosen: true, petId: "cat" }),
  });
  await sleep(300);
  click(C, '[data-act="family"]');
  C.doc.querySelector("[data-family-input]").value = code;
  click(C, '[data-act="sync-check"]');
  await sleep(800);
  check(!!C.doc.querySelector('[data-sync="pick"]'), "C is asked how to place its own children");
  const selects = C.doc.querySelectorAll("[data-same-as]");
  selects[0].value = kid; selects[1].value = kid;
  click(C, '[data-act="sync-join"]');
  await sleep(50);
  check(text(C).includes("不能選同一個人"), "C cannot map two children to one");
  C.doc.querySelectorAll("[data-same-as]")[1].value = "";
  C.doc.querySelectorAll("[data-same-as]")[0].value = kid;
  click(C, '[data-act="sync-join"]');
  await sleep(1000);
  const names = [...C.doc.querySelectorAll('[data-act="use-profile"]')].map((b) => b.textContent.trim());
  check(names.length === 2 && names.some((n) => n.includes("小明")) && names.some((n) => n.includes("小美")), `C now lists 小明 and 小美 (${names.join(" / ")})`);
  C.w.BOBO.store.setActive(kid);
  check(C.w.BOBO.store.loadRewards().coins === 21 && C.w.BOBO.store.loadMeta().petId === "bobo", `C: 小明 coins 17+4=21, pet from family (got ${C.w.BOBO.store.loadRewards().coins}, ${C.w.BOBO.store.loadMeta().petId})`);
  A.w.dispatchEvent(new A.w.Event("online"));
  await sleep(800);
  check(A.w.BOBO.store.listProfiles().length === 2, "A now also has 小美");

  // 匿名使用摘要: the phones of one family send the same scrambled family number (TY 2026-12-25).
  [...C.doc.querySelectorAll('[data-act="use-profile"]')].find((b) => b.textContent.includes("小明")).dispatchEvent(new C.w.MouseEvent("click", { bubbles: true }));
  act(A, "home"); // the summary goes out on the home screen
  await sleep(300);
  const devOf = (d) => JSON.parse(d.w.localStorage.getItem("bobo.analytics.v1")).deviceId;
  const last = (d) => usage.filter((r) => r.p_device === devOf(d) && r.p_family).pop() || {};
  check(!("p_family" in usage[0]), "A's first summary, before the family code, has no family number");
  check(last(A).p_family && last(A).p_family === last(B).p_family && last(A).p_family === last(C).p_family, "A, B and C send the same family number");
  check(last(A).p_child && last(A).p_child === last(B).p_child && last(A).p_child === last(C).p_child, "小明 has the same child number on all three phones");
  check(new Set([A, B, C].map(devOf)).size === 3, "they are still three phones");
  const wire = JSON.stringify(usage);
  check(![code, code.replace(/-/g, ""), "小明", "小美", kid].some((bit) => wire.includes(bit)), "no code, name or child id in what was sent");
  process.exit();
})().catch((err) => { console.log("CRASH", err); process.exit(1); });
