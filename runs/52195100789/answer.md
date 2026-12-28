找到 3 個問題：

1. **開了減少動態效果時，沒有 0.75 秒光亮等待，也沒鎖按鈕 1 秒（連按防護失效）**
   因為 `state.still` 為 `true` 時不會啟動 `requestAnimationFrame`，`go("lit")` 裡的 `if (state.still) draw(9, 0)` 會立刻觸發 `t > GLOW` 直接呼叫 `go("open")`，而且 `go("open")` 刻意用 `if (!state.still)` 跳過禁用按鈕。重現方式：開啟系統「減少動態效果」後轉扭蛋，按一下扭蛋就會瞬間打開且下方按鈕立即可按，連按兩下時第二下可能會直接誤觸按鈕（跳走或再花金幣）。

2. **在發光中（`lit`）離開、開了減少動態效果再回來，狀態會停在 `lit` 且不發聲**
   `mount()` 復原狀態時在 `quiet = true` 的區間呼叫 `go("lit")`，當 `state.still` 為 `true` 時它會同步執行 `draw(9, 0)` 跳進 `go("open")`，導致 `if (on && on.opened && !quiet) on.opened()` 被跳過。重現方式：未開減少動態效果時按扭蛋，在 0.75 秒內離開並開啟減少動態效果後回到扭蛋頁，畫面會直接打開但 `S.capsule.phase` 仍停在 `"lit"`、音效與語音都不會播放。

3. **不確定：在發光中（`lit`）離開頁面，若未呼叫 `stop()` 且 `stage` 仍在 DOM 上，0.75 秒後會在別頁自己開獎出聲**
   由於未附上 `js/app.js` 的切頁程式，若離開扭蛋頁只是隱藏畫面（`stage.isConnected` 仍為 `true`）而沒有呼叫 `capShow.stop()`，動畫迴圈仍會在背景跑到 `t > GLOW` 並觸發 `capOpened()`。重現方式：按一下扭蛋後在 0.75 秒內立刻切回首頁，聽看看其他頁面會不會突然播放開獎音效與「你拿到…了！」。
