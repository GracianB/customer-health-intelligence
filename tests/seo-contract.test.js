const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const BASE = 'https://gracianb.github.io/customer-health-intelligence';

describe('public SEO contract', () => {
  it('command center has canonical, OG and Twitter metadata', () => {
    const html = read('command-center/index.html');
    assert.ok(html.includes(`rel="canonical" href="${BASE}/command-center/"`));
    assert.ok(html.includes('property="og:title"'));
    assert.ok(html.includes('property="og:image"'));
    assert.ok(html.includes('name="twitter:card"'));
    assert.ok(html.includes('name="description"'));
  });
  it('landing redirect points canonical at the command center', () => {
    const html = read('index.html');
    assert.ok(html.includes(`rel="canonical" href="${BASE}/command-center/"`));
    assert.ok(html.includes('name="description"'));
  });
  it('sitemap lists only the indexable command center and robots points to it', () => {
    const sitemap = read('sitemap.xml');
    assert.ok(sitemap.includes(`${BASE}/command-center/`));
    assert.ok(!sitemap.includes('reports/'));
    assert.ok(!sitemap.includes('START-HERE'));
    assert.ok(read('robots.txt').includes(`${BASE}/sitemap.xml`));
  });
  it('sample reports and local entry stay noindex', () => {
    for (const f of fs.readdirSync(path.join(root, 'reports')).filter((x) => x.endsWith('.html'))) {
      assert.ok(read(`reports/${f}`).includes('noindex'), f);
    }
    assert.ok(read('START-HERE.html').includes('noindex'));
    assert.ok(read('scripts/generate-report.js').includes('noindex'));
  });
  it('public pages never link private repos or retired previews', () => {
    const pages = ['index.html', 'command-center/index.html', '404.html'];
    const banned = ['maria-romera', 'agnieszka', 'github.com/GracianB/aigoritmo', 'github.com/GracianB/mirai', 'github.com/GracianB/cabin-crew"'];
    for (const p of pages) {
      const html = read(p).toLowerCase();
      for (const b of banned) assert.ok(!html.includes(b), `${p} links ${b}`);
    }
  });
});
