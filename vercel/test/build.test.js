import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPages, render } from '../scripts/build.mjs';

const site = JSON.parse(readFileSync(new URL('../src/site.json', import.meta.url), 'utf8'));
const pages = buildPages();

test('sayfalarda doldurulmamis yer tutucu kalmaz', () => {
  for (const [name, html] of Object.entries(pages)) assert.doesNotMatch(html, /\{\{/, name);
});

test('sayfa ici script\'lerin soz dizimi gecerli', () => {
  for (const name of ['index.html', 'privacy.html']) {
    const scripts = [...pages[name].matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(scripts.length > 0, name);
    for (const [, code] of scripts) assert.doesNotThrow(() => new Function(code), name);
  }
});

test('menu baglantilari var olan bolumlere gider; masaustu ve mobil menu ayni', () => {
  const html = pages['index.html'];
  for (const { id, label } of site.nav) {
    assert.ok(html.includes(`id="${id}"`), id);
    assert.equal(html.split(`<a href="#${id}">${label}</a>`).length - 1, 2, label);
  }
});

test('eksik icerik sessizce gecilmez, HTML ve script kacislari uygulanir', () => {
  assert.throws(() => render('{{site.yok}}', { site }));
  assert.equal(render('{{a}}', { a: '<b>&"' }), '&lt;b&gt;&amp;&quot;');
  assert.equal(render('{{json a}}', { a: '</script>' }), '"\\u003c/script>"');
});
