發現 1 個真實問題（已刪除的函式仍被呼叫導致崩潰）：

### 呼叫已被刪除的函式導致 Crash（`ReferenceError: collLine is not defined`）

- **檔案**：`js/app.js`
- **行號**：約 7976 行（`openCollection` 函式內，原定義於第 7964–7967 行被刪除）
- **問題說明**：
  在本次 PR 中，原本位於 `collDress()` 下方的 `collLine(tab)` 函式被刪除：
  ```javascript
  -  function collLine(tab) {
  -    if (tab === "dress") return petsApi.lines.collDress;
  -    return eggsApi.hatchOpen(S.rewards) ? eggsApi.lines.album : petsApi.lines.collPets;
  -  }
  ```
  但緊接著的 `openCollection(tab)` 未被修改，其內部仍然在進入收藏頁面時執行：
  ```javascript
  speech.speak(collLine(S.collTab));
  ```
  這會直接拋出 `ReferenceError: collLine is not defined`，導致語音播報中斷並觸發未捕捉異常。
- **重現方式**：
  1. 在首頁點擊「收藏」按鈕（`data-act="collection"`），或在收藏頁切換「打扮」/「寵物」分頁（`data-act="coll-tab"`）。
  2. 觸發 `openCollection()`。
  3. 控制台報錯 `Uncaught ReferenceError: collLine is not defined`，切換分頁語音無法播放。

---

其餘項目檢查（沒有發現其他問題）：
- **衣服穿脫與更換**：`wearApi.tap` / `wearThing` 切換 slots 與重複點擊脫下均正常運作。
- **遺失或重複獲得**：舊裝備 1:1 轉換對照表（`wear.OLD`）覆蓋完整；扭蛋機與寶盒判定已持有皆正確排除或退金幣。
- **跨版本同步（Sync）**：`wear` 採用 `rmap` 獨立路徑合併，舊版不具備 `wear` 欄位時不會覆蓋新版穿戴狀態，且舊飾品轉換保留。
- **金幣扣除**：轉扭蛋扣 20、重複退 8 邏輯與原有行為一致。
