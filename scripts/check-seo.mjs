// Read-only checks against a running production build, including the HTML sent before hydration.
import assert from 'node:assert/strict';
import { parseDocument, DomUtils } from 'htmlparser2';

const canonical = 'https://www.lineauto.rs';
const target = new URL(process.argv[2] || canonical).origin;
const find = (doc, name, test = () => true) =>
  DomUtils.findAll(node => node.name === name && test(node.attribs), doc.children);
const text = node => DomUtils.textContent(node).trim();

async function read(path) {
  const res = await fetch(target + path, { redirect: 'manual', signal: AbortSignal.timeout(30000) });
  assert.equal(res.status, 200, path + ' HTTP ' + res.status);
  assert.doesNotMatch(res.headers.get('x-robots-tag') || '', /noindex/i, path);
  return res.text();
}

assert.ok((await read('/robots.txt')).includes('Sitemap: ' + canonical + '/sitemap.xml'));
const map = parseDocument(await read('/sitemap.xml'), { xmlMode: true });
const urls = find(map, 'loc').map(text);
assert.equal(new Set(urls).size, urls.length, 'Duplicate URLs in sitemap');
for (const lang of ['ru', 'sr']) {
  assert.ok(urls.includes(canonical + '/' + lang));
  assert.ok(urls.filter(url => url.startsWith(canonical + '/' + lang + '/services/')).length >= 5);
}

const titles = new Set();
const descriptions = new Set();
async function check(url) {
  const { pathname, origin } = new URL(url);
  assert.equal(origin, canonical);
  const [, lang, section] = pathname.split('/');
  const doc = parseDocument(await read(pathname));
  assert.equal(find(doc, 'html')[0].attribs.lang, lang === 'sr' ? 'sr-Latn' : 'ru', pathname);
  assert.equal(find(doc, 'h1').length, 1, pathname);
  assert.ok(text(find(doc, 'h1')[0]));
  const title = find(doc, 'title');
  const description = find(doc, 'meta', a => a.name === 'description');
  assert.equal(title.length, 1, pathname);
  assert.equal(description.length, 1, pathname);
  const summary = description[0].attribs.content;
  assert.ok(text(title[0]) && !titles.has(text(title[0])), 'Invalid title: ' + pathname);
  assert.ok(summary && !descriptions.has(summary), 'Invalid description: ' + pathname);
  titles.add(text(title[0]));
  descriptions.add(summary);
  for (const meta of find(doc, 'meta', a => ['robots','googlebot'].includes(a.name))) {
    assert.doesNotMatch(meta.attribs.content, /noindex|nofollow|\bnone\b/i, pathname);
  }
  assert.deepEqual(find(doc, 'link', a => a.rel === 'canonical').map(n => n.attribs.href), [url]);
  for (const other of ['ru', 'sr', 'x-default']) {
    const expected = canonical + '/' + (other === 'sr' ? 'sr' : 'ru') + pathname.slice(3);
    assert.ok(urls.includes(expected), expected);
    assert.deepEqual(find(doc, 'link', a => a.hreflang === other).map(n => n.attribs.href), [expected]);
  }
  const types = find(doc, 'script', a => a.type === 'application/ld+json').map(n => JSON.parse(text(n))['@type']);
  assert.ok(types.includes('AutoBodyShop'), pathname);
  if (section === 'services') {
    assert.ok(types.includes('Service'), pathname);
    const [article] = find(doc, 'article');
    assert.ok(find(article, 'section', a => a.id === 'price').length, pathname + ' pricing');
    assert.ok(find(article, 'details').length >= 2, pathname + ' service FAQ');
    assert.ok(find(article, 'a', a => a.href === '/' + lang + '#estimate').length, pathname + ' estimate');
    assert.ok(find(article, 'a', a => a.href?.startsWith('tel:')).length, pathname + ' phone');
  }
  const links = find(doc, 'a', a => a.href?.startsWith('/')).map(a => a.attribs.href.split('#')[0]);
  for (const link of links) assert.ok(urls.includes(canonical + link), pathname + ' → ' + link);
  if (!section) {
    assert.ok(find(doc, 'details').length >= 7, pathname + ' FAQ');
    for (const entry of urls.filter(u => u.startsWith(url + '/'))) {
      assert.ok(links.includes(new URL(entry).pathname), 'Missing link to ' + entry);
    }
    assert.ok(find(doc, 'a', a => a.href === pathname + '/services/farbanje')
      .some(n => /покраска автомобиля|farbanje automobila/i.test(text(n))), pathname);
  }
  console.log('OK', pathname);
}
for (let i = 0; i < urls.length; i += 4) await Promise.all(urls.slice(i, i + 4).map(check));
console.log('Checked', urls.length, 'URLs on', target);
