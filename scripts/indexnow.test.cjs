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
console.log('IndexNow public-path, canonical, noindex and unchanged-page tests passed');
