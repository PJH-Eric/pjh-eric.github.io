'use strict';
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const metadata = require('../apps/site/indexnow.json');
const external = process.argv.includes('--bad-mood') ? metadata.badMood : null;
const origin = external?.origin ?? 'https://pjh-eric.github.io';
const ownershipKey = external?.key ?? metadata.key;
const eligiblePath = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?$/;
const guidePath = /^\/guides(\/[a-z0-9]+(?:-[a-z0-9]+)*\/)$/;
const blocked = new Set(['/shoot-balloon/', '/bad-mood/', '/admin/', '/api/', '/join/', '/rooms/', '/invite/']);
const sha = /^[a-f0-9]{64}$/;
const validKey = /^[a-f0-9]{32,48}$/;
if (!validKey.test(ownershipKey)) throw Error('Invalid public IndexNow verification key');
const keyPath = '/' + ownershipKey + '.txt';

function candidate(value) {
  try {
    const url = new URL(value);
    const guide = url.pathname.match(guidePath);
    const allowed = eligiblePath.test(url.pathname) || (guide && !blocked.has(guide[1]));
    return url.origin === origin && !url.username && !url.password && !url.search && !url.hash &&
      (external ? url.pathname === '/' : allowed && !blocked.has(url.pathname)) ? url.href : null;
  } catch { return null; }
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([a-z][a-z0-9_-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)]
    .map(m => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4]]));
}

function fingerprint(url, html, robots = '') {
  if (!candidate(url) || /noindex|none/i.test(robots)) return null;
  const head = html.match(/<head(?:\s[^>]*|)>[\s\S]*?<\/head\s*>/i)?.[0] ?? '';
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(m => attributes(m[0]));
  const canonical = links.filter(x => x.rel?.toLowerCase() === 'canonical');
  const tags = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attributes(m[0]));
  if (canonical.length !== 1 || canonical[0].href !== url ||
      tags.some(x => /^(?:robots|bingbot)$/i.test(x.name ?? '') && /\b(?:noindex|none)\b/i.test(x.content ?? ''))) return null;
  return createHash('sha256').update(html).digest('hex');
}

function collectCandidates(xml, catalog, publicPaths = metadata.publicPaths) {
  const sitemap = new Set([...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)]
    .map(m => candidate(m[1])).filter(Boolean));
  // Only public sitemap guides for games that also have a published sitemap entry.
  // Never discover nested/private paths from the registry or static fallback list.
  const guides = new Set([...sitemap].filter(url => {
    const guide = new URL(url).pathname.match(guidePath);
    return guide && sitemap.has(origin + guide[1]);
  }));
  return [...new Set([
    ...sitemap,
    ...catalog.games.map(g => g.launchUrl).map(candidate).filter(Boolean),
    ...publicPaths.map(p => origin + p).map(candidate).filter(Boolean),
  ].filter(url => !guidePath.test(new URL(url).pathname) || guides.has(url)))].sort();
}

function changedUrls(before, current) {
  if (!before) return []; // An initial census is not an update to every game.
  return Object.keys(current).filter(url => candidate(url) && current[url] !== before[url]).sort();
}

const fetchLive = (url) => fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
async function read(url, kind) {
  const response = await fetchLive(url);
  if (!response.ok || !kind.test(response.headers.get('content-type') ?? '')) throw Error('Could not verify ' + new URL(url).pathname + ': HTTP ' + response.status);
  return { body: await response.text(), robots: response.headers.get('x-robots-tag') ?? '' };
}

async function main() {
  const statePath = process.argv[2];
  if (!statePath) throw Error('A path for IndexNow state is required');
  let before = null;
  if (fs.existsSync(statePath)) {
    const saved = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    if (!saved || typeof saved !== 'object' || Array.isArray(saved) ||
        Object.entries(saved).some(([u, h]) => !candidate(u) || !sha.test(h))) throw Error('Invalid IndexNow state');
    before = saved;
  }
  const key = await read(origin + keyPath, /^text\/plain/i);
  if (key.body.trim() !== ownershipKey) throw Error('Public ownership file did not match');
  let targets = [origin + '/'];
  if (!external) {
    const [sitemap, registry] = await Promise.all([
      read(origin + '/sitemap.xml', /xml/i),
      read(origin + '/game-lobby/config/games.json', /json/i),
    ]);
    targets = collectCandidates(sitemap.body, JSON.parse(registry.body));
  }
  const current = {};
  let failures = 0;
  for (let i = 0; i < targets.length; i += 4) {
    await Promise.all(targets.slice(i, i + 4).map(async url => {
      try {
        const { body, robots } = await read(url, /^text\/html/i);
        const digest = fingerprint(url, body, robots);
        if (digest) current[url] = digest;
      } catch (error) { failures++; console.warn(error.message); }
    }));
  }
  const verified = Object.keys(current).length;
  if (!verified || (!before && failures)) throw Error('Cannot establish a complete initial baseline');
  const urls = changedUrls(before, current);
  if (urls.length) {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      redirect: 'error', signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ host: new URL(origin).hostname, key: ownershipKey, keyLocation: origin + keyPath, urlList: urls }),
    });
    await response.body?.cancel();
    if (![200, 202].includes(response.status)) throw Error('IndexNow HTTP ' + response.status + '; retaining old baseline');
    console.log('IndexNow HTTP ' + response.status + '; submitted ' + urls.length + ' public entry pages.');
  }
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify({ ...before, ...current }, null, 2) + '\n');
  console.log('Verified canonical public pages: ' + verified + '; changed and notified: ' + urls.length + (before ? '' : ' (initial baseline)'));
}

module.exports = { candidate, fingerprint, collectCandidates, changedUrls };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
