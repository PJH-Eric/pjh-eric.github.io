# pjh-eric.github.io

遊戲小小島根網站 https://pjh-eric.github.io/ 。

這個 repo 只負責根目錄：封面首頁、`robots.txt`、`sitemap.xml`、`404.html`、IndexNow 金鑰檔，以及 IndexNow 更新通知。
遊戲大廳（`/game-lobby/`）與各款遊戲（`/<遊戲id>/`）由各自的 repo 佈署，不在這裡。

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
