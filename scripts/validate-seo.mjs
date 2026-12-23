import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const root = process.cwd();
const errors = [];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const sitemap = read('sitemap.xml');
const robots = read('robots.txt');
const adsTxt = read('ads.txt');
const adsConfig = read('config/tecnomath-ads.js');

if (!sitemap.trim().startsWith('<?xml')) errors.push('sitemap.xml: falta declaración XML.');
if (!/<urlset[\s>]/i.test(sitemap) || !/<\/urlset>/i.test(sitemap)) errors.push('sitemap.xml: estructura urlset incompleta.');
const urls = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map((m) => m[1].trim());
if (!urls.length) errors.push('sitemap.xml: no contiene direcciones <loc>.');
if (new Set(urls).size !== urls.length) errors.push('sitemap.xml: contiene direcciones duplicadas.');

const publisher = adsConfig.match(/publisherId\s*:\s*['"]ca-pub-(\d+)['"]/i)?.[1];
if (!publisher) errors.push('config/tecnomath-ads.js: no se encontró un publisher ID.');
else if (!adsTxt.split(/\r?\n/).some((line) => line.trim() === 'google.com, pub-' + publisher + ', DIRECT, f08c47fec0942fa0')) {
  errors.push('ads.txt: no coincide con el publisher ID configurado o el registro DIRECT esperado.');
}
if (!robots.includes('Sitemap: https://tecnomath.online/sitemap.xml')) errors.push('robots.txt: no declara el sitemap esperado.');

for (const value of urls) {
  let url;
  try { url = new URL(value); } catch { errors.push('Sitemap: URL inválida: ' + value); continue; }
  if (url.origin !== 'https://tecnomath.online') { errors.push('Sitemap: dominio no canónico: ' + value); continue; }
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { errors.push('Sitemap: ruta no decodificable: ' + value); continue; }
  const relative = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  const file = resolve(root, '.' + relative);
  if (!file.startsWith(root + sep) && file !== resolve(root, 'index.html')) {
    errors.push('Sitemap: ruta fuera del repositorio: ' + value);
    continue;
  }
  if (!existsSync(file)) { errors.push('Sitemap: archivo inexistente: ' + relative); continue; }
  const html = read(relative.slice(1));
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = html.match(/<meta\b(?=[^>]*\bname=['"]description['"])(?=[^>]*\bcontent=['"][^'"]+['"])[^>]*>/i)?.[0];
  const canonical = html.match(/<link\b(?=[^>]*\brel=['"]canonical['"])(?=[^>]*\bhref=['"]([^'"]+)['"])[^>]*>/i)?.[1];
  const robotsMeta = html.match(/<meta\b(?=[^>]*\bname=['"]robots['"])[^>]*>/i)?.[0] || '';
  if (!title) errors.push(relative + ': falta <title>.');
  if (!description) errors.push(relative + ': falta meta description.');
  if (!canonical) errors.push(relative + ': falta canonical.');
  else if (new URL(canonical, url).href !== url.href) errors.push(relative + ': canonical no coincide con sitemap (' + canonical + ').');
  if (/noindex/i.test(robotsMeta)) errors.push(relative + ': está marcada noindex pero figura en sitemap.');

  const baseUrl = new URL(value);
  const anchorTags = [...html.matchAll(/<a\\b[^>]*\\bhref=['"]([^'"]+)['"][^>]*>/gi)];
  for (const match of anchorTags) {
    const href = match[1].trim();
    if (!href || href.startsWith('#') || href.includes('${') || href.includes('{{')) continue;
    let target;
    try { target = new URL(href, baseUrl); } catch { errors.push(relative + ': enlace inválido: ' + href); continue; }
    if (target.origin !== baseUrl.origin) continue;
    let targetPath;
    try { targetPath = decodeURIComponent(target.pathname); } catch { errors.push(relative + ': ruta de enlace no decodificable: ' + href); continue; }
    if (targetPath.endsWith('/')) targetPath += 'index.html';
    let targetFile = resolve(root, '.' + targetPath);
    if (existsSync(targetFile) && !targetPath.endsWith('.html') && !targetPath.endsWith('.xml') && !targetPath.endsWith('.txt')) {
      // A path without an extension may be a directory route.
      if (existsSync(resolve(targetFile, 'index.html'))) targetFile = resolve(targetFile, 'index.html');
    }
    if (!existsSync(targetFile)) errors.push(relative + ': enlace interno sin archivo: ' + href);
  }
}

if (errors.length) {
  console.error('Validación SEO fallida:');
  for (const error of errors) console.error(' - ' + error);
  process.exit(1);
}
console.log('Validación SEO correcta: ' + urls.length + ' URLs canónicas, sitemap, robots.txt y ads.txt.');
