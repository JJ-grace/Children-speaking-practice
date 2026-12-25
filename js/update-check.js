// Keeps an open page on the newest version.
//
// GitHub Pages lets phones keep index.html, js and css for a while, and Safari on iPhone
// also keeps the page itself alive in its tab for hours. So after a deploy the phone could
// go on showing the old home screen. The deploy step (.github/workflows/pages.yml) writes
// the commit into <meta name="app-build">, adds ?v=<commit> to every js/css address and
// writes version.json. This file asks version.json (never from cache) when the page opens
// and whenever it comes back to the screen. If a newer build is out, it opens the page
// again at index.html?v=<new build>: a new address, so neither Safari nor the CDN can hand
// back the old copy. Progress lives in localStorage, which a reload keeps.
//
// It only reloads on the who / home screens (and once the day's play is over, js/play-time.js), so a child in the middle of a lesson is never
// interrupted; the next time the page is opened or comes back on home, it catches up.
// While the page is opened from the repository (build "dev"), it does nothing.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.update = api;
  if (typeof document !== "undefined" && typeof window !== "undefined" && !(typeof module === "object" && module.exports)) {
    api.start(window);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const SAFE_SCREENS = ["who", "home", "hello", "bye"];
  const TRIED_KEY = "bobo.update.tried";

  function currentBuild(doc) {
    const meta = doc && doc.querySelector && doc.querySelector('meta[name="app-build"]');
    return (meta && meta.getAttribute("content")) || "dev";
  }

  // What to do once version.json has answered.
  //   running: the build this page was made from; latest: version.json's build;
  //   tried: the build a reload was already made for in this tab (so a CDN that still
  //   serves the old index.html cannot make the page reload over and over).
  function decide(running, latest, tried) {
    if (!running || running === "dev") return "stay";
    if (!latest || typeof latest !== "string" || !/^[0-9a-f]{7,40}$/i.test(latest)) return "stay";
    if (latest === running) return "stay";
    if (tried === latest) return "stay";
    return "reload";
  }

  // The same page at a new address. The family code and every other setting live in
  // localStorage, not in the address, so only v is changed.
  function freshUrl(href, latest) {
    const url = new URL(href);
    url.searchParams.set("v", latest);
    url.hash = "";
    return url.toString();
  }

  function onSafeScreen(doc) {
    return SAFE_SCREENS.some((name) => doc.querySelector(`[data-screen="${name}"]`))
      || !doc.querySelector("[data-screen]");
  }

  function start(win) {
    const doc = win.document;
    const running = currentBuild(doc);
    if (running === "dev" || typeof win.fetch !== "function") return;
    let busy = false;
    let lastCheck = 0;

    function check(force) {
      const now = Date.now();
      if (busy || (!force && now - lastCheck < 60000)) return;
      busy = true;
      lastCheck = now;
      win.fetch(`version.json?t=${now}`, { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : null))
        .then((json) => {
          let tried = null;
          try { tried = win.sessionStorage.getItem(TRIED_KEY); } catch (err) { tried = null; }
          const latest = json && json.build;
          if (decide(running, latest, tried) !== "reload") return;
          if (!onSafeScreen(doc)) return;
          try { win.sessionStorage.setItem(TRIED_KEY, latest); } catch (err) { /* private mode: no loop guard needed beyond the address */ }
          win.location.replace(freshUrl(win.location.href, latest));
        })
        .catch(() => {})
        .then(() => { busy = false; });
    }

    check(true);
    doc.addEventListener("visibilitychange", () => {
      if (doc.visibilityState === "visible") check(false);
    });
    win.addEventListener("pageshow", (event) => {
      if (event && event.persisted) check(true);
    });
  }

  return { decide, freshUrl, currentBuild, start, SAFE_SCREENS };
});
