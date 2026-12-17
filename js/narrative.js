(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.narrative = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ASKS = {
    who: "這一格有誰？",
    where: "他們在哪裡？",
    what: "發生什麼事？",
    why: "為什麼呢？",
    later: "後來呢？",
  };

  function normalize(text) {
    return String(text || "").replace(/[，。！？、,.!?\s~～「」"'“”]/g, "");
  }

  function hit(heard, words) {
    return (words || []).some((word) => word && heard.includes(word));
  }

  function firstAt(heard, words) {
    let best = -1;
    (words || []).forEach((word) => {
      const at = word ? heard.indexOf(word) : -1;
      if (at >= 0 && (best < 0 || at < best)) best = at;
    });
    return best;
  }

  function scoreTell(story, transcript) {
    const heard = normalize(transcript);
    let cursor = -1;
    const panels = (story.panels || []).map((panel, index) => {
      const who = hit(heard, panel.who);
      const where = hit(heard, panel.where);
      const at = firstAt(heard, panel.what);
      const ordered = at >= 0 && at >= cursor;
      if (ordered) cursor = at;
      return { index, who, where, what: at >= 0, hit: ordered, ask: panel.ask || "what" };
    });
    const connectives = ["然後", "因為", "最後"].filter((word) => heard.includes(word));
    const included = [];
    if (panels.some((panel) => panel.who)) included.push("誰");
    if (panels.some((panel) => panel.where)) included.push("哪裡");
    if (panels.some((panel) => panel.what)) included.push("事情");
    if (connectives.length) included.push("連接詞");
    const missing = panels.find((panel) => !panel.hit) || null;
    const unique = [];
    included.forEach((item) => { if (!unique.includes(item)) unique.push(item); });
    const praise = unique.length
      ? `你說到${unique.join("、")}了，好棒。`
      : "你願意說，就很棒。";
    return {
      included: unique,
      connectives,
      missingIndex: missing ? missing.index : -1,
      prompt: missing ? (ASKS[missing.ask] || ASKS.what) : "你把看到的都說到了。",
      praise,
      level: missing ? "try" : "got-it",
    };
  }

  function scoreOrder(order) {
    const placed = Array.isArray(order) ? order : [];
    const correct = placed.length > 0 && placed.every((id, index) => id === index);
    const firstWrong = placed.findIndex((id, index) => id !== index);
    return { correct, firstWrong: correct ? -1 : firstWrong };
  }

  function shuffle(list, rng) {
    const copy = list.slice();
    const random = typeof rng === "function" ? rng : Math.random;
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  return { ASKS, normalize, scoreTell, scoreOrder, shuffle };
});
