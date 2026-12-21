# pjh-eric.github.io

遊戲小小島根網站 https://pjh-eric.github.io/ 。

這個 repo 只負責根目錄：封面首頁、`robots.txt`、`sitemap.xml`、`404.html`、IndexNow 金鑰檔，以及 IndexNow 更新通知。
遊戲大廳（`/game-lobby/`）與各款遊戲（`/<遊戲id>/`）由各自的 repo 佈署，不在這裡。

## AdSense 廣告

- 根網站發布 `ads.txt` 與隱私權／網站資訊頁。遊戲大廳使用自己的手動廣告單元。
- 各遊戲在正式網站載入共用的 `/game-menu-ads.js`。它只會在明確列出的首頁選單中建立單一頁底版位，離開選單立即移除。每次開啟頁面最多送出一次廣告請求，並與選單控制項保持至少 150px 的距離。
- 描描寫字本不載入廣告程式，且不列入共用廣告允許清單。新增遊戲須先確認主選單的選擇器、遊玩路由及三種螢幕尺寸，再加入允許清單。
- GitHub Actions 的 Repository variable `ADSENSE_GAME_AD_SLOT` 設定各遊戲共用的廣告單元 ID。留空時不會載入任何 Google 廣告程式。AdSense 後台須保持自動廣告及自動最佳化停用。正式廣告由 Google 核准網站後放送。

## 結構
- `apps/site/`：根網站原始檔（`scripts/build.js` 建置、`tests/build.js` 驗證、`assets/` 圖片與樣式、`seo.config.json`、`indexnow.json`）
- `scripts/indexnow.cjs`：掃描公開網址的 sitemap，把有變更的網址通知 IndexNow
- `.github/workflows/pages.yml`：push 到 main、每日排程或手動執行時，測試後建置 `apps/site/dist/` 並佈署到 GitHub Pages
- `.github/workflows/indexnow.yml`：佈署成功後及每日排程送出 IndexNow 通知

## 指令
需要 Node.js 24 以上，沒有套件相依。

```
npm test        # 根網站與 IndexNow 測試
npm run build   # 從線上大廳讀取遊戲清單，產生 apps/site/dist/
```
