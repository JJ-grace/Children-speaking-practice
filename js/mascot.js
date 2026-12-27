(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./wear-art.js") : root.BOBO.wearArt);
  if (node) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mascot = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (wearArt) {
  const MOODS = ["happy", "eat", "sleepy", "jump"];

  function artMood(mood) {
    const name = mood || "happy";
    if (name === "eat" || name === "eating") return "eat";
    if (name === "sleepy" || name === "rest") return "sleepy";
    if (name === "jump" || name === "dance") return "jump";
    return "happy";
  }

  function petSrc(id, mood) {
    const who = id || "bobo";
    return `img/pets/${who}-${artMood(mood)}.webp`;
  }

  // wear: what the pet has on, { head: "w-crown", … } (js/wear.js). The clothes lie behind and in front
  // of the picture in one body, so they breathe and jump together.
  function petHtml(id, mood, wear) {
    const who = id || "bobo";
    const face = artMood(mood);
    const on = wearArt.layers(who, face, wear);
    const zzz = face === "sleepy" ? `<span class="pet-zzz" aria-hidden="true">z</span>` : "";
    return `<span class="pet-art" data-pet="${who}" data-mood="${face}"><span class="pet-body">${on.behind}<img src="${petSrc(who, face)}" alt="" width="256" height="256">${on.front}</span>${zzz}</span>`;
  }

  // Another face or other clothes on a pet that is on the page already; its picture stays the same element.
  function redress(art, id, mood, wear) {
    const face = artMood(mood);
    const body = art && art.querySelector(".pet-body");
    if (!body) return;
    const img = body.querySelector("img");
    art.dataset.mood = face;
    if (img.getAttribute("src") !== petSrc(id, face)) img.src = petSrc(id, face);
    body.querySelectorAll("svg").forEach((el) => el.remove());
    const on = wearArt.layers(id, face, wear);
    img.insertAdjacentHTML("beforebegin", on.behind);
    img.insertAdjacentHTML("afterend", on.front);
  }

  return {
    MOODS,
    artMood,
    petSrc,
    petHtml,
    redress,
  };
});
