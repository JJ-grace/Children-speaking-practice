// 打扮 (TY, 2026-12-28) in a simulated phone: the clothes go on the pet at once, one thing in a place, each
// pet its own; what came before turns into new things; the 扭蛋機 and the gift for three stamps give the new clothes.
// Needs jsdom: npm install --prefix /tmp/jsd jsdom@24 (or set JSDOM_PATH). Run: node tests/wear-walk.cjs
const { phone, ready, check, until } = require("./phone.cjs");
const wear = require("../js/wear.js");

async function open(rewards) {
  const p = phone({ saved: {
    "bobo.profiles.v1": JSON.stringify({ activeId: "k1", profiles: [{ id: "k1", name: "小明", avatar: "🍊", color: "#F4A261" }] }),
    "bobo.meta.v1.k1": JSON.stringify({ helloSeen: true, petChosen: true, petId: "rabbit", gamesKnown: [] }),
    "bobo.rewards.v1.k1": JSON.stringify(rewards),
  } });
  await ready(p);
  p.dress = () => { p.click('[data-act="collection"]'); p.click('[data-act="coll-tab"][data-id="dress"]'); };
  p.tab = (slot) => p.click(`.dress-tab[data-id="${slot}"]`);
  p.wear = (id) => { p.tab(wear.byId(id).slot); p.click(`[data-act="wear"][data-id="${id}"]`); };
  // What is marked on the four tabs, one after the other.
  p.on = () => wear.SLOTS.flatMap((slot) => { p.tab(slot); return p.all(".dress-thing.on").map((el) => el.dataset.id); }).join();
  p.things = (sel) => wear.SLOTS.flatMap((slot) => { p.tab(slot); return p.all(sel); });
  p.pet = () => p.q(".dress-pet .pet-art");
  return p;
}

(async () => {
  // A child who had things before, with two more pets.
  let p = await open({ coins: 60, coinsEarned: 60, ownedOutfits: ["scarf", "hat", "bow", "cape"], capsules: ["cap-cloud", "room-sunny"], outfit: "cap-cloud", decor: "room-sunny",
    rooms: ["yard", "beach"], eggs: ["egg-1", "egg-2"], hatched: ["egg-1:dog", "egg-2:penguin"], petHome: { "egg-1": "yard", "egg-2": "beach" } });
  p.click(".home-photos");
  p.click('[data-act="map-go"][data-id="home"]');
  check(p.q(".place-friend .wear-front") && !p.q(".pet-hat") && !/room-room-/.test(p.q(".place-room").className), "in the 房間 the pet wears the new thing for its old hat; the old wall colour is gone");
  p.click('[data-act="home"]');
  check(p.all(".home-pic .stand .pet-art").length === 2, "at home one pet stands, in its happy and its waving picture");
  p.dress();
  check(p.things(".dress-thing").length === 26 && p.things('.dress-thing[data-act="wear"]').length === 6 && p.on() === "w-knit", `six new things for six old ones, one of them on (${p.on()})`);
  check(p.things(".dress-thing, .dress-tab").every((el) => el.getAttribute("aria-label") && el.querySelector("svg")), "every thing is a drawing with a name for the screen reader");
  const faces = () => p.all(".dress-tab .pet-art").map((el) => el.dataset.pet).join();
  check(faces() === "rabbit,rabbit,rabbit,rabbit" && p.all(".dress-thing .pet-art").length === 0, "the four round buttons show the pet, the things under them do not");
  p.tab("neck");
  check(p.q(".dress-rows").classList.contains("dress-neck") && p.q(".dress-tab.on").dataset.id === "neck", "the tray takes the colour of the open button");
  p.spoken.length = 0;
  p.wear("w-crown"); p.wear("w-scarf"); p.wear("w-cape");
  check(p.pet().dataset.mood === "jump" && p.pet().querySelector(".wear-behind") && p.on() === "w-crown,w-scarf,w-cape", "crown instead of the hat, with scarf and cape; the pet jumps");
  check(await until(() => p.spoken.includes("星星披風")), "it says what went on");
  p.wear("w-scarf");
  check(p.on() === "w-crown,w-cape", "a second tap takes the scarf off");
  check(await until(() => p.pet().dataset.mood === "happy"), "the pet stands still again");
  p.click('[data-act="dress-pet"][data-id="1"]');
  check(p.pet().dataset.pet === "dog" && p.on() === "", "the arrow brings the next pet, with nothing on yet");
  check(faces() === "dog,dog,dog,dog", "and the round buttons show that pet");
  p.wear("w-bow");
  p.click('[data-act="dress-pet"][data-id="-1"]');
  check(p.pet().dataset.pet === "rabbit" && p.on() === "w-crown,w-cape", "and back: each pet keeps its own");
  p.tab("head");
  p.click('.dress-thing.shut[data-id="gift"]');
  check(p.screen() === "collection", "a thing of the gift stays on the page");
  p.click('.dress-thing.shut[data-id="capsule"]');
  check(p.screen() === "gacha" && p.get("rewards").coins === 60, "a thing of the 扭蛋機 opens the machine and costs nothing");

  // The machine: the first thing in it goes on the pet with the green button (tests/capsule-walk.cjs has the rest).
  p.w.Math.random = () => 0;
  p.spoken.length = 0;
  p.click('[data-act="spin"]');
  check(p.get("rewards").capsules.includes("w-fire") && p.get("rewards").coins === 40, "20 coins, the fire hat");
  check(await until(() => p.q('.cap-stage[data-phase="shut"]'), 8000) && p.q(".cm-shape .wear-thumb"), "its shadow is in the capsule");
  p.click(".cm-front");
  check(await until(() => p.q('.cm-show [data-pet="rabbit"] .wear-front')), "the pet wears it at once");
  check(await until(() => p.spoken.includes("你拿到消防帽了！")), "and it is said");
  check(await until(() => !p.q(".cm-use").disabled), "the green button is ready");
  p.click('[data-act="capsule-use"]');
  check(p.on() === "w-fire,w-cape", `the green button: 收藏 opens on the clothes, with the hat on (${p.on()})`);
  p.wear("w-crown");

  // Opened again: everything as it was left.
  const again = p.keep();
  p = phone({ saved: again });
  await ready(p);
  const box = p.get("rewards");
  check(JSON.stringify(wear.on(box, "")) === JSON.stringify({ head: "w-crown", back: "w-cape" }) && wear.on(box, "egg-1").neck === "w-bow", "after closing the app the clothes are still on");
  p.click('[data-act="room-map"]');
  p.click('[data-act="map-go"][data-id="home"]');
  check(p.all('[data-pet="rabbit"] .wear-behind').length, "and on the pet in its place");

  // A new child has nothing, and one pet: no arrows.
  p = await open({});
  p.dress();
  check(p.things(".dress-thing.shut").length === 26 && !p.q('[data-act="dress-pet"]') && !p.q(".dress-pet svg"), "a new child: grey shapes only, no arrows");
  process.exit(process.exitCode || 0);
})();
