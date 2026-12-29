// iPad: the whole app as large as the screen allows (TY, 2026-12-30: 「用iPad畫面無法展到全螢幕」). A phone never
// gets past the first lines of start() and keeps css/*.css as written.
//
// The page is drawn for a phone about 480px wide and enlarged as a whole with css zoom on <body>, so pictures, words and
// buttons keep their proportions, also the ones that js/*.js places in px. Safari does not enlarge rem, svh, dvh and vw
// with it, so here the css files are read once more with those written in px (--vh, --vw), and the heights in
// @media multiplied. New css needs nothing special.
//
// Lying on its side an iPad has little height, so css/big-screen.css puts the picture of a question on the left and
// its answers on the right (html.two, set by page()); those pages are enlarged more.
//
// js that compares places on the page with a finger, or puts something at the place of something else, asks
// seen(el) or place(el) here instead of getBoundingClientRect().
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else {
    root.BOBO = root.BOBO || {};
    root.BOBO.big = api;
    if (typeof window !== "undefined" && typeof document !== "undefined") api.start(window);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const WIDE = 480; // #app on a phone
  const HIGH = 690; // a little more than an iPhone 15 has between Safari's bars, so what fits there fits here
  const HIGH_LYING = 650; // under 620px css/app.css makes things smaller for an iPhone SE
  const SIDE_WIDE = 740; // two columns, each like a small phone
  const SIDE_HIGH = 480;
  const PAGE_HIGH = 680; // what stands in the two columns is as high as on a phone of this height
  const REM = 17; // html { font-size } in css/app.css

  // How much larger, for a window of this size: k the usual pages, side the ones with two columns (0: none).
  function scaleOf(wide, high) {
    // A phone on its side, a narrow window beside another app, a phone.
    if (wide < 540 || high < 540) return { k: 1, side: 0 };
    const k = Math.max(1, Math.min(wide / WIDE, high / (wide > high ? HIGH_LYING : HIGH)));
    const side = Math.min(wide / SIDE_WIDE, high / SIDE_HIGH);
    return { k, side: wide > high && side > k * 1.05 ? side : 0 };
  }

  function rewrite(css, k) {
    const px = (n) => `${Number(n.toFixed(3))}px`;
    return css.replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/@media[^{]*/g, (rule) => rule.replace(/(\d*\.?\d+)px/g, (_, n) => px(n * k)))
      .replace(/(\d*\.?\d+)(svh|dvh|vw|rem)\b/g, (_, n, unit) => (unit === "rem" ? px(n * REM) : `calc(${n} * var(--${unit === "vw" ? "vw" : "vh"}))`));
  }

  let win = null;
  let on = false;
  let beside = false; // the window has room for two columns

  // Home and every question, but not the page at the end of a round.
  const TWO = /^(home|item|listen-story|game|[a-z]+-play)$/;
  // 「哪一個和上面的一模一樣？」: its picture has to stay above.
  const ONE = ["same"];
  // The page was drawn again: one column or two.
  function page(app) {
    const view = app.querySelector(".view[data-screen]");
    win.document.documentElement.classList.toggle("two", beside && Boolean(view) && TWO.test(view.dataset.screen) && view.dataset.phase !== "done" && !ONE.includes(view.dataset.step));
  }

  // The whole enlargement of the page now: 1 on a phone.
  const zoomNow = () => (on ? parseFloat(win.getComputedStyle(win.document.body).zoom) || 1 : 1);
  // Older Safari gives the places on a zoomed page as if it were not zoomed.
  function rectOf(el, to) {
    const r = el.getBoundingClientRect();
    if (!on) return r;
    const { body, documentElement } = win.document;
    const k = zoomNow();
    const plain = body.getBoundingClientRect().width < documentElement.clientWidth * (1 + 1 / k) / 2;
    const f = (plain ? k : 1) / (to === "page" ? k : 1);
    return { left: r.left * f, top: r.top * f, width: r.width * f, height: r.height * f };
  }
  // Where el is on the glass, as clientX and clientY of a finger.
  const seen = (el) => rectOf(el, "glass");
  // Where el is in the px of the page, for style.left and style.top of something fixed.
  const place = (el) => rectOf(el, "page");

  function start(w) {
    win = w;
    const { document } = w;
    const html = document.documentElement;
    if (!w.CSS || !w.CSS.supports || !w.CSS.supports("height", "1svh") || !w.CSS.supports("zoom", "2")) return;
    const probe = document.createElement("i");
    probe.style.cssText = "position:absolute;visibility:hidden;width:0;height:100svh";
    // svh: the height that Safari leaves between its bars.
    const size = () => {
      html.appendChild(probe);
      const high = probe.getBoundingClientRect().height || w.innerHeight;
      probe.remove();
      return [html.clientWidth || w.innerWidth, high];
    };
    let sheets = null;
    let last = "";
    // At once, before anything is drawn; the files are already here for the <link>s.
    const read = () => [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => {
      const ask = new w.XMLHttpRequest();
      ask.open("GET", link.href, false);
      ask.send();
      if (ask.status !== 200) throw new Error(link.href);
      const style = document.createElement("style");
      link.after(style);
      return { link, style, css: ask.responseText.replace(/url\(\.\.\//g, "url(") };
    });
    const fit = () => {
      const [wide, high] = size();
      const { k, side } = scaleOf(wide, high);
      if ((k > 1 || side) && !sheets) {
        try { sheets = read(); } catch (error) { return; } // stays as large as a phone
      }
      if (!sheets) return;
      const set = (name, value) => html.style.setProperty(name, value);
      set("--k", k.toFixed(4));
      set("--vh1", `${(high / k / 100).toFixed(4)}px`);
      set("--vw1", `${(wide / k / 100).toFixed(4)}px`);
      if (side) {
        set("--k2", side.toFixed(4));
        set("--vh2", `${((high / side / SIDE_HIGH) * PAGE_HIGH / 100).toFixed(4)}px`);
        set("--vw2", `${(wide / side / 200).toFixed(4)}px`);
        set("--high", `${(high / side).toFixed(2)}px`);
      }
      on = k > 1 || side > 0;
      beside = side > 0;
      html.classList.toggle("big", on);
      const app = document.getElementById("app");
      if (app) page(app);
      const now = on ? String(k) : "";
      if (now === last) return;
      last = now;
      sheets.forEach(({ link, style, css }) => { link.disabled = on; style.textContent = on ? rewrite(css, k) : ""; });
    };
    fit();
    // Once more a little later: while an iPad turns, Safari may still give the old height.
    let soon = 0;
    w.addEventListener("resize", () => {
      fit();
      clearTimeout(soon);
      soon = setTimeout(() => {
        const before = html.style.cssText;
        fit();
        if (html.style.cssText !== before) w.dispatchEvent(new w.Event("resize"));
      }, 400);
    });
  }

  return { scaleOf, rewrite, start, page, seen, place, zoomNow };
});
