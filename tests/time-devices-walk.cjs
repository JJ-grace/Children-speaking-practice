// A child who changes from the phone to the iPad goes on with the same time (TY, 2027-01-02: 「早上玩了2次 剛剛換iPad，
// 時間又重新算」). Simulated devices of one family (tests/family.cjs): 20 minutes at a time, 60 a day, like TY's.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/time-devices-walk.cjs
const { family } = require("./family.cjs");
const { check, until, sleep } = require("./phone.cjs");

const TY = { restEvery: 20, dayLimit: 60 };
const ONE = { kids: [["k1", "安安", TY]] };
const TWO = { kids: [["k1", "安安", TY], ["k2", "小寶", TY]] };
const near = (is, want, most = 1) => Math.abs(is - want) <= most;

// Plays 學數學 on d until the rest (or the day's end) comes.
async function toStop(w, d) {
  if (d.p.screen() === "home") await d.math();
  const stopped = () => ["rest", "bye"].includes(d.p.screen());
  for (let i = 0; i < 80 && !stopped(); i += 1) {
    await w.pass(60);
    if (d.p.screen() === "swap") { d.p.click('[data-act="swap-stay"]'); await sleep(10); }
    await d.next();
  }
  return d.p.screen();
}
async function throughRest(w, d) {
  await w.pass(600);
  if (d.p.screen() === "wake") d.p.click('[data-act="brk-go"]');
  await sleep(10);
}

