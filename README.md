# 波波說話小練習

給 4 到 6 歲孩子在家練習說話的網頁，用手機打開就能玩：<https://jj-grace.github.io/Children-speaking-practice/>

這是在家玩的練習，不能代替專業評估。

## 預覽

麥克風要在 `localhost` 或 https 才能用，所以不要直接點開檔案。在這個資料夾執行，再打開 <http://127.0.0.1:8765>：

```bash
python3 -m http.server 8765
```

## 檢查

```bash
node --test tests/*.test.js
```

`tests/*-walk.cjs` 用模擬的手機把一個單元走一遍，例如 `node tests/math-walk.cjs`。要先裝 `npm install --prefix /tmp/jsd jsdom@24`，用法寫在每個檔案最上面。模擬的手機沒有真的麥克風和聲音，這兩樣要在 iPhone 上試。

## 上線

合併到 `main` 就會自動上線（`.github/workflows/pages.yml`），同時替 js 和 css 蓋上版本號。開著的頁面回到首頁時會自己換成新版（`js/update-check.js`）。

- 要改資料庫時，先更新資料庫，再上線 app。
- 進度存在手機裡，跟著網址走。換網址以前，每支手機要先打開家庭同步。

## 檔案在哪裡

沒有打包工具，`index.html` 直接載入 `js/` 和 `css/`。畫面和流程在 `js/app.js`，各單元的題目和規則在自己的檔案，做法寫在檔案最上面的註解。

| 單元 | 檔案 |
| --- | --- |
| 小朋友的圖示、第一次設定的圖 | `js/faces.js`、`js/setup-art.js` |
| 說話練習 | `js/daily.js`、`js/data.js`、`js/judge.js`，題目 `scripts/make_batch*.js`，找出來 `js/find.js` |
| 故事 | `content/*-stories.json`、`js/story-talk.js` |
| 小遊戲 | `js/word-games.js`、`js/moles.js`、胡說機 `js/silly.js`（流程 `js/silly-play.js`，圖 `js/silly-scene.js`、`js/silly-art.js`） |
| 認識注音、描注音、選聲調、蓋房子、挑食怪獸、走到哪算哪 | `js/zhuyin.js`、`js/zy-look.js`（簡單看形狀的題型）、`js/zy-pond.js`（走迷宮，流程 `js/zy-pond-play.js`，圖 `js/zy-pond-art.js`）、`js/link.js`（連連看，流程 `js/link-play.js`，圖 `js/link-art.js`）、`js/trace.js`（注音、英文字母和數字的筆順，手指的規則）、`js/zy-tone.js`（選聲調，畫面和流程 `js/zy-tone-play.js`）、`js/zy-house.js`（五種大樓的圖：`js/house-art.js`、`js/house-kinds.js`）、`js/zy-monster.js`（挑食怪獸）、`js/zy-road.js`（走到哪算哪，流程 `js/zy-road-play.js`，圖 `js/zy-road-art.js`） |
| 學英文、描字母、疊東西、做小怪獸和變身泡泡機 | `js/english.js`、`js/trace.js`、`js/stack.js`、`js/stack-monster.js`（圖：`js/stack-art.js`、`js/stack-zoo.js`、`js/stack-monster-art.js`）、`js/bubble.js`（變身泡泡機，流程 `js/bubble-play.js`，圖 `js/bubble-art.js`）、`js/link.js`（大小寫連連看，和認識注音共用） |
| 學台語、夜市小老闆、動物疊羅漢 | `js/taigi.js`、`js/taigi-market.js`（夜市小老闆）、`js/taigi-tower.js`（動物疊羅漢，規則和圖和學英文共用）、`js/taigi-games.js`（遊戲哪一輪出現） |
| 學數學、描數字 | `js/math*.js`、`js/logic*.js`、`js/trace.js`、`js/trace-judge.js`（描寫系列在困難自己寫，判斷筆順） |
| 小小探險家、寵物救援隊 | `js/explore*.js`、`js/explore-parts/`（寵物救援隊是 `rescue.js`），每題的來源和題目表在 `scripts/question-table/` |
| 寵物、商店、收藏 | `js/pets.js`、`js/friends.js`（寵物圖鑑，名單和加新夥伴的步驟在 [docs/pet-guide.md](docs/pet-guide.md)）、`js/eggs.js`、`js/gifts.js`、`js/wear.js`、`js/wear-art.js`、`js/places.js`、`js/furniture-art.js`（買的佈置，圖在 `img/furniture/`） |
| 扭蛋、玩具 | `js/capsule.js`、`js/toys.js`、`js/capsule-machine.js`、`js/toy-play.js` |
| 眼睛休息、每天玩多久 | `js/play-time.js`、`js/play-time-art.js` |
| iPad 放大、橫放左右兩欄 | `js/big-screen.js`、`css/big-screen.css` |
| 每日集章、換一個玩、單元睡覺 | `js/day-stamps.js`、`js/nap-art.js` |
| 聲音和麥克風 | `js/speech.js`、`js/chimes.js`；哪個單元用哪個聲音在 `js/voices.js` 和 [docs/voices.md](docs/voices.md) |

