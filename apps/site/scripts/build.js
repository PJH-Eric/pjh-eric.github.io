'use strict';

const fs = require('fs');
const path = require('path');
const ORIGIN = 'https://pjh-eric.github.io/';
const SUPPORT_URL = 'https://portaly.cc/pjh-eric/support';
const { key: indexNowKey } = require('../indexnow.json');
const SITE_NAME = '遊戲小小島';
const SHARE_IMAGE = {
  file: 'og-island-night.jpg',
  width: 1200,
  height: 630,
  alt: '遊戲小小島，月光下的海島遊戲廳'
};
const STANDALONE_GAMES = [
  {
    id: 'merge-zoo',
    launchUrl: ORIGIN + 'merge-zoo/',
    imageUrl: ORIGIN + 'merge-zoo/assets/images/cover.webp'
  }
];

const GUIDE_IDS = ['flip-match', 'sudoku', 'whack-a-mole', 'fruit-link', 'stair-kids', 'draw-guess', 'bomb-squad', 'pool-duel', 'curling-duel', 'reversi', 'amaze-go', 'maze-roll', 'house-stack', 'snake-3d', 'domino-push', 'guess-ab', 'angel-strategy', 'pipe-connect', 'trace-kids', 'schulte-table', 'dot-garden', 'checkers-3d', 'dice-stamp', 'fruit-slice', 'comet-crash', 'paint-turf'];
const root = path.join(__dirname, '..');
const esc = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function render(cfg, lobby, lobbyHref = cfg.lobbyUrl) {
  if (cfg.siteUrl !== ORIGIN || cfg.lobbyUrl !== ORIGIN + 'game-lobby/' ||
      !/^G-[A-Z0-9]+$/.test(cfg.gaMeasurementId) || !cfg.title || !cfg.description) throw new Error('根網站 SEO 設定不正確');
  if (!Array.isArray(lobby.games) || !lobby.games.length) throw new Error('games.json 沒有任何遊戲');
  const seen = new Set([cfg.siteUrl, cfg.lobbyUrl]);
  const ids = new Set();
  // 已列入大廳的獨立遊戲以大廳設定為準，不重複加入。
  const lobbyIds = new Set(lobby.games.map(game => game.id));
  const standaloneGames = STANDALONE_GAMES.filter(game => !lobbyIds.has(game.id));
  for (const game of lobby.games) {
    if (!/^[a-z0-9-]+$/.test(game.id) || game.launchUrl !== ORIGIN + game.id + '/' ||
        !game.title || !game.description || game.imageUrl !== game.launchUrl + 'assets/images/cover.webp' ||
        seen.has(game.launchUrl) || ids.has(game.id)) {
      throw new Error('遊戲設定不正確或重複：' + game.id);
    }
    seen.add(game.launchUrl); ids.add(game.id);
  }
  for (const game of standaloneGames) {
    if (!/^[a-z0-9-]+$/.test(game.id) || game.launchUrl !== ORIGIN + game.id + '/' ||
        !game.imageUrl.startsWith(game.launchUrl) || seen.has(game.launchUrl) || ids.has(game.id)) {
      throw new Error('獨立遊戲設定不正確或重複：' + game.id);
    }
    seen.add(game.launchUrl); ids.add(game.id);
  }
  const informationPages = ['about', 'privacy'];
  for (const page of informationPages) seen.add(cfg.siteUrl + page + '/');
  seen.add(cfg.siteUrl + 'guides/');
  for (const id of GUIDE_IDS) seen.add(cfg.siteUrl + 'guides/' + id + '/');
  const gameAdSlot = (process.env.ADSENSE_GAME_AD_SLOT || '').trim();
  if (gameAdSlot && !/^\d{10}$/.test(gameAdSlot)) throw new Error('ADSENSE_GAME_AD_SLOT 必須是 10 位數廣告單元 ID');
  const gameMenuAds = fs.readFileSync(path.join(root, 'assets', 'game-menu-ads.js'), 'utf8')
    .replace("/* ADSENSE_GAME_AD_SLOT */ ''", () => JSON.stringify(gameAdSlot));
  const verification = cfg.googleSiteVerification ? '<meta name="google-site-verification" content="' + esc(cfg.googleSiteVerification) + '">' : '';
  const sitemapUrls = [
    cfg.siteUrl + 'sitemap.xml',
    cfg.lobbyUrl + 'sitemap.xml',
    ...lobby.games.map(game => game.launchUrl + 'sitemap.xml'),
    ...standaloneGames.map(game => game.launchUrl + 'sitemap.xml')
  ];
  const shareUrl = cfg.siteUrl + SHARE_IMAGE.file;
  const siteId = cfg.siteUrl + '#website';
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': siteId,
        name: SITE_NAME,
        url: cfg.siteUrl,
        description: cfg.description,
        inLanguage: 'zh-Hant'
      },
      {
        '@type': 'WebPage',
        '@id': cfg.siteUrl + '#webpage',
        name: cfg.title,
        url: cfg.siteUrl,
        description: cfg.description,
        inLanguage: 'zh-Hant',
        isPartOf: { '@id': siteId },
        primaryImageOfPage: { '@type': 'ImageObject', url: shareUrl, width: SHARE_IMAGE.width, height: SHARE_IMAGE.height },
        significantLink: cfg.lobbyUrl
      }
    ]
  };
  const html = `<!doctype html>
<html lang="zh-Hant"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cfg.title)}</title><meta name="description" content="${esc(cfg.description)}">
${verification}<link rel="canonical" href="${esc(cfg.siteUrl)}"><meta name="robots" content="index, follow, max-image-preview:large">
<link rel="icon" type="image/png" sizes="96x96" href="./favicon-96.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="./favicon.svg">
<link rel="shortcut icon" href="./favicon.ico">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:locale" content="zh_TW">
<meta property="og:site_name" content="${esc(SITE_NAME)}">
<meta property="og:title" content="${esc(cfg.title)}"><meta property="og:description" content="${esc(cfg.description)}"><meta property="og:url" content="${esc(cfg.siteUrl)}">
<meta property="og:image" content="${esc(shareUrl)}">
<meta property="og:image:width" content="${SHARE_IMAGE.width}"><meta property="og:image:height" content="${SHARE_IMAGE.height}">
<meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="${esc(SHARE_IMAGE.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(cfg.title)}"><meta name="twitter:description" content="${esc(cfg.description)}">
<meta name="twitter:image" content="${esc(shareUrl)}"><meta name="twitter:image:alt" content="${esc(SHARE_IMAGE.alt)}">
<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>
<script>(function(){if(location.hostname!=="pjh-eric.github.io")return;window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${cfg.gaMeasurementId}',{game_id:'root',page_location:'${ORIGIN}'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${cfg.gaMeasurementId}';document.head.appendChild(s);})();</script>
<meta name="theme-color" content="#100b28">
<link rel="stylesheet" href="./home.css">
</head>
<body>
  <main class="cover">
    <img class="cover-art" src="./island-night.webp" width="1536" height="1024" alt="" fetchpriority="high">
    <div class="cover-copy">
      <h1>${esc(SITE_NAME)}</h1>
      <div class="cover-actions">
        <a class="lobby-link" href="${esc(lobbyHref)}">進入遊戲大廳 <span aria-hidden="true">→</span></a>
        <a class="support-link" href="${SUPPORT_URL}" aria-label="贊助遊戲小小島"><span aria-hidden="true">♥</span> 贊助</a>
      </div>
      <nav class="cover-information" aria-label="網站資訊">
        <a href="/guides/">遊戲玩法指南</a>
        <a href="/about/">關於小小島與聯絡我們</a>
        <a href="/privacy/">隱私權政策</a>
      </nav>
    </div>
  </main>
  <section class="site-content">
    <h2>遊戲小小島是什麼？</h2>
    <p>遊戲小小島是由 PJH-Eric 開發與維護的免費網頁遊戲網站，收錄益智解謎、反應操作、多人對戰與親子學習等二十多款小遊戲。所有遊戲都不用下載、不用註冊，手機、平板與電腦打開瀏覽器就能玩，適合通勤空檔放鬆、和朋友連線同樂，或陪孩子一起練習專注力與筆順。</p>
    <h2>有哪些遊戲類型？</h2>
    <p>喜歡動腦的玩家可以挑戰數獨小學堂、水管接通、箭頭解密與密碼鎖 1A2B，靠邏輯推理一步步解開謎題；想練反應與手速，有打地鼠大亂鬥、疊疊高樓、3D 貪吃蛇與水果切切樂；和朋友同樂則有你畫我猜、黑白棋、撞球對決、冰壺對決、顏料搶地盤等支援線上連線與觀戰的遊戲；親子同樂推薦描描寫字本練習注音與國字筆順，或用翻牌配對碰訓練記憶力。</p>
    <h2>怎麼開始玩？</h2>
    <p>點選「進入遊戲大廳」後，可以依分類或名稱搜尋遊戲，每款遊戲都有自己的遊玩頁面與難度選擇。第一次玩某款遊戲，建議先看<a href="/guides/">玩法指南</a>，每款都附操作方式、模式與難度說明、技巧提示與常見問題，看懂規則再上場更順手。部分遊戲提供幼幼班難度與每日挑戰，適合每天花幾分鐘動動腦。</p>
    <h2>常見問題</h2>
    <p><strong>需要下載或付費嗎？</strong>不用。遊戲小小島全部遊戲免費、免下載、免註冊，打開瀏覽器即可遊玩。</p>
    <p><strong>手機可以玩嗎？</strong>可以。遊戲支援手機、平板與電腦的觸控與滑鼠操作，建議使用最新版瀏覽器獲得最佳體驗。</p>
    <p><strong>可以和朋友一起玩嗎？</strong>多款遊戲支援線上開房間邀請朋友對戰或合作，部分還支援觀戰與聊天室。請勿在暱稱或聊天中填寫真實姓名等個人資料，家長建議陪同孩子使用多人功能。</p>
    <nav class="site-footer" aria-label="網站資訊">
      <a href="/game-lobby/">遊戲大廳</a>
      <a href="/guides/">遊戲玩法指南</a>
      <a href="/about/">關於小小島與聯絡我們</a>
      <a href="/privacy/">隱私權政策</a>
    </nav>
  </section>
</body></html>
`;
  return {
    'index.html': html,
    'about/index.html': fs.readFileSync(path.join(root, 'pages', 'about.html'), 'utf8'),
    'privacy/index.html': fs.readFileSync(path.join(root, 'pages', 'privacy.html'), 'utf8'),
    'guides/index.html': fs.readFileSync(path.join(root, 'pages', 'guides', 'index.html'), 'utf8'),
    ...Object.fromEntries(GUIDE_IDS.map(id => [
      'guides/' + id + '/index.html',
      fs.readFileSync(path.join(root, 'pages', 'guides', id + '.html'), 'utf8')
    ])),
    'ads.txt': fs.readFileSync(path.join(root, 'ads.txt'), 'utf8'),
    'game-menu-ads.js': gameMenuAds,
    'robots.txt': 'User-agent: *\nAllow: /\n\n' + sitemapUrls.map(url => 'Sitemap: ' + url).join('\n') + '\n',
    'sitemap.xml': '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      [...seen].map(url => '  <url><loc>' + esc(url) + '</loc></url>').join('\n') + '\n</urlset>\n',
    '404.html': '<!doctype html><html lang="zh-Hant"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>找不到這個頁面</title><h1>找不到這個頁面</h1><p><a href="' + esc(cfg.lobbyUrl) + '">回遊戲大廳</a></p></html>\n',
    [indexNowKey + '.txt']: indexNowKey + '\n',
    '.nojekyll': ''
  };
}

