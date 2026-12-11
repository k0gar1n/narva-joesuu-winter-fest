import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const languages = ['ru', 'et', 'en'];
const placeholderRule = /\/winter-cup\/[^/]+\/disciplines\//;
const unpublished = /Правила будут опубликованы позже|Регламент появится позднее|(?:Reeglid|Juhend) avaldatakse hiljem|Rules will be published later/i;
const robotsTag = /<meta\b[^>]*\bname="robots"[^>]*>/gi;
const canonicalTag = /<link\b[^>]*\brel="canonical"[^>]*>/gi;
const languageTag = /<link\b[^>]*\bhreflang="[^"]+"[^>]*>/gi;
const hasNoindex = html => /<meta\b[^>]*\bname="robots"[^>]*\bcontent="[^"]*\bnoindex\b/i.test(html);

async function findPages(directory, prefix = '/') {
  const entries = await readdir(directory, { withFileTypes: true });
  const pages = await Promise.all(entries.map(async entry => {
    if (entry.isDirectory()) return findPages(path.join(directory, entry.name), `${prefix}${entry.name}/`);
    return entry.name === 'index.html' ? [[prefix, path.join(directory, entry.name)]] : [];
  }));
  return pages.flat();
}

function languageRoute(route) {
  const match = route.match(/^\/(et|en)(?=\/)/);
  return match ? [match[1], route.slice(match[0].length)] : ['ru', route];
}

export async function prepareSearchIndex(directory, origin, redirects, { normalize = true } = {}) {
  const retired = new Set(redirects.filter(redirect => !redirect.has).map(redirect => redirect.source));
  const pages = await Promise.all((await findPages(directory)).sort().map(async ([route, file]) => {
    const html = await readFile(file, 'utf8');
    const [language, group] = languageRoute(route);
    const isPlaceholder = placeholderRule.test(route) && unpublished.test(html);
    const indexable = !retired.has(route) && !hasNoindex(html) && !isPlaceholder;
    return { route, file, html, language, group, isPlaceholder, indexable };
  }));
  const translations = new Map();
  for (const page of pages.filter(page => page.indexable)) {
    if (!translations.has(page.group)) translations.set(page.group, new Map());
    translations.get(page.group).set(page.language, `${origin}${page.route}`);
  }
  const alternates = group => {
    const versions = translations.get(group);
    return [...languages.filter(language => versions.has(language)).map(language => [language, versions.get(language)]),
      ['x-default', versions.get('et') ?? versions.values().next().value]];
  };
  for (const { route, file, html, group, indexable, isPlaceholder } of pages) {
    if (!normalize) continue;
    if (!indexable) {
      if (isPlaceholder && !hasNoindex(html)) {
        await writeFile(file, html.replace(robotsTag, '').replace('</head>', '<meta name="robots" content="noindex,follow"></head>'));
      }
      continue;
    }
    const canonical = `<link rel="canonical" href="${origin}${route}">`;
    const hreflang = alternates(group).map(([language, url]) => `<link rel="alternate" hreflang="${language}" href="${url}">`).join('\n');
    const head = `${canonical}\n${hreflang}\n<meta name="robots" content="index,follow,max-image-preview:large">\n`;
    await writeFile(file, html.replace(canonicalTag, '').replace(languageTag, '').replace(robotsTag, '').replace('</head>', `${head}</head>`));
  }
  const urls = pages.filter(page => page.indexable).map(({ route, group }) => {
    const links = alternates(group).map(([language, url]) => `<xhtml:link rel="alternate" hreflang="${language}" href="${url}"/>`).join('');
    return `  <url><loc>${origin}${route}</loc>${links}</url>`;
  });
  await writeFile(path.join(directory, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
  await writeFile(path.join(directory, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
  console.log(`Search index: ${urls.length} canonical URLs`);
}