const parts = {
  async "closed in the middle of a unit"() {
    const w = await family(ONE);
    const phone = await w.device();
    await phone.math();
    await w.pass(900);
    phone.close();
    const pad = await w.device();
    check(near(pad.used(), 15), "15 minutes in a unit, app closed: the iPad has them at once");
    await pad.math();
    await w.pass(240);
    await pad.next();
    check(pad.p.screen() === "math-play", "4 more minutes: no rest yet");
    await w.pass(90);
    await pad.next();
    check(pad.p.screen() === "rest", "the rest comes after 20 minutes on both together");
  },

  // What happened to TY: the rest came in the middle of a unit, so nothing was sent for as long as it was shown.
  async "closed during a rest that came in a unit"() {
    const w = await family(ONE);
    const phone = await w.device();
    await phone.math();
    await w.pass(1098);
    await phone.next();
    await w.pass(120);
    await phone.next();
    check(phone.p.screen() === "rest", "phone: after 20 minutes a rest, before the next question of a unit");
    await w.pass(180);
    phone.close(true);
    const pad = await w.device();
    await w.pass(4);
    check(pad.p.screen() === "rest", "iPad: the rest goes on");
    const seen = pad.parent();
    check(near(seen.used, 20) && near(seen.rest, 7), `iPad: 20 minutes used, 7 of the rest left (${JSON.stringify(seen)})`);
    await pad.home();
    await w.pass(10);
    check(pad.p.screen() === "rest", "looking at 家長角落 does not end it");
    await throughRest(w, pad);
    check(pad.p.screen() === "home", "then the child plays on");
    await w.pass(600);
    check(near(pad.used(), 30), "and has used 30 minutes after 10 more");
    await toStop(w, pad);
    await throughRest(w, pad);
    await toStop(w, pad);
    check(pad.p.screen() === "bye", `after 60 minutes on both the day is over (${pad.p.screen()})`);
  },

  async "the app dies without a word"() {
    const w = await family(ONE);
    const phone = await w.device();
    await phone.math();
    await w.pass(925);
    phone.close(true);
    const pad = await w.device();
    const used = pad.used();
    check(used >= 14 && used <= 15, `a minute at most is missing (${used} of 15)`);
  },

  async "at home"() {
    const w = await family(ONE);
    const phone = await w.device();
    await w.pass(660);
    phone.close();
    const pad = await w.device();
    check(near(pad.used(), 11), "11 minutes on home");
  },

  async "a rest that is over does not come back"() {
    const w = await family(ONE);
    const phone = await w.device();
    await toStop(w, phone);
    const kept = phone.close();
    await w.pass(660);
    const pad = await w.device();
    await w.pass(60);
    check(pad.p.screen() === "home", "11 minutes later the iPad lets the child play");
    await pad.math();
    await w.pass(600);
    pad.close();
    const again = await w.device({ saved: kept });
    await w.pass(10);
    check(again.p.screen() === "home" && near(again.used(), 31), "back on the phone: no old rest, 31 minutes");
    await again.math();
    await w.pass(600);
    await again.next();
    check(again.p.screen() === "rest", "and the next rest after 20 minutes on both");
  },

  async "a parent ends the rest on the other device"() {
    const w = await family(ONE);
    const phone = await w.device();
    await toStop(w, phone);
    const pad = await w.device();
    await w.pass(4);
    check(pad.p.screen() === "rest", "both rest");
    pad.parent();
    pad.p.click('[data-act="play-on"]');
    await w.pass(60);
    check(pad.p.screen() === "home", "iPad: 繼續使用 ends it for good");
    check(phone.p.screen() === "wake", `phone: the pet wakes up too (${phone.p.screen()})`);
    phone.p.click('[data-act="brk-go"]');
    await w.pass(120);
    check(phone.p.screen() !== "rest" && pad.p.screen() === "home", `it does not come back on either (${phone.p.screen()}, ${pad.p.screen()})`);
  },

  async "another length of the rest"() {
    const w = await family(ONE);
    const phone = await w.device();
    await toStop(w, phone);
    phone.parent();
    phone.p.click('[data-act="rest-for"][data-id="20"]');
    await w.pass(30);
    phone.close();
    const pad = await w.device();
    await w.pass(4);
    const seen = pad.parent();
    check(near(seen.rest, 19), `a rest made 20 minutes long is that on the iPad (${seen.rest})`);
  },

  async "the day is over, and ten minutes more"() {
    const w = await family({ kids: [["k1", "安安", { restEvery: 0, dayLimit: 20 }]] });
    const phone = await w.device();
    check(await toStop(w, phone) === "bye", "phone: the day is over");
    const pad = await w.device();
    await w.pass(4);
    check(pad.p.screen() === "bye", "iPad: over there too");
    pad.parent();
    pad.p.click('[data-act="play-on"]');
    await sleep(3300); // what a parent sets is sent after 3 seconds
    await w.pass(60);
    check(pad.p.screen() === "home", "延長 10 分鐘 on the iPad");
    check(phone.p.screen() === "home", `the phone may go on as well (${phone.p.screen()})`);
    phone.close();
    await pad.math();
    await w.pass(420);
    await pad.next();
    check(pad.p.screen() === "math-play", "7 minutes later still playing");
    await w.pass(180);
    await pad.next();
    check(pad.p.screen() === "bye", "then the day is over again");
    pad.close();
    w.now += 16 * 3600000;
    const next = await w.device();
    await w.pass(10);
    check(next.p.screen() === "home", `a new day: home (${next.p.screen()})`);
    const used = next.used();
    check(used === 0, `and the time starts at 0 (${used})`);
  },

  async "no network"() {
    const w = await family(ONE);
    const phone = await w.device({ online: false });
    await phone.math();
    await w.pass(600);
    const kept = phone.close();
    const pad = await w.device();
    check(pad.used() === 0, "the iPad cannot know of minutes that were never sent");
    await w.pass(300);
    const back = await w.device({ saved: kept });
    await w.pass(60);
    check(near(pad.used(), 16) && near(back.used(), 16), "once the phone is online again both add up");
    back.p.w.dispatchEvent(new back.p.w.Event("online"));
    await w.pass(30);
    check(near(pad.used(), 16.5), "and nothing is added twice");
  },

  async "the same child on both at once"() {
    const w = await family(ONE);
    const phone = await w.device();
    const pad = await w.device();
    await phone.math();
    await pad.math();
    await w.pass(600);
    await phone.home();
    await pad.home();
    check(near(phone.used(), 10) && near(pad.used(), 10), "10 minutes with both open are 10 minutes");
    await w.pass(60);
    await phone.math();
    await pad.math();
    await w.pass(600);
    await phone.next();
    await pad.next();
    check(phone.p.screen() === "rest" && pad.p.screen() === "rest", `both rest after 20 (${phone.p.screen()}, ${pad.p.screen()})`);
    await throughRest(w, phone);
    check(phone.p.screen() === "math-play" && pad.p.screen() === "wake", "and both wake up");
  },

  async "two children change devices"() {
    const w = await family(TWO);
    const phone = await w.device({ kid: "k1" });
    const pad = await w.device({ kid: "k2" });
    await phone.math();
    await pad.math();
    await w.pass(900);
    await phone.home();
    await pad.home();
    await phone.pick("k2");
    await pad.pick("k1");
    const used = [phone.used(), pad.used()];
    check(near(used[0], 15) && near(used[1], 15), `each child's 15 minutes go along (${used})`);
    await w.pass(420);
    check(phone.p.screen() === "rest" && pad.p.screen() === "rest", `and each rests after 20 (${phone.p.screen()}, ${pad.p.screen()})`);
    phone.p.click('[data-act="brk-home"]');
    await phone.pick("k1");
    await w.pass(4);
    check(phone.p.screen() === "rest", "choosing the other child does not get around that child's rest");
  },

  async "another child right after a minute"() {
    const w = await family(TWO);
    const phone = await w.device({ kid: "k1" });
    await w.pass(90);
    await phone.pick("k2");
    const pad = await w.device({ kid: "k1" });
    check(near(pad.used(), 1, 0), "the minute of the child who left was sent");
    await w.pass(120);
    phone.close();
    check(near(pad.used(), 3) , "and the next child's time is not added to it");
  },

  async "clocks that differ"() {
    for (const slow of [1, -1]) {
      const w = await family(ONE);
      const phone = await w.device({ slow });
      await phone.math();
      await w.pass(900);
      phone.close();
      const pad = await w.device();
      check(near(pad.used(), 15), `clock of the phone ${slow} minute behind: 15 minutes`);
      await w.pass(400);
      check(pad.p.screen() === "rest", `and the rest after 20 (${pad.p.screen()})`);
      await w.pass(660);
      check(pad.p.screen() === "wake", "which ends");
    }
  },

  // Counting alone must not make the phone send all the time.
  async "little is sent"() {
    const w = await family(ONE);
    const phone = await w.device();
    await phone.math();
    await w.pass(60);
    const before = w.pushes.length;
    await w.pass(600);
    const sent = w.pushes.slice(before);
    check(sent.length <= 11 && sent.every((one) => one.key === "p.k1.play" && one.size < 3000), `10 minutes in a unit: ${sent.length} small messages of ${Math.max(...sent.map((one) => one.size))} letters`);
    await phone.hide();
    const still = w.pushes.length;
    await w.pass(300);
    check(w.pushes.length === still, "put away: nothing more");
  },
};

(async () => {
  const only = process.argv[2];
  await Promise.all(Object.entries(parts).filter(([name]) => !only || name.includes(only)).map(async ([name, run]) => {
    try { await run(); } catch (err) { check(false, `${name}: ${err.stack}`); }
  }));
  process.exit();
})();
