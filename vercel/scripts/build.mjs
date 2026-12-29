// src/ -> public/ : sayfalari parcalardan ve tek icerik dosyasindan (src/site.json) uretir. Bagimlilik yok.
//
//   {{> parca/yolu.html}}            dosyayi yerine koyar (yol src/ dizinine gore)
//   {{site.name}}                    metin (HTML icin kacisli)
//   {{{site.signup.waitlist.title}}} ham HTML
//   {{json site.scenarios}}          <script> icine guvenle gomulen JSON
//   {{#each site.nav}}...{{/each}}   liste; icinde {{label}} gibi alanlar kullanilir
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');

export const PAGES = ['index.html', 'privacy.html', 'robots.txt', 'sitemap.xml'];

// Windows'ta CRLF olarak cekilen dosyalar da ayni ciktiyi versin; dosya sonundaki tek satir sonu parcaya dahil degildir.
const read = (file) => readFileSync(join(src, file), 'utf8').replace(/\r\n/g, '\n');
const part = (file) => read(file).replace(/\n$/, '');

const escapeHtml = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function lookup(path, scope) {
  const value = path.split('.').reduce((o, key) => o?.[key], scope);
  if (value === undefined) throw new Error(`Icerik bulunamadi: ${path}`);
  return value;
}

export function render(template, scope) {
  return template
    .replace(/\{\{> ([\w./-]+)\}\}/g, (_, file) => render(part(file), scope))
    .replace(/\{\{#each ([\w.]+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (_, path, body) =>
      lookup(path, scope).map((item) => render(body, { ...scope, ...item })).join(''))
    .replace(/\{\{json ([\w.]+)\}\}/g, (_, path) => JSON.stringify(lookup(path, scope)).replace(/</g, '\\u003c'))
    .replace(/\{\{\{([\w.]+)\}\}\}/g, (_, path) => String(lookup(path, scope)))
    .replace(/\{\{([\w.]+)\}\}/g, (_, path) => escapeHtml(lookup(path, scope)));
}

export function buildPages() {
  const site = JSON.parse(read('site.json'));
  return Object.fromEntries(PAGES.map((page) => [page, render(read(`pages/${page}`), { site })]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(join(root, 'public'), { recursive: true });
  for (const [page, content] of Object.entries(buildPages())) {
    writeFileSync(join(root, 'public', page), content);
    console.log(`public/${page} (${Buffer.byteLength(content)} bayt)`);
  }
}
