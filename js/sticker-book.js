(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.stickerBook = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 貼紙本 (TY, 2026-12-22: 貼紙太少、一下就集滿、集滿不知道能做什麼; he picked 「貼到圖上」).
  //
  // Ten pictures with six places each (data.stickerPages). A small task gives the next sticker;
  // the child taps it in the 貼紙本 to stick it on its place. When all six of a page are stuck,
  // the friend dances and gives PAGE_COINS coins, and the next page opens. With six or seven
  // stickers a day the book is full in about ten days. After that each sticker is a 閃亮亮
  // (shiny) copy of one already stuck, picked at random, and a page of six shiny ones pays again.
  //
  // In rewards: stickers (earned), stuck (stuck on the picture), shiny (earned shiny copies),
  // shinyStuck, stickerPages (pages paid: "fruit", and "fruit*" for the shiny round).
  const PAGE_COINS = 20;

  const lines = {
    book: "這是貼紙本。做完小任務，就會拿到貼紙。",
    fresh: "有新貼紙！按一下，貼上去。",
    freshShiny: "閃亮亮的貼紙！按一下，貼上去。",
    stuck: "貼上去了！",
    pageDone: "這一頁貼滿了！給你二十個金幣。",
    nextPage: "翻到下一頁，有新的圖。",
    allDone: "全部貼滿了！接下來會拿到閃亮亮的貼紙。",
    pageShut: "這一頁還沒打開。先把前面貼滿。",
    pets: "這是寵物圖鑑。",
    dress: "這裡有帽子、衣服和布置。按一下，就可以換。",
  };

  function list(value) {
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  }

  function seeded(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return h;
  }

  function pageFull(page, have) {
    return page.ids.every((id) => have.has(id));
  }

  // The next sticker to earn: the first one not earned yet, page by page; once all are earned,
  // a shiny copy of one that has no shiny copy yet. null when every shiny one is earned too.
  function nextSticker(data, rewards, seed) {
    const owned = new Set(list(rewards.stickers));
    const plain = data.stickers.find((item) => !owned.has(item.id));
    if (plain) return { item: plain, shiny: false };
    const shiny = new Set(list(rewards.shiny));
    const left = data.stickers.filter((item) => !shiny.has(item.id));
    if (!left.length) return null;
    return { item: left[seeded(String(seed || "")) % left.length], shiny: true };
  }

  function earn(data, rewards, seed) {
    const pick = nextSticker(data, rewards, seed);
    if (!pick) return { rewards, sticker: null, shiny: false };
    const next = Object.assign({}, rewards);
    if (pick.shiny) next.shiny = list(rewards.shiny).concat(pick.item.id);
    else next.stickers = list(rewards.stickers).concat(pick.item.id);
    return { rewards: next, sticker: pick.item, shiny: pick.shiny };
  }

  // The sticker waiting to be stuck, plain ones first, in page order.
  function waiting(data, rewards) {
    const owned = new Set(list(rewards.stickers));
    const stuck = new Set(list(rewards.stuck));
    const plain = data.stickers.find((item) => owned.has(item.id) && !stuck.has(item.id));
    if (plain) return { item: plain, shiny: false };
    const shiny = new Set(list(rewards.shiny));
    const shinyStuck = new Set(list(rewards.shinyStuck));
    const glow = data.stickers.find((item) => shiny.has(item.id) && !shinyStuck.has(item.id));
    return glow ? { item: glow, shiny: true } : null;
  }

  function waitingCount(data, rewards) {
    const stuck = new Set(list(rewards.stuck));
    const shinyStuck = new Set(list(rewards.shinyStuck));
    const ids = new Set(data.stickers.map((item) => item.id));
    const plain = new Set(list(rewards.stickers).filter((id) => ids.has(id) && !stuck.has(id)));
    const glow = new Set(list(rewards.shiny).filter((id) => ids.has(id) && !shinyStuck.has(id)));
    return plain.size + glow.size;
  }

  // Stick the waiting sticker. pageDone is the page that this sticker filled, if its coins are
  // not given yet; the caller gives the coins (PAGE_COINS).
  function stick(data, rewards) {
    const wait = waiting(data, rewards);
    if (!wait) return { rewards, sticker: null };
    const next = Object.assign({}, rewards);
    const key = wait.shiny ? "shinyStuck" : "stuck";
    next[key] = list(rewards[key]).concat(wait.item.id);
    const page = data.stickerPages.find((row) => row.id === wait.item.page);
    const paid = list(rewards.stickerPages);
    const mark = wait.shiny ? `${page.id}*` : page.id;
    let pageDone = null;
    if (page && pageFull(page, new Set(next[key])) && !paid.includes(mark)) {
      next.stickerPages = paid.concat(mark);
      pageDone = page;
    }
    const allDone = !wait.shiny && data.stickers.every((item) => new Set(next.stuck).has(item.id));
    return { rewards: next, sticker: wait.item, shiny: wait.shiny, pageDone, allDone };
  }

  // A page can be looked at once the page before it is full (the first page always).
  function pageOpen(data, rewards, index) {
    if (index <= 0) return true;
    const before = data.stickerPages[index - 1];
    return Boolean(before) && pageFull(before, new Set(list(rewards.stuck)));
  }

  // The page the book opens on: the waiting sticker's page, or else the first page not full.
  function startPage(data, rewards) {
    const wait = waiting(data, rewards);
    if (wait) return data.stickerPages.findIndex((page) => page.id === wait.item.page);
    const stuck = new Set(list(rewards.stuck));
    const open = data.stickerPages.findIndex((page) => !pageFull(page, stuck));
    return open < 0 ? 0 : open;
  }

  function pageCount(page, rewards) {
    const stuck = new Set(list(rewards.stuck));
    return page.ids.filter((id) => stuck.has(id)).length;
  }

  function allLines() {
    return Object.values(lines);
  }

  return {
    PAGE_COINS,
    lines,
    allLines,
    nextSticker,
    earn,
    waiting,
    waitingCount,
    stick,
    pageOpen,
    startPage,
    pageCount,
  };
});
