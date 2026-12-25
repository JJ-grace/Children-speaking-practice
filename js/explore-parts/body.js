(function (root, factory) {
  const part = factory();
  if (typeof module === "object" && module.exports) module.exports = part;
  root.BOBO = root.BOBO || {};
  root.BOBO.exploreParts = Object.assign(root.BOBO.exploreParts || {}, { body: part });
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // More questions of 小小探險家 (身體的祕密, 動物本領, 如果沒有它). js/explore.js explains the fields and joins them to its own.
  const QUESTIONS = [
  ];
  // What each card is called while it lights up.
  const SAYS = {
  };
  // Which side of a round these themes count as (js/explore.js SIDE_MOST). The rest are 社會.
  const NATURE = [];
  const STEAM = [];
  return { QUESTIONS, SAYS, NATURE, STEAM };
});
