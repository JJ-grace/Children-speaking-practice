1. css/zy-kinds.css 第 74 行
在 iPhone Safari 播放火箭發射倒數時，因 WebKit 對 HTML 元素不支援 `paint-order: stroke fill`，16px 的 `-webkit-text-stroke` 會居中繪製並完全蓋過文字填色，導致倒數數字變成一團邊框色看不清數字。

2. js 第 1 行（hsOpen）
火箭飛行倒數或飛行中若直接開始新一輪（呼叫 `hsOpen`），因未呼叫 `hsShow.stop()` 清除定時器，新一輪作答中途會突然被舊計時器觸發播放音效與煙火。

3. js 第 61 行（hsFly）
低樓層火箭飛行至 11.3 秒著陸（`name === "land"`）時，`--hs-high` 被錯誤設為天頂高度 `1` 而非地面的 `0.12`，重現時火箭降落回地面但相機鏡頭卻停留在最高空。

4. js 第 66 行（hsFly）
在開啟減少動態效果（`hsStill()` 為 true）時直接 `return`，未設定 `hsShow` 亦未呼叫後續的 `hsFireworks`，導致火箭停在 `up` 且永遠不會觸發結算煙火。

5. js 第 33 行（hsResume）
不確定。若舊存檔缺少 `round.kind`，能否成功打開取決於未提供的 `houseApi.kindOf(undefined)` 是否能安全回退為預設的 `"house"`。
