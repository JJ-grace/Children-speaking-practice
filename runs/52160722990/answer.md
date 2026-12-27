1. 
**哪一段**：`capsule.js` 第 3 行模組載入處，在定義 `root.BOBO` 前直接取用 `root.BOBO.wear` 與 `root.BOBO.toys`。  
**怎麼重現**：若 HTML 載入順序將 `capsule.js` 排在前面或獨立載入，會因 `root.BOBO` 為 `undefined` 直接噴 `TypeError` 當掉。

2.（不確定）  
**哪一段**：`capsule.js` 第 192 行 `haveIds`，使用 `...wear.owned(rewards)` 合併已擁有清單。  
**怎麼重現**：若 `wear.owned` 如同 `toys.owned` 回傳的是道具物件陣列而非 ID 字串，`Set` 會存入物件導致 `have.has(item.id)` 比對字串失敗，讓小孩抽到已擁有的重複外觀。

3. 
**哪一段**：`capsule.js` 第 180 行 `tapFurniture`，未防護 `rewards` 為空值即直接存取 `rewards.furniture`。  
**怎麼重現**：傳入 `null` 或 `undefined` 的存檔狀態並點擊預設開放的房間家具（如 `f-wall-dots`），通過 `roomOpen` 後便會拋出 `TypeError` 當掉。

4. 
**哪一段**：`capsule.js` 第 170 行 `spend`，未像其他查詢函式做空值防護便直接讀取 `rewards.coins`。  
**怎麼重現**：在存檔尚未載入或為空（`rewards` 為 `undefined`）時呼叫 `spend`、`openRoom` 或 `turn`，會因無法讀取屬性直接崩潰。
