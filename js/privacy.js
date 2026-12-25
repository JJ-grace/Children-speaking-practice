(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BOBO = root.BOBO || {};
  root.BOBO.privacy = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // 隱私和資料來源: the page for parents in 家長 → 設定. Short on purpose (TY: 「家長角落很多說明都太長了」).
  // Every line says what the code does. When one of these files changes what is kept or sent,
  // change the line here too:
  //   js/history.js (how long), js/sync.js (what goes up, encrypted), js/analytics.js (the daily
  //   summary), js/speech.js (the microphone).
  //
  // Who to write to. Empty = the line is not shown. Before the app is shared publicly TY decides
  // which name and address go here.
  const CONTACT = "";
  const DAYS = 7;
  const LEAST = 60;

  const LINKS = {
    taigi: "https://sutian.moe.edu.tw/",
    licence: "https://creativecommons.org/licenses/by-nd/3.0/tw/",
    zhuyin: "https://dict.concised.moe.edu.tw/",
  };

  const link = (href, words) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${words}</a>`;

  // The card in 設定: the shortest version, the switch of the summary, and the way to the page.
  function card(on) {
    return `
      <section class="card" style="padding:14px" data-screen="consent">
        <h2>隱私</h2>
        <p>沒有帳號，沒有廣告，不錄音存檔。</p>
        <p><strong>匿名使用摘要：</strong>每天送一筆各單元做了幾題，看不出是誰，用來知道有多少小朋友在用。預設打開。</p>
        <button type="button" class="chip ${on ? "on" : ""}" data-act="analytics-toggle">${on ? "已打開，點一下關掉" : "已關掉，點一下打開"}</button>
        <button type="button" class="btn btn-ghost" data-act="privacy">看記錄了什麼、資料來源</button>
      </section>
    `;
  }

  function page(contact, esc) {
    const box = (title, lines) => `<section class="card privacy-box"><h2>${title}</h2>${lines.map((line) => `<p>${line}</p>`).join("")}</section>`;
    return `
      <div data-screen="privacy" class="view">
        <h1>隱私和資料來源</h1>
        ${box("存在這支手機", [
          "小朋友的名字（建議用小名）、金幣、貼紙、學過什麼、設定。",
          `練習紀錄（題目、手機聽到的字、結果）留最近 ${DAYS} 天，至少 ${LEAST} 筆。`,
          "想刪掉：「設定」裡的「清除這個小朋友的資料」。有開家庭同步的，連上網後伺服器上的也會清空。",
        ])}
        ${box("麥克風", [
          "輪到孩子說的時候才聽。這個 app 不錄音、不存聲音。",
          "聲音轉成文字是手機的功能。手機自己做不到時，那一句可能會送到 Apple 或 Google，由他們依自己的規定處理。",
        ])}
        ${box("家庭同步（打開才有）", [
          "資料先用你的家庭碼加密，才存到伺服器。沒有家庭碼的人看不到內容，我們也看不到。",
          "停止同步後，加密的那份還會留在伺服器。",
        ])}
        ${box("匿名使用摘要（可以關掉）", [
          "<strong>會送：</strong>每天一筆，日期、版本、各單元做了幾題，和看不出是誰的編號（同一組家庭碼算一家）。",
          "<strong>不送：</strong>名字、孩子說的話、錄音、哪一題、幾點練。",
          "目前沒有設自動刪除的期限。",
        ])}
        ${box("伺服器", [
          "家庭同步和摘要存在日本東京的 Supabase。和一般網站一樣，放網站和資料的公司會看到連線的 IP 位址。沒有放別家的廣告或追蹤程式。",
        ])}
        ${box("資料來源", [
          `台語錄音：教育部${link(LINKS.taigi, "《臺灣台語常用詞辭典》")}，${link(LINKS.licence, "CC BY-ND 3.0 臺灣")}，沒有改過。`,
          `注音參考：教育部${link(LINKS.zhuyin, "《國語辭典簡編本》")}。`,
        ])}
        ${contact ? box("有問題", [`請寫信到 ${esc(contact)}。`]) : ""}
        <button type="button" class="btn btn-ghost" data-act="parent">回家長</button>
      </div>
    `;
  }

  return { CONTACT, DAYS, LEAST, LINKS, card, page };
});
