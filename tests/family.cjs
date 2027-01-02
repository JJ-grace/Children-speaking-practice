// A family's phones and iPads (tests/phone.cjs) on one clock, with the family's server in memory (the same rules as
// supabase/migrations/20261219020000_family_sync.sql). Used by tests/time-devices-walk.cjs.
const { phone, ready, until, sleep, START } = require("./phone.cjs");
const answerGate = require("./parent-gate.cjs");
const syncApi = require("../js/sync.js");

const CODE = "ABCDEFGHJKMN";

async function family({ kids = [["k1", "安安", {}]], at = START } = {}) {
  const id = await syncApi.makeCrypto(globalThis.crypto).familyId(CODE);
  const world = { now: at, rows: {}, open: [], asked: 0, pushes: [] };
  const answer = (out) => ({ ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(out)) });
  const server = (url, body) => {
    world.asked += 1;
    const name = url.split("/rpc/")[1];
    if (name === "family_pull") {
      return Object.entries(world.rows).filter(([key, row]) => row.version !== (body.p_known || {})[key]).map(([key, row]) => ({ doc_key: key, version: row.version, blob: row.blob }));
    }
    const row = world.rows[body.p_doc_key];
    if (row ? row.version !== body.p_version : body.p_version) return { ok: false, version: row ? row.version : 0, blob: row ? row.blob : null };
    world.rows[body.p_doc_key] = { version: (row ? row.version : 0) + 1, blob: body.p_blob };
    world.pushes.push({ key: body.p_doc_key, size: body.p_blob.length, at: world.now });
    return { ok: true, version: world.rows[body.p_doc_key].version };
  };

  // Until nothing was asked of the server for a moment.
  const calm = async () => {
    for (let quiet = 0, last = -1; quiet < 3; quiet += 1) {
      if (last !== world.asked) { last = world.asked; quiet = 0; }
      await sleep(7);
    }
  };

  // One more device, with child kid in front. saved: what it kept (d.close()). slow: its clock is this many
  // minutes behind. make: another phone(), for an older version of the app.
  world.device = async ({ saved, online = true, slow = 0, kid = "k1", make = phone } = {}) => {
    const d = { online, gone: false };
    const seed = saved || Object.assign(
      phone({ kids }).keep(),
      { "bobo.sync.v1": JSON.stringify({ code: CODE, family: id, dev: `dev${Math.random().toString(36).slice(2, 10)}`, docs: {}, importing: false, lastOk: 0, lastError: "" }) },
    );
    const clock = () => world.now - slow * 60000;
    const p = make({
      saved: seed,
      at: clock(),
      // What was asked before the app was closed still reaches the server; its answer reaches nobody.
      rpc: async (url, options) => {
        if (!d.online || d.gone) throw new TypeError("Failed to fetch");
        const out = server(url, JSON.parse(options.body));
        await sleep(1);
        if (d.gone) return new Promise(() => {});
        return answer(out);
      },
    });
    Object.assign(d, { p, clock });
    const turn = (hidden) => { p.hidden = hidden; p.doc.dispatchEvent(new p.w.Event("visibilitychange")); return calm(); };
    // Put down, with the app still there, and taken up again.
    d.hide = () => turn(true);
    d.show = () => { p.now = clock(); return turn(false); };
    // Closed: nothing of it runs any more from that moment. quiet: it does not even hear that it goes.
    d.close = (quiet) => {
      if (!quiet && !p.hidden) turn(true);
      d.gone = true;
      world.open = world.open.filter((one) => one !== d);
      return p.keep();
    };
    d.pick = async (id) => {
      if (p.screen() !== "who") p.click('[data-act="who"]');
      p.click(`[data-act="use-profile"][data-id="${id}"]`);
      await calm();
    };
    // What a parent reads in 家長角落: the minutes of today, and how long the rest still is.
    d.parent = () => {
      if (p.q('[data-act="brk-gate"]')) p.gate();
      else { p.click('[data-act="parent-hold"]'); answerGate(p.doc); p.click('[data-act="parent-tab"][data-id="settings"]'); }
      const text = p.doc.body.textContent;
      const number = (found) => (found ? Number(found[1]) : null);
      return { used: number(/今日已使用 (\d+) 分鐘/.exec(text)), rest: number(/休息中，剩餘 (\d+) 分鐘/.exec(text)) };
    };
    d.used = () => { const { used } = d.parent(); p.click('[data-act="home"]'); return used; };
    d.home = async () => { p.click('[data-act="home"]'); await sleep(10); };
    // Through a notice, when there is one, to the next question of 學數學, or the next round.
    d.next = async () => { if (p.screen() !== "math-play") return; if (p.q('[data-act="mt-next"]')) p.click('[data-act="mt-next"]'); else { await d.home(); p.click(".home-math"); } await sleep(10); if (p.q(".brk-soon")) await until(() => !p.q(".brk-soon")); await sleep(10); };
    d.math = async () => { p.click(".home-math"); await until(() => p.screen() === "math-play"); };
    world.open.push(d);
    await ready(p);
    if (p.screen() === "who") await d.pick(kid);
    await calm();
    return d;
  };

  const go = (sec) => {
    world.now += sec * 1000;
    world.open.forEach((d) => {
      if (!d.p.hidden) d.p.pass(sec);
      d.p.now = d.clock();
    });
  };
  // Time goes by for all: the ones in front count, and sync every 30 seconds.
  world.pass = async (sec) => {
    for (let left = sec; left > 0; left -= 30) {
      go(Math.min(30, left));
      if (left >= 30) world.open.forEach((d) => d.p.beat());
      await calm();
    }
    go(2);
    await calm();
  };
    return world;
}

module.exports = { family, CODE };