async function build(env = process.env) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'seo.config.json'), 'utf8'));
  let lobby;
  if (env.GAMES_JSON_PATH) lobby = JSON.parse(fs.readFileSync(env.GAMES_JSON_PATH, 'utf8'));
  else {
    if (cfg.gamesJsonUrl !== ORIGIN + 'game-lobby/config/games.json') throw new Error('gamesJsonUrl 格式錯誤');
    const response = await fetch(cfg.gamesJsonUrl, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('抓不到大廳設定：HTTP ' + response.status);
    lobby = await response.json();
  }
  // 先完成全部驗證與渲染，避免連線或設定錯誤時覆蓋既有產物。
  const files = render(cfg, lobby, './game-lobby/');
  fs.writeFileSync(path.join(root, 'robots.txt'), files['robots.txt'], 'utf8');
  writeSite(path.join(root, 'dist'), files);
  console.log('✓ 根網站已建置：' + lobby.games.length + ' 款遊戲');
}

function writeSite(out, files) {
  fs.mkdirSync(out, { recursive: true });
  for (const [name, text] of Object.entries(files)) {
    const destination = path.join(out, name);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, text, 'utf8');
  }
  for (const name of ['home.css', 'island.svg', 'island-night.webp', 'favicon.svg', 'favicon-96.png', 'favicon.ico', 'apple-touch-icon.png', 'og-image.png', SHARE_IMAGE.file, 'icons/icon-192.png', 'icons/icon-512.png', 'images/games/snake-3d-cover.webp']) {
    fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true });
    fs.copyFileSync(path.join(root, 'assets', name), path.join(out, name));
  }
}

module.exports = { render, build, writeSite };
if (require.main === module) build().catch(error => { console.error(error.message); process.exitCode = 1; });
