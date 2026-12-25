(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.mascot = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const MOODS = ["happy", "eat", "sleepy", "jump"];
  const HATS = {
    hat: "🎩",
    "cap-beret": "🎩",
    bow: "🎀",
    "cap-ribbon": "🎀",
    scarf: "🧣",
    cape: "✨",
    "cap-sprout": "🌱",
    "cap-cloud": "☁️",
    "cap-star": "⭐",
    "cap-hood": "🫧",
  };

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

  function petHtml(id, mood, outfit) {
    const who = id || "bobo";
    const face = artMood(mood);
    const hat = Object.prototype.hasOwnProperty.call(HATS, outfit) ? `<span class="pet-hat" aria-hidden="true">${HATS[outfit]}</span>` : "";
    const zzz = face === "sleepy" ? `<span class="pet-zzz" aria-hidden="true">z</span>` : "";
    return `<span class="pet-art" data-pet="${who}" data-mood="${face}"><img src="${petSrc(who, face)}" alt="" width="256" height="256">${hat}${zzz}</span>`;
  }

  return {
    MOODS,
    artMood,
    petSrc,
    petHtml,
    petSvg: petHtml,
    boboSvg: (level, mood, outfit) => petHtml("bobo", mood, outfit),
  };
});
