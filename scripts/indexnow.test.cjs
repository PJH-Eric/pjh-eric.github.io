'use strict';
const assert = require('node:assert/strict');
const { candidate, fingerprint, collectCandidates, changedUrls } = require('./indexnow.cjs');
const origin = 'https://pjh-eric.github.io';
const game = origin + '/dot-garden/';
assert.equal(candidate(game), game);
for (const p of ['https://another.example/a/', origin+'/rooms/x/', game+'?room=code', game+'#x', origin+'/shoot-balloon/', origin+'/bad-mood/']) {
  assert.equal(candidate(p), null);
}
const html = '<html><head><link href="'+game+'" rel="canonical"></head><body>A</body></html>';
const hash = fingerprint(game, html);
assert.match(hash, /^[a-f0-9]{64}$/);
assert.equal(fingerprint(game, html, 'noindex'), null);
assert.equal(fingerprint(game, html.replace('</head>', '<meta content="noindex, follow" name="bingbot"></head>')), null);
assert.equal(fingerprint(game, html.replace(game, origin+'/')), null);
assert.notEqual(fingerprint(game, html.replace('>A<','>B<')), hash);
assert.deepEqual(changedUrls(null, {[game]:hash}), []);
assert.deepEqual(changedUrls({[game]:hash}, {[game]:hash}), []);
assert.deepEqual(changedUrls({}, {[game]:hash}), [game]);
const seed = '<loc>'+game+'</loc><loc>'+origin+'/shoot-balloon/</loc>';
assert.deepEqual(collectCandidates(seed,{games:[{launchUrl:game},{launchUrl:'https://other.example/'}]},['/']), [origin+'/',game]);
const guide = origin + '/guides/dot-garden/';
const game2 = origin + '/fruit-slice/';
const guide2 = origin + '/guides/fruit-slice/';
const guideIndex = origin + '/guides/';
assert.equal(candidate(guide), guide);
for (const url of [
  origin + '/guides/rooms/', origin + '/guides/api/', origin + '/guides/admin/',
  origin + '/guides/shoot-balloon/', origin + '/guides/bad-mood/',
  guide + '?room=code', guide + '#fragment', guide + 'private/',
  origin + '/guides/../rooms/x/', 'https://another.example/guides/dot-garden/'
]) assert.equal(candidate(url), null);

const catalog = {games: [
  {launchUrl:game}, {launchUrl:game2},
  {launchUrl:origin+'/guides/richman/'},
  {launchUrl:origin+'/guides/unlisted/'}
]};
const sitemap = [
  game, guide, guide, game2, guide2, guideIndex,
  origin+'/guides/shoot-balloon/', origin+'/guides/rooms/',
  origin+'/guides/richman/', origin+'/guides/unlisted/'
].map(url => '<loc>'+url+'</loc>').join('');
assert.deepEqual(collectCandidates(sitemap, catalog, ['/', '/guides/other/']),
  [origin+'/',game,game2,guideIndex,guide,guide2].sort());
assert.deepEqual(collectCandidates('<loc>'+guide+'</loc>', {games:[{launchUrl:game}]}, []), [game]);

const guideHtml = html.replace(game, guide);
const guideHash = fingerprint(guide, guideHtml);
assert.match(guideHash, /^[a-f0-9]{64}$/);
assert.equal(fingerprint(guide, guideHtml, 'noindex'), null);
assert.equal(fingerprint(guide, html), null);
assert.equal(fingerprint(guide, guideHtml.replace('</head>', '<meta name="robots" content="noindex"></head>')), null);
assert.deepEqual(changedUrls({[game]:hash}, {[game]:hash,[guide]:guideHash}), [guide]);
assert.deepEqual(changedUrls({[game]:hash,[guide]:guideHash}, {[game]:hash,[guide]:guideHash}), []);
assert.deepEqual(changedUrls(null, {[game]:hash,[guide]:guideHash}), []);
// Bad Mood remains a distinct, root-only notification target.
const {execFileSync} = require('node:child_process');
execFileSync(process.execPath, ['-e', `
  const assert=require('node:assert/strict');
  process.argv.push('--bad-mood');
  const {candidate} = require('./indexnow.cjs');
  const root = 'https://bad-mood-mocha.vercel.app/';
  assert.equal(candidate(root), root);
  assert.equal(candidate(root+'guides/dot-garden/'), null);
  assert.equal(candidate('https://pjh-eric.github.io/guides/dot-garden/'), null);
`], {cwd:__dirname});
console.log('IndexNow public-path, sitemap-guide, canonical, noindex, isolation and unchanged-page tests passed');