圖由 `scripts/*_art*.py` 畫，放在 `img/`。佈置由 `scripts/furniture_art/` 畫，怎麼重畫一樣寫在 `kit.py` 最上面。2026-12-28 之後的故事由 `scripts/story_paint/` 畫，怎麼重畫寫在 `paint.py` 最上面。
也可以叫 Gemini 畫：`scripts/gemini-art/` 放清單，在 GitHub 的 Actions 手動執行，先測金鑰（不花錢），選 draw 才畫，每張要付費；畫好的在 `gemini-drawings` 分支，先看過才放進 `img/`。

想題目、找漏洞可以問免費的 Gemini：在 Actions 手動執行 Ask Gemini in words，回答在 `gemini-answers` 分支。問題和回答都是公開的，不放小朋友的聲音、紀錄和名字。

也可以叫 Claude 把現有的題目看一遍（要花 API 的錢）：在 Actions 手動執行 Review the questions with Claude，先選 dry 估價，再選 trial 試 20 題，最後才 full。unit 可以只選一個單元（例如 explore 是小小探險家），估起來會超過 cap 的就不送。它只列出值得看的題目，不會改題目，清單在 `question-review` 分支，也是公開的。執行中斷就按 Re-run failed jobs，問過的不會再付一次。圖也可以檢查：Show the pictures to Claude 不給答案，請 Claude 說 `img/zhuyin` 的每張圖像什麼，再和 app 的詞比（`scripts/picture-review/`）。還沒上線的新題也能先審：把題目寫成 `new-questions.json`（`[{ "id": "new:clock-easy", "text": "…" }]`）放在一個分支，unit 選 new，from 填那個分支。說明在 `scripts/question-review/review.cjs` 最上面，審題的標準在同一個資料夾的 `rules.md`。

## 加題目和錄音

1. 改題目。說話練習改完要執行那支 `scripts/make_batch*.js`；故事改完要執行 `scripts/bundle_listen_stories.js` 或 `scripts/bundle_picture_stories.js`。
2. 補錄音。新故事用另一個聲音，照 [docs/voices.md](docs/voices.md) 錄；其他單元都用曉臻，語速 −3%，下面的程式只會錄還沒有的句子。需要 `ffmpeg` 和 Python 套件 `edge-tts`、`numpy`、`praat-parselmouth`：

   ```bash
   node scripts/inventory.js > /tmp/bobo-lines.json
   python3 scripts/generate_audio.py /tmp/bobo-lines.json
   ```

3. 語音念錯的字，在 `generate_audio.py` 的 `READ_AS` 換成同音字，畫面不變。
4. 執行上面的檢查。大部分單元少了錄音會不通過。

上線時，有些題目的錄音會自動合成一個檔，專案裡不變，見 [docs/packs.md](docs/packs.md)。

容易漏掉的事和新單元要加的地方，見 [docs/new-questions.md](docs/new-questions.md)。

## 資料和隱私

- **錄音：** 不保存孩子的聲音。手機不能自己辨識時，那一句可能送到 Apple 或 Google 轉成文字。
- **家庭同步**（`js/sync.js`）：同一組家庭碼的手機共用進度。資料先用家庭碼加密才上傳，伺服器看不到內容。拿到家庭碼的人就能看和改，所以只給家人。
- **玩了多久**：每天玩的秒數跟進度放在一起，同一組家庭碼的手機會加起來，只留幾天。
- **匿名使用統計**（`js/analytics.js`）：預設打開，家長可以關。只送隨機編號、日期、各單元做了幾題，和每題做過、第一次就答對的次數，不送名字和說的話。
- **資料庫**：Supabase，結構和權限在 `supabase/migrations/`。網頁不能直接讀表，只能呼叫裡面的函式。使用人數看 `analytics.usage_daily`，題目夠不夠看 `analytics.coverage`，常答錯的看 `analytics.missed_questions`。

## 出處和授權

- 台語錄音來自教育部《[臺灣台語常用詞辭典](https://sutian.moe.edu.tw)》，授權是[創用CC 姓名標示-禁止改作 3.0 臺灣](https://creativecommons.org/licenses/by-nd/3.0/tw/)。檔案不能剪、不能調音量，app 裡的出處也要留著（`audio/taigi/README.md`）。
- 發音練習參考的研究和衛教資料，見 [docs/articulation-sources.md](docs/articulation-sources.md)。
