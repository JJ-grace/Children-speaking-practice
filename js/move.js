(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.move = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 搬家提示: the notice on the old address once the app has a new one.
  //
  // OFF until `on` is true AND newAddress is filled in. Until then target() is "" everywhere and
  // nothing of this file is ever on a screen. The same files are served at both addresses, so the
  // notice also asks where it is: it only shows on the old one.
  //
  // Progress lives in the phone per address, and on iPhone the app on the home screen and Safari
  // each have their own, so a link cannot carry it: the 家庭碼 does. The parent copies it here and
  // pastes it in the new app. The code is never put in a link: an address stays in the browser's
  // history, can be sent on by mistake, and anyone could make one that joins a child to another
  // family. Both addresses keep syncing with the same code, so playing on at the old one for a
  // while loses nothing.
  const SETTINGS = {
    on: false,
    newAddress: "", // "https://…/", filled in on moving day
    oldHosts: ["jj-grace.github.io"],
  };
  const ROUTES = ["home", "who", "welcome", "parent"];

  // The new address if the notice belongs on the page at `here`, else "".
  function target(settings, here) {
    if (!settings || settings.on !== true || !settings.newAddress) return "";
    let next;
    let now;
    try {
      next = new URL(settings.newAddress);
      now = new URL(here);
    } catch (err) { return ""; }
    const old = settings.oldHosts || [];
    if (next.protocol !== "https:" || next.username || next.password || next.search || next.hash) return "";
    if (!old.includes(now.host) || old.includes(next.host)) return "";
    return next.href;
  }

  // "https://example.com/" → "example.com", as a parent reads it.
  function shortName(address) {
    const url = new URL(address);
    return `${url.host}${url.pathname}`.replace(/\/$/, "");
  }

  // The strip on top of the first screens. A phone with no child yet has nothing to take along,
  // so there it is a plain link to the new address.
  function notice(address, route, tools) {
    if (!address || !ROUTES.includes(route)) return "";
    const { esc, icon } = tools;
    const picture = `<span class="newhome-pic" aria-hidden="true">${icon("home")}<i>➜</i>${icon("home")}</span>`;
    if (route === "welcome") {
      return `<a class="newhome-note" href="${esc(address)}">${picture}<span><b>我們搬家了</b><small>按這裡到 ${esc(shortName(address))}</small></span></a>`;
    }
    return `<button type="button" class="newhome-note" data-act="newhome">${picture}<span><b>我們搬家了</b><small>請爸爸媽媽按這裡</small></span></button>`;
  }

  // st: { code, ready, working, error, copied, kids: [{ avatar, name }] }
  function page(address, st, tools) {
    const { esc, icon } = tools;
    const place = esc(shortName(address));
    let first;
    if (st.working) {
      first = `<p role="status">正在把進度傳上去，請等一下…</p>`;
    } else if (st.error) {
      first = `<p class="banner" role="alert">${esc(st.error)}</p>
          <button type="button" class="btn btn-primary" data-act="newhome-code">再試一次</button>`;
    } else if (!st.code) {
      first = `<button type="button" class="btn btn-primary" data-act="newhome-code">產生家庭碼</button>`;
    } else {
      first = `<p class="family-code" data-family-code>${esc(st.code)}</p>
          <button type="button" class="btn btn-primary" data-act="newhome-copy">${st.copied ? "✓ 已複製" : "複製家庭碼"}</button>`;
    }
    const kids = (st.kids || []).map((kid) => `${esc(kid.avatar)} ${esc(kid.name)}`).join("、");
    return `
      <div data-screen="newhome" class="view">
        <h1>我們搬家了</h1>
        <p class="lead">新網址是 <strong>${place}</strong>。用家庭碼就能把${kids ? ` ${kids} 的` : ""}進度帶過去。</p>
        <section class="card newhome-step"><h2>1. 複製家庭碼</h2>
          ${first}
          <p class="whisper">家庭碼像鑰匙，只給家人。</p>
        </section>
        <section class="card newhome-step"><h2>2. 打開新網址</h2>
          <a class="btn btn-ghost" href="${esc(address)}" target="_blank" rel="noopener noreferrer">${icon("home")}<span class="btn-label">打開 ${place}</span></a>
          <p>按「分享」，選「加入主畫面」，再從新的圖示打開。</p>
        </section>
        <section class="card newhome-step"><h2>3. 貼上家庭碼</h2>
          <p>在新的 app 按鑰匙「家裡別台已經在用」，貼上，按「加入」。</p>
        </section>
        <section class="card newhome-step"><h2>4. 刪掉舊的圖示</h2>
          <p>先看到小朋友和金幣都在，再刪。</p>
          <p class="whisper">每支手機、平板都要做一次。麥克風會再問一次，請按允許。</p>
        </section>
      </div>
    `;
  }

  // 匿名使用摘要 is switched per phone and address, so a 「關掉」 would be forgotten at the new one.
  // It goes along in each child's synced settings (meta.usageOff), written when the page above is
  // opened and read when a phone joins the family.
  function withOptOut(meta, off) {
    const old = meta && typeof meta === "object" ? meta : {};
    if (Boolean(old.usageOff) === Boolean(off)) return null; // nothing to write
    return Object.assign({}, old, { usageOff: Boolean(off) });
  }

  function optedOut(metas) {
    return (metas || []).some((meta) => Boolean(meta && meta.usageOff === true));
  }

  return { SETTINGS, ROUTES, target, shortName, notice, page, withOptOut, optedOut };
});
