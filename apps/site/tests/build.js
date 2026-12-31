'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { render } = require('../scripts/build');
const cfg = require('../seo.config.json');
const snakeCover = cfg.siteUrl + 'images/games/snake-3d-cover.webp';
const game = {
  id: 'test-game',
  title: '測試遊戲',
  description: '<可玩>',
  launchUrl: cfg.siteUrl + 'test-game/',
  imageUrl: cfg.siteUrl + 'test-game/assets/images/cover.webp'
};
const files = render(cfg, { games: [game] });
const sourceRobots = fs.readFileSync(path.join(__dirname, '..', 'robots.txt'), 'utf8');
assert.ok(sourceRobots.includes('User-agent: *'));
assert.ok(sourceRobots.includes('Allow: /'));
assert.ok(sourceRobots.includes('Sitemap: ' + cfg.siteUrl + 'sitemap.xml'));
assert.ok(sourceRobots.includes('Sitemap: ' + cfg.lobbyUrl + 'sitemap.xml'));
assert.ok(sourceRobots.includes('Sitemap: ' + cfg.siteUrl + 'merge-zoo/sitemap.xml'));
assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'images', 'games', 'snake-3d-cover.webp')));
assert.equal((files['sitemap.xml'].match(/<loc>/g) || []).length, 32);
assert.ok(files['sitemap.xml'].includes(cfg.siteUrl + 'merge-zoo/'));
assert.ok(files['robots.txt'].includes('Sitemap: ' + cfg.siteUrl + 'sitemap.xml'));
assert.ok(files['robots.txt'].includes('Sitemap: ' + cfg.lobbyUrl + 'sitemap.xml'));
assert.ok(files['robots.txt'].includes('Sitemap: ' + game.launchUrl + 'sitemap.xml'));
assert.ok(files['robots.txt'].includes('Sitemap: ' + cfg.siteUrl + 'merge-zoo/sitemap.xml'));
assert.ok(!files['robots.txt'].includes('Sitemap: ' + cfg.siteUrl + 'snake-3d/sitemap.xml'));
assert.ok(files['index.html'].includes('href="' + cfg.lobbyUrl + '"'));
assert.ok(files['index.html'].includes('href="https://portaly.cc/pjh-eric/support"'));
assert.ok((files['index.html'].match(/<a\s/g) || []).length >= 10);
assert.ok(files['index.html'].includes('遊戲小小島是什麼'));
assert.ok(files['index.html'].includes('href="/guides/"'));
assert.ok(files['guides/index.html'].includes('遊戲玩法指南'));
assert.ok(files['guides/dice-stamp/index.html'].includes('骰子蓋印章玩法介紹'));
assert.ok(files['sitemap.xml'].includes(cfg.siteUrl + 'guides/dice-stamp/'));
assert.ok(files['guides/paint-turf/index.html'].includes('顏料搶地盤玩法介紹'));
assert.ok(files['guides/index.html'].includes('href="/guides/paint-turf/"'));
assert.ok(!files['sitemap.xml'].includes(cfg.siteUrl + 'guides/merge-zoo/'));
assert.ok(!files['guides/index.html'].includes('合成動物園'));
assert.ok(!files['sitemap.xml'].includes('checkers-3d') && !files['guides/index.html'].includes('checkers-3d'));
assert.ok(files['index.html'].includes('href="/privacy/"'));
assert.ok(files['index.html'].includes('href="/about/"'));
assert.ok(files['privacy/index.html'].includes('Google AdSense'));
assert.ok(files['about/index.html'].includes('GitHub 意見回饋'));
assert.equal(files['ads.txt'].trim(), 'google.com, pub-5503628293995583, DIRECT, f08c47fec0942fa0');
assert.ok(!files['index.html'].includes('adsbygoogle'));
assert.ok(files['game-menu-ads.js'].includes('const slot = ' + JSON.stringify((process.env.ADSENSE_GAME_AD_SLOT || '').trim()) + ';'));
assert.ok(!files['game-menu-ads.js'].includes("'trace-kids':"));
assert.ok(files['game-menu-ads.js'].includes('const adWidth = 320;'));
assert.ok(files['game-menu-ads.js'].includes('const adHeight = 50;'));
assert.ok(files['game-menu-ads.js'].includes('if (placement.clientWidth < adWidth)'));
assert.ok(!files['game-menu-ads.js'].includes('fullWidthResponsive'));
assert.ok(!files['game-menu-ads.js'].includes('dataset.adFormat'));
assert.ok(files['game-menu-ads.js'].includes('data-screen="home"'));
assert.ok(!files['index.html'].includes('href="' + game.launchUrl + '"'));
assert.ok(!files['index.html'].includes('src="' + game.imageUrl + '"'));
assert.ok(!files['index.html'].includes(game.title));
assert.ok(!files['index.html'].includes('3D貪吃蛇'));
assert.ok(!files['index.html'].includes('class="game-library"'));
assert.ok(!files['index.html'].includes('class="game-grid"'));
assert.ok(files['sitemap.xml'].includes(game.launchUrl));
assert.ok(!files['index.html'].includes('http-equiv="refresh"'));
assert.ok(files['404.html'].includes('noindex'));
assert.ok(files['index.html'].includes('rel="icon" type="image/png" sizes="96x96" href="./favicon-96.png"'));
const shareUrl = cfg.siteUrl + 'og-island-night.jpg';
assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'og-island-night.jpg')));
assert.ok(files['index.html'].includes('property="og:image" content="' + shareUrl + '"'));
assert.ok(files['index.html'].includes('name="twitter:image" content="' + shareUrl + '"'));
const structuredData = JSON.parse(files['index.html'].match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
const [website, webpage] = structuredData['@graph'];
assert.equal(website['@type'], 'WebSite');
assert.equal(website.url, cfg.siteUrl);
assert.equal(webpage.primaryImageOfPage.url, shareUrl);
assert.equal(webpage.significantLink, cfg.lobbyUrl);
assert.throws(() => render(cfg, { games: [] }), /沒有任何遊戲/);
assert.throws(() => render(cfg, { games: [game, game] }), /重複/);
assert.throws(() => render(cfg, { games: [{ ...game, launchUrl: 'https://evil.example/' }] }), /遊戲設定/);
assert.throws(() => render({ ...cfg, siteUrl: 'https://other.example/' }, { games: [game] }), /SEO 設定/);
// 在多 repo 的本機工作區可加驗實際遊戲，CI 的單一 checkout 不依賴兄弟 repo。
const local = process.env.GAMES_JSON_PATH
  ? path.resolve(process.cwd(), process.env.GAMES_JSON_PATH)
  : path.resolve(__dirname, '../../game-lobby/config/games.json');
if (process.env.GAMES_JSON_PATH) assert.ok(fs.existsSync(local), 'GAMES_JSON_PATH 必須指向大廳設定檔');
if (fs.existsSync(local)) {
  const lobby = JSON.parse(fs.readFileSync(local, 'utf8'));
  const actual = render(cfg, lobby);
  assert.equal(sourceRobots.replace(/\r\n/g, '\n'), actual['robots.txt']);
  assert.equal((actual['sitemap.xml'].match(/<loc>/g) || []).length, lobby.games.length + 31);
  assert.equal((actual['robots.txt'].match(/^Sitemap:/gm) || []).length, lobby.games.length + 3);
  assert.ok(actual['sitemap.xml'].includes(cfg.siteUrl + 'merge-zoo/'));
  assert.ok(actual['robots.txt'].includes('Sitemap: ' + cfg.siteUrl + 'merge-zoo/sitemap.xml'));
  assert.equal((actual['index.html'].match(/class="game-tile"/g) || []).length, 0);
  lobby.games.forEach(g => {
    assert.ok(actual['sitemap.xml'].includes(g.launchUrl));
    assert.ok(actual['robots.txt'].includes('Sitemap: ' + g.launchUrl + 'sitemap.xml'));
    assert.equal(g.imageUrl, g.launchUrl + 'assets/images/cover.webp');
    assert.ok(!actual['index.html'].includes('src="' + g.imageUrl + '"'));
  });
  assert.ok(!actual['index.html'].includes('src="' + snakeCover + '"'));
}
console.log('✓ 根網站不列遊戲清單、大廳入口、sitemap、robots、圖示與無效設定測試通過');
