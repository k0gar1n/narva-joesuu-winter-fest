import {readFile, writeFile, readdir, mkdir, copyFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {prepareSearchIndex} from './site-search.mjs';
import {renderProgrammeList} from './render-programme-list.mjs';
import {renderFestivalMap} from './render-festival-map.mjs';

const source=fileURLToPath(new URL('../docs/',import.meta.url));
const output=fileURLToPath(new URL('../dist/',import.meta.url));
const githubBase='/narva-joesuu-winter-fest';
const githubOrigin='https://k0gar1n.github.io'+githubBase;
const siteUrl=process.env.SITE_URL||'https://www.winterfest.ee';
const parsed=new URL(siteUrl);
if(!['http:','https:'].includes(parsed.protocol)||parsed.username||parsed.password||parsed.pathname!=='/'||parsed.search||parsed.hash)throw Error('SITE_URL must be a site origin such as https://example.ee');
const origin=parsed.origin;
const clarityConfig=JSON.parse(await readFile(path.join(source,'clarity-config.json'),'utf8'));
const clarityProjectId=(process.env.CLARITY_PROJECT_ID??clarityConfig.projectId??'').trim();
if(clarityProjectId&&!/^[a-z0-9]+$/i.test(clarityProjectId))throw Error('CLARITY_PROJECT_ID must contain only letters and digits');
const {redirects}=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
const analyticsEnabled=process.env.VERCEL_ENV!=='preview';
// One Google bootstrap for the Ads container and the GA4 configuration in analytics.js.
const googleTag=`<script>
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent', 'default', {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
gtag('js', new Date());
</script>
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-N2TMHNBP"></script>`;
const analyticsTag=`<script src="/analytics.js" data-clarity-project="${clarityProjectId}" defer></script>`;
await readFile(path.join(source,'index.html'),'utf8');
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
let count=0;
const assetVersions=new Map();
for(const file of await readdir(source)){
 if(/\.(css|js)$/.test(file))assetVersions.set('/'+file,createHash('sha256').update(await readFile(path.join(source,file))).digest('hex').slice(0,12));
}
// Give activity assets new paths when their content changes.
// The CDN can reuse an older response when only its query string changes.
const versionedAssets=new Map();
function addVersionedAsset(file,content){
 const version=createHash('sha256').update(content).digest('hex').slice(0,12);
 const extension=path.extname(file);
 const name=`${file.slice(0,-extension.length)}.${version}${extension}`;
 versionedAssets.set('/'+file,{name,content});
}
for(const file of ['analytics.js','app.js','translations.js','noep.js','home-programme.css','festival-map.css','festival-map.js','programme-data.js','programme-timeline.js','festival-schedule.css','winter-run.css','winter-run.js','skiing.js','hockey.css','karting.css','football.css','gymnasium-cup.css']){
 addVersionedAsset(file,await readFile(path.join(source,file),'utf8'));
}
const scheduleModule='festival-schedule.js';
const scheduleSource=await readFile(path.join(source,scheduleModule),'utf8');
addVersionedAsset(scheduleModule,scheduleSource.replace(/from '(\.\/programme-(?:data|timeline)\.js)'/g,(_match,specifier)=>
 `from './${versionedAssets.get(specifier.slice(1)).name}'`
));
async function build(relative=''){
 for(const entry of await readdir(path.join(source,relative),{withFileTypes:true})){
  if(entry.name.startsWith('.'))continue;
  const name=path.join(relative,entry.name),from=path.join(source,name),to=path.join(output,name);
  // Football is temporarily unpublished. Keep its source and assets for restoration.
  if(entry.isDirectory()&&/^(?:(?:et|en)\/)?festival\/football$/.test(name))continue;
  if(entry.isDirectory()){await mkdir(to,{recursive:true});await build(name);continue;}
  if(!entry.isFile())continue;
  if(/\.(html|js|css|xml|ics)$/.test(name)){
   let content=await readFile(from,'utf8');
   content=content.replaceAll(githubOrigin,origin).replaceAll(githubBase+'/','/');
   if(/\.(html|css)$/.test(name)){
    content=content.replace(/(assets\/(?:Anton-Regular|Manrope-variable|Oswald-700|RobotoCondensed-900))\.ttf/g,'$1.woff2')
      .replaceAll('font/ttf','font/woff2').replaceAll("format('truetype')","format('woff2')");
   }
   if(name.endsWith('.html')){
    if(!content.includes('<head>'))throw Error(`Missing <head> in ${name}`);
    if(content.includes('<!-- festival-map -->')){
     const lang=name.match(/^(et|en)\//)?.[1]??'ru';
     const home=!name.endsWith('map/index.html');
     content=content.replace('<!-- festival-map -->',renderFestivalMap(lang,home).replaceAll(githubBase+'/','/'));
    }
    content=content.replace(/<img\b[^>]*\bsrc="\/assets\/noorteaeg-transparent\.png"[^>]*>/gi,tag=>{
     const optimized=tag.replace('noorteaeg-transparent.png','noorteaeg-logo-360.webp');
     return /\bloading=/.test(optimized)?optimized:optimized.replace('>',' loading="lazy" decoding="async">');
    });
    if(/^(?:(?:et|en)\/)?(?:festival\/music\/)?index\.html$/.test(name)){
     content=content.replace(/<img\b[^>]*\bloading="lazy"[^>]*>/gi,tag=>
      /\bfetchpriority=/.test(tag)?tag:tag.replace('>',' fetchpriority="low">'));
    }
    if(/^(?:(?:et|en)\/)?programme\/index\.html$/.test(name)){
     const language=name.startsWith('programme/')?'ru':name.split('/')[0];
     content=content.replace(/(<div id="festival-schedule">)\s*<noscript>.*?<\/noscript>/s,(_,open)=>open+renderProgrammeList(language));
    }
    if(analyticsEnabled&&!name.endsWith('404.html')&&!content.includes('http-equiv="refresh"')){
     content=content.replace('<head>',`<head>${googleTag}`).replace('</head>',`${analyticsTag}</head>`);
    }
    // Load checkout code only on pages with an embedded registration link.
    content=content.replace(/<script\b[^>]*\bsrc=["']https:\/\/fienta\.com\/embed\.js["'][^>]*>\s*<\/script>/gi,'');
    if(/<a\b[^>]*\bclass="[^"]*\bfienta-embed\b/.test(content)){
     content=content.replace('</body>',`<script>window.fientaSettings=Object.assign({link_selector:'a.fienta-embed',background:'rgba(7,27,57,.78)',border_radius:'0'},window.fientaSettings,{utm_source:''});</script><script src="https://fienta.com/embed.js" defer></script></body>`);
    }
    content=content.replaceAll('href="/?lang=et"','href="/et/"').replaceAll('href="/?lang=en"','href="/en/"').replaceAll('href="/?lang=ru"','href="/"');
   }
   if(name.endsWith('.html'))content=content.replace(/((?:src|href)=")([^"?]+)(?:\?[^" ]*)?(")/g,(match,start,url,end)=>{
    const asset=versionedAssets.get(url);
    if(asset)return `${start}/${asset.name}${end}`;
    return assetVersions.has(url)?`${start}${url}?v=${assetVersions.get(url)}${end}`:match;
   });
   if(name==='config.js')content=content.replace('window.WF_BASE="'+githubBase+'";','window.WF_BASE="";');
   await writeFile(to,content);
  }else await copyFile(from,to);
  count++;
 }
}
await build();
await prepareSearchIndex(output,origin,redirects);
for(const {name,content} of versionedAssets.values()){
 await writeFile(path.join(output,name),content);
 count++;
}
console.log(`Built ${count} files for ${origin}`);
console.log(analyticsEnabled ? 'Analytics loads automatically' : 'Analytics disabled on preview builds');
