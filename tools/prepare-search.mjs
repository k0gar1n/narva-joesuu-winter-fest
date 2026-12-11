// Full-site generation requires NODE_PATH to point to a runtime with Playwright.
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {prepareSearchIndex} from './site-search.mjs';
const metadataOnly=process.argv.includes('--metadata-only');
const winterRunOnly=process.argv.includes('--winter-run');
const root=path.resolve(import.meta.dirname,'..'),docs=path.join(root,'docs');
const base='/narva-joesuu-winter-fest',origin='https://www.winterfest.ee';
const langs=['ru','et','en'];
const home=l=>l==='ru'?'/':`/${l}/`;
const url=(l,route='')=>origin+home(l)+route;

if(!winterRunOnly&&!metadataOnly)await renderHomeTranslations();

async function renderHomeTranslations(){
 const {chromium}=createRequire(import.meta.url)('playwright');
 const source=await fs.readFile(path.join(docs,'index.html'),'utf8');
 // Capture the existing translations, without inventing or rewriting visible copy.
 const server=http.createServer(async(req,res)=>{
  try{let p=new URL(req.url,'http://localhost').pathname;if(p.startsWith(base))p=p.slice(base.length)||'/';if(p.endsWith('/'))p+='index.html';const f=path.join(docs,p);res.setHeader('Content-Type',p.endsWith('.js')?'application/javascript':p.endsWith('.css')?'text/css':p.endsWith('.html')?'text/html':'application/octet-stream');res.end(await fs.readFile(f));}catch{res.writeHead(404);res.end();}
 }).listen(0,'127.0.0.1');
 await new Promise(r=>server.once('listening',r));
 const browser=await chromium.launch({headless:true,channel:"chrome"});
 const view=await browser.newPage();
 const translations={};
 for(const lang of langs){
  await view.goto(`http://127.0.0.1:${server.address().port}/?lang=${lang}`);
  await view.waitForFunction(l=>document.documentElement.lang===l,lang);
  translations[lang]=await view.evaluate(()=>({
   text:Object.fromEntries([...document.querySelectorAll('[data-i18n],[data-i18n-html]')].map(e=>[e.dataset.i18n||e.dataset.i18nHtml,e.innerHTML])),
   alt:Object.fromEntries([...document.querySelectorAll('[data-alt]')].map(e=>[e.dataset.alt,e.alt])),
   label:Object.fromEntries([...document.querySelectorAll('[data-label]')].map(e=>[e.dataset.label,e.getAttribute('aria-label')]))
  }));
 }
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 await page.route('**/*',r=>r.abort());
 for(const lang of langs){
  await page.setContent(source,{waitUntil:'domcontentloaded'});
  await page.evaluate(({lang,copy,base})=>{
   document.documentElement.lang=lang;
   document.querySelectorAll('[data-i18n],[data-i18n-html]').forEach(e=>e.innerHTML=copy.text[e.dataset.i18n||e.dataset.i18nHtml]);
   document.querySelectorAll('[data-alt]').forEach(e=>e.alt=copy.alt[e.dataset.alt]);
   document.querySelectorAll('[data-label]').forEach(e=>e.setAttribute('aria-label',copy.label[e.dataset.label]));
   document.querySelectorAll('[data-lang]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.lang===lang)));
   document.querySelectorAll('[data-site-route]').forEach(e=>e.setAttribute('href',base+(lang==='ru'?'':'/'+lang)+e.dataset.siteRoute));
  },{lang,copy:translations[lang],base});
  const dest=path.join(docs,lang==='ru'?'':lang,'index.html');await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,await page.content());
 }
 await browser.close();server.close();
}

const seoPage=(titles,descriptions,image='hero-1600.webp',about='festival')=>({titles,descriptions,image,about});
const pages={
 '':seoPage(
  ['WINTER FEST — зимний фестиваль в Эстонии, 23 января 2027','WINTER FEST — tasuta talvefestival Eestis, 23.01.2027','WINTER FEST — free winter festival in Estonia, 23 January 2027'],
  ['23 января в Нарва-Йыэсуу: бесплатный концерт NOËP, зимняя ярмарка, каток, бани и развлечения для всей семьи. Программа и место проведения WINTER FEST.','23. jaanuaril Narva-Jõesuus: NOËPi tasuta kontsert, talvelaat, liuväli, saunaküla ja talvised tegevused kogu perele. Vaata WINTER FESTi programmi.','On 23 January in Narva-Jõesuu: a free NOËP concert, winter market, outdoor rink, saunas and family activities. Explore the WINTER FEST programme.']),
 'festival/':seoPage(
  ['Активности Winter Fest 2027 — спорт, каток, бани и ярмарка','Winter Fest 2027 tegevused — sport, liuväli, saunad ja laat','Winter Fest 2027 activities — sport, skating, saunas and market'],
  ['Все активности Estonia Winter Fest 23 января в Нарва-Йыэсуу: каток у моря, лыжи, ярмарка, банная деревня, семейные занятия и концерт.','Kõik Estonia Winter Festi tegevused 23. jaanuaril Narva-Jõesuus: mereäärne liuväli, suusatamine, laat, saunaküla, peretegevused ja kontsert.','All Estonia Winter Fest activities in Narva-Jõesuu on 23 January: seaside skating, skiing, winter market, sauna village, family activities and concert.']),
 'festival/horse-riding/':seoPage(
  ['Катание на лошадях и пони | Winter Fest 2027','Hobuse- ja ponisõit | Winter Fest 2027','Horse and pony rides | Winter Fest 2027'],
  ['Катание на лошадях и пони на Winter Fest 23 января 2027 в Нарва-Йыэсуу. Для детей и взрослых. 5 € за катание, оплата на месте.','Hobuse- ja ponisõit Winter Festil 23. jaanuaril 2027 Narva-Jõesuus. Lastele ja täiskasvanutele. Üks sõit 5 €, tasumine kohapeal.','Horse and pony rides at Winter Fest in Narva-Jõesuu on 23 January 2027. For children and adults. €5 per ride, paid on site.'],'horse-riding.webp'),
 'festival/ski-lessons/':seoPage(
  ['Бесплатные уроки лыж для начинающих в Нарва-Йыэсуу','Tasuta suusatunnid algajatele Narva-Jõesuus','Free beginner ski lessons in Narva-Jõesuu'],
  ['Бесплатные уроки беговых лыж 23 января 2027 в Нарва-Йыэсуу. Детям и подросткам с 11:30, взрослым с 12:15. Инвентарь предоставляется, нужна регистрация.','Tasuta murdmaasuusatunnid 23. jaanuaril 2027 Narva-Jõesuus. Laste ja täiskasvanute rühmad, varustus on kohapeal olemas. Vajalik registreerimine.','Free cross-country ski lessons in Narva-Jõesuu on 23 January 2027. Groups for children and adults, with skis, poles and boots provided. Registration required.'],'ski-lessons-1600.webp'),
 'festival/skating/':seoPage(
  ['Каток у моря в Нарва-Йыэсуу — 23–24 января 2027','Mereäärne liuväli Narva-Jõesuus — 23.–24.01.2027','Seaside ice rink in Narva-Jõesuu — 23–24 January 2027'],
  ['Открытый зимний каток в центре Estonia Winter Fest. 23 января, 11:00–18:00, и 24 января, 11:00–20:00. Можно прийти со своими коньками или взять их напрокат.','Estonia Winter Festi mereäärne väliliuväli on avatud 23. jaanuaril kell 11–18 ja 24. jaanuaril kell 11–20. Tule oma uiskudega või laenuta need kohapeal.','The outdoor seaside rink at Estonia Winter Fest is open on 23 January from 11:00 to 18:00 and on 24 January from 11:00 to 20:00. Bring your own skates or rent a pair on site.'],'skates-1600.webp'),
 'festival/market/':seoPage(
  ['Зимняя ярмарка в Нарва-Йыэсуу 23 января 2027','Talvelaat Narva-Jõesuus 23. jaanuaril 2027','Winter market in Narva-Jõesuu on 23 January 2027'],
  ['Большая зимняя ярмарка у моря: горячие напитки, уличная еда, местные продукты, подарки и зимние украшения. 23 января, 11:00–20:00. Вход свободный.','Suur mereäärne talvelaat kuumade jookide, tänavatoidu, kohalike toodete, kingituste ja talvekaunistustega. 23. jaanuaril kell 11–20. Sissepääs tasuta.','A large seaside winter market with hot drinks, street food, local produce, gifts and winter decorations. 23 January, 11:00–20:00. Free entry.'],'market-1600.webp'),
 'festival/warmth/':seoPage(
  ['Банная деревня на Estonia Winter Fest в Нарва-Йыэсуу','Saunaküla Estonia Winter Festil Narva-Jõesuus','Sauna village at Estonia Winter Fest in Narva-Jõesuu'],
  ['Бани, тёплые зоны и места для отдыха на зимнем фестивале 23 января 2027 в Нарва-Йыэсуу. Условия посещения и расписание будут опубликованы здесь.','Saunad, soojad alad ja puhkekohad talvefestivalil Narva-Jõesuus 23. jaanuaril 2027. Külastustingimused ja ajakava avaldatakse siin.','Saunas, warm areas and places to rest at the winter festival in Narva-Jõesuu on 23 January 2027. Visiting details and times will be published here.'],'sauna-1600.webp'),
 'festival/music/':seoPage(
  ['Концерт NOËP в Эстонии — Нарва-Йыэсуу, 23 января 2027','NOËP kontsert Eestis — Narva-Jõesuu, 23.01.2027','Free NOËP concert in Narva-Jõesuu | WINTER FEST'],
  ["NOËP (Ноэп) выступит в Нарва-Йыэсуу рядом с Нарвой 23 января 2027 с 16:00 до 17:00. Бесплатный концерт в Эстонии на WINTER FEST.","NOËPi tasuta kontsert Eestis, Narva-Jõesuus Narva lähedal. 23. jaanuaril 2027 kell 16.00–17.00 Suur-Lootsi Kultuurikvartalis.","A free outdoor concert by NOËP in Narva-Jõesuu on 23 January 2027, from 16:00 to 17:00."],'noep/card-960.webp','noep'),
 'winter-cup/':seoPage(
  ['Winter Cup — командные соревнования 22 января 2027','Winter Cup — talvised võistkonnamängud 22.01.2027','Winter Cup — winter team games, 22 January 2027'],
  ['Командные зимние игры в Нарва-Йыэсуу 22 января 2027. Категории для компаний, самоуправлений, гимназий и всех желающих. Выберите свою категорию.','Talvised võistkonnamängud Narva-Jõesuus 22. jaanuaril 2027. Kategooriad ettevõtetele, omavalitsustele, gümnaasiumidele ja kõigile soovijatele.','Winter team games in Narva-Jõesuu on 22 January 2027. Categories for companies, municipalities, upper secondary schools and everyone else. Choose your team category.'],'cup-1600.webp','cup'),
 'winter-cup/business/':seoPage(
  ['Winter Cup для компаний и организаций — 22 января 2027','Winter Cup ettevõtetele ja organisatsioonidele — 22.01.2027','Winter Cup for companies and organisations — 22 January 2027'],
  ['Зимний командный день для коллег в Нарва-Йыэсуу. Пять участников, совместные испытания, питание, бани и концерт. Условия и регистрация.','Talvine meeskonnapäev kolleegidele Narva-Jõesuus. Viis osalejat, ühised ülesanded, toitlustus, saunad ja kontsert. Tingimused ja registreerimine.','A winter team day for colleagues in Narva-Jõesuu. Five participants, shared challenges, meals, saunas and a concert. Details and registration.'],'cup-1600.webp','cup'),
 'winter-cup/municipalities/':seoPage(
  ['Winter Cup для самоуправлений — командные игры 22 января 2027','Winter Cup omavalitsustele — võistkonnamängud 22.01.2027','Winter Cup for municipalities — team games, 22 January 2027'],
  ['Зимние игры для сотрудников самоуправлений и подведомственных учреждений в Нарва-Йыэсуу. Команда из пяти человек. Условия и регистрация.','Talvemängud omavalitsuste ja nende allasutuste töötajatele Narva-Jõesuus. Viieliikmeline võistkond. Tingimused ja registreerimine.','Winter games for municipal and affiliated institution employees in Narva-Jõesuu. Teams of five. Participation details and registration.'],'cup-1600.webp','cup'),
 'winter-cup/open/':seoPage(
  ['Winter Cup для всех желающих — командные игры 22 января 2027','Winter Cup kõigile — talvised võistkonnamängud 22.01.2027','Winter Cup for everyone — winter team games, 22 January 2027'],
  ['Соберите команду из пяти человек на зимние игры в Нарва-Йыэсуу. Можно зарегистрироваться одному, вдвоём, втроём, вчетвером или полной командой.','Tulge sõpradega talvistele võistkonnamängudele Narva-Jõesuusse. Registreeruda saab üksi, väiksema seltskonna või täisvõistkonnaga.','Join winter team games in Narva-Jõesuu with friends. Register alone, with a smaller group or as a full five-person team.'],'cup-1600.webp','cup'),
 'programme/':seoPage(
  ["Программа Estonia Winter Fest — 23 января 2027","Estonia Winter Festi programm — 23. jaanuar 2027","Estonia Winter Fest programme — 23 January 2027"],
  ["Программа Estonia Winter Fest в Нарва-Йыэсуу на 23 января 2027 года, с 11:00 до 19:00. Концерт NOËP, ледовые выступления, зимний спорт, семейные развлечения, бани и ярмарка.","Estonia Winter Festi programm Narva-Jõesuus 23. jaanuaril 2027 kell 11–19. NOËPi kontsert, jääetteasted, talisport, peretegevused, saunad ja laat.","Estonia Winter Fest in Narva-Jõesuu on 23 January 2027, 11:00–19:00. See the schedule for the NOËP concert, ice performances, winter sports, family activities, saunas and the market."]),
 'visit/':seoPage(
  ['Поездка на Estonia Winter Fest в Нарва-Йыэсуу','Estonia Winter Festi külastus Narva-Jõesuus','Plan your visit to Estonia Winter Fest in Narva-Jõesuu'],
  ['Как добраться до Нарва-Йыэсуу, где остановиться и что посмотреть рядом с Estonia Winter Fest 22–23 января 2027.','Kuidas tulla Narva-Jõesuusse, kus ööbida ja mida Estonia Winter Festi külastuse ajal vaadata 22.–23. jaanuaril 2027.','How to reach Narva-Jõesuu, where to stay and what to see around Estonia Winter Fest on 22–23 January 2027.'],'coast-1600.webp'),
 'visit/travel/':seoPage(
  ['Как приехать на Winter Fest из Таллина, Нарвы и других городов','Kuidas tulla Winter Festile Tallinnast, Narvast ja mujalt','Getting to Winter Fest from Tallinn, Narva and elsewhere'],
  ['Маршрут из Таллина в Нарва-Йыэсуу на автомобиле, автобусе или поезде через Нарву. Дорога, пересадки и практическая информация для гостей фестиваля.','Juhised Tallinnast Narva-Jõesuusse autoga, bussiga või rongiga Narva kaudu. Teekond, ümberistumised ja praktiline info festivali külastajale.','Travel from Tallinn to Narva-Jõesuu by car, bus or train via Narva. Route, connections and practical information for festival visitors.'],'coast-1600.webp'),
 'visit/stay/':seoPage(
  ['Где остановиться на Winter Fest в Нарва-Йыэсуу','Kus ööbida Winter Festi ajal Narva-Jõesuus','Where to stay for Winter Fest in Narva-Jõesuu'],
  ['Отели, спа и апартаменты в Нарва-Йыэсуу на даты Estonia Winter Fest 22–23 января 2027. Ссылки на варианты размещения и советы по бронированию.','Hotellid, spaad ja apartemendid Narva-Jõesuus Estonia Winter Festi ajaks 22.–23. jaanuaril 2027. Majutuslingid ja broneerimissoovitused.','Hotels, spas and apartments in Narva-Jõesuu for Estonia Winter Fest on 22–23 January 2027, with accommodation links and booking tips.'],'coast-1600.webp'),
 'info/':seoPage(
  ['Полезная информация для гостей Estonia Winter Fest 2027','Kasulik info Estonia Winter Fest 2027 külastajale','Visitor information for Estonia Winter Fest 2027'],
  ['Вход, цены, одежда, доступность и ответы на частые вопросы о зимнем фестивале 23 января 2027 в Нарва-Йыэсуу.','Sissepääs, hinnad, riietus, ligipääsetavus ja vastused küsimustele Narva-Jõesuu talvefestivali kohta 23. jaanuaril 2027.','Entry, prices, clothing, accessibility and answers to common questions about the winter festival in Narva-Jõesuu on 23 January 2027.']),
 'traders/':seoPage(
  ['Регистрация торговцев на Winter Market 2027 в Нарва-Йыэсуу','Kauplejate registreerimine Winter Market 2027 laadale Narva-Jõesuus','Trader applications for Winter Market 2027 in Narva-Jõesuu'],
  ['Заявка для торговцев, производителей и фудтраков на большую зимнюю ярмарку Estonia Winter Fest 23 января 2027 в Нарва-Йыэсуу.','Kauplejate, tootjate ja toiduautode avaldus Estonia Winter Festi suurele talvelaadale Narva-Jõesuus 23. jaanuaril 2027.','Application for traders, producers and food trucks to join the large Estonia Winter Fest market in Narva-Jõesuu on 23 January 2027.'],'market-1600.webp'),
 'volunteers/':seoPage(
  ['Стать волонтёром Estonia Winter Fest 2027','Tule Estonia Winter Fest 2027 vabatahtlikuks','Volunteer at Estonia Winter Fest 2027'],
  ['Регистрация волонтёров на Estonia Winter Fest в Нарва-Йыэсуу. Помощь гостям, спортивным зонам, сцене и организации фестиваля.','Vabatahtlike registreerimine Estonia Winter Festile Narva-Jõesuus. Abi külalistele, spordialadele, lavale ja festivali korraldusele.','Volunteer registration for Estonia Winter Fest in Narva-Jõesuu. Help visitors, activity areas, the stage and festival operations.']),
 'winter-run/':seoPage(
  ['Winter Run 2027 — зимний забег в Эстонии, Нарва-Йыэсуу','Winter Run 2027 — talvejooks Eestis, Narva-Jõesuus','Winter Run 2027 — winter race in Estonia, Narva-Jõesuu'],
  ['23 января в Нарва-Йыэсуу: зимний забег на 3,5 и 7 км и детский старт 300 м. Маршрут у моря, медаль каждому участнику, бани и концерт фестиваля.','23. jaanuaril Narva-Jõesuus: mereäärne talvejooks 3,5 ja 7 km rajal ning 300 m lastejooks. Finišimedal, saunad ja festivali kontsert.','23 January in Narva-Jõesuu, Estonia: a seaside winter run with 3.5 km and 7 km races and a 300 m children’s run. Finisher medals, saunas and a festival concert.'],'winter-run-wide.webp','run'),
 'festival/family/':seoPage(
  ['Зимние развлечения для всей семьи в Нарва-Йыэсуу','Talvised tegevused lastega Narva-Jõesuus | WINTER FEST','Winter activities with kids in Narva-Jõesuu | WINTER FEST'],
  ['Что делать с детьми на WINTER FEST 23 января: игры на снегу, каток, пони и хоккей. Семейная программа фестиваля в Нарва-Йыэсуу.','Mida teha lastega talvel? 23. jaanuaril Narva-Jõesuus ootavad lumemängud, liuväli, ponisõit ja jäähoki. Tutvu WINTER FESTi peretegevustega.','What to do with children at WINTER FEST on 23 January: snow games, skating, pony rides and ice hockey. Explore the family programme in Narva-Jõesuu.']),
 'visit/explore/':seoPage(
  ['Что посмотреть в Нарва-Йыэсуу зимой | WINTER FEST','Mida teha Narva-Jõesuus talvel? | WINTER FEST','Things to do in Narva-Jõesuu in winter | WINTER FEST'],
  ['Прогулка по зимнему берегу, кафе и спа Нарва-Йыэсуу. Идеи, как провести день в городе и дополнить поездку на WINTER FEST.','Talvine rannajalutuskäik, kohvikud ja spaad Narva-Jõesuus. Ideed, kuidas sisustada päev linnas enne või pärast WINTER FESTi.','Winter beach walks, cafés and spas in Narva-Jõesuu. Ideas for spending time in town before or after WINTER FEST.'],'coast-1600.webp'),
 'skiing/':seoPage(
  ['WINTER SKI — лыжный заезд в Нарва-Йыэсуу, 23 января 2027','WINTER SKI — suusasõit Narva-Jõesuus 23.01.2027','WINTER SKI — cross-country ski race in Narva-Jõesuu'],
  ['Лыжный заезд у моря 23 января. Дистанции 3 и 5 км, детский заезд 500 м. Расписание, регламент и регистрация WINTER SKI.','Mereäärne murdmaasuusasõit 23. jaanuaril. Distantsid 3 ja 5 km, lastesõit 500 m. WINTER SKI ajakava, juhend ja registreerimine.','A seaside cross-country ski race on 23 January. 3 km and 5 km races and a 500 m children’s race. Schedule, rules and registration.'],'ski-1600.webp','ski'),
 'festival/football/':seoPage(
  ['Футбол на снегу в Нарва-Йыэсуу | WINTER FEST','Talvejalgpall Narva-Jõesuus | WINTER FEST','Snow football in Narva-Jõesuu | WINTER FEST'],
  ['23 января в Нарва-Йыэсуу: детский турнир по футболу на снегу с 12:00 до 14:00 и шоу-матч с 14:30 до 15:00.','23. jaanuaril Narva-Jõesuus: laste jalgpalliturniir lumel kell 12.00–14.00 ja jalgpallitähtede show-mäng kell 14.30–15.00.','On 23 January in Narva-Jõesuu: a children’s snow football tournament from noon to 14:00 and a show match from 14:30 to 15:00.'],'football/field-1600.webp','football'),
 'festival/retro-winter/':seoPage(
  ['Ретромотоциклы Classic Riders | RETRO WINTER','Retromootorrattad ja külgkorvisõit | RETRO WINTER','Vintage motorcycles and sidecar rides | RETRO WINTER'],
  ['23 января в Нарва-Йыэсуу с 11:00 до 16:00. Мотошоу Classic Riders и бесплатные поездки в коляске мотоцикла.','23. jaanuaril Narva-Jõesuus kell 11.00–16.00. Classic Ridersi motošõu ja tasuta külgkorvisõidud.','On 23 January in Narva-Jõesuu from 11:00 to 16:00. Classic Riders’ motorcycle show and free sidecar rides.'],'retro-winter/social.jpg'),
 'privacy/':seoPage(
  ['Конфиденциальность и настройки cookies | WINTER FEST','Privaatsus ja küpsiste seaded | WINTER FEST','Privacy and cookie settings | WINTER FEST'],
  ['Как WINTER FEST использует аналитику, cookies и внешние сервисы. Как изменить выбор и связаться с организатором MTÜ Noorteaeg.','Kuidas WINTER FEST kasutab analüütikat, küpsiseid ja väliseid teenuseid. Kuidas muuta valikut ja võtta ühendust MTÜ Noorteajaga.','How WINTER FEST uses analytics, cookies and external services. How to change your choice and contact MTÜ Noorteaeg.']),
 'contact/':seoPage(
  ['Контакты организатора WINTER FEST | MTÜ Noorteaeg','WINTER FESTi kontakt | MTÜ Noorteaeg','WINTER FEST contact | MTÜ Noorteaeg'],
  ['Как связаться с MTÜ Noorteaeg по вопросам посещения, участия и сотрудничества на WINTER FEST в Нарва-Йыэсуу.','Võta ühendust MTÜ Noorteajaga, kui sul on küsimusi WINTER FESTi külastamise, osalemise või koostöö kohta.','Contact MTÜ Noorteaeg for questions about visiting, taking part in or partnering with WINTER FEST.']),
 'partners/':seoPage(
  ['Партнёрство с WINTER FEST в Нарва-Йыэсуу','Koostöö WINTER FESTiga Narva-Jõesuus','Partner with WINTER FEST in Narva-Jõesuu'],
  ['Условия сотрудничества и контакты для партнёров зимнего фестиваля WINTER FEST в Нарва-Йыэсуу.','Koostöövõimalused ja kontakt WINTER FESTi partneritele Narva-Jõesuus.','Partnership opportunities and contacts for WINTER FEST in Narva-Jõesuu.']),
};
for (const [route, labels] of Object.entries({
  business: ['компаний', 'ettevõtetele', 'companies'],
  municipalities: ['самоуправлений', 'omavalitsustele', 'municipalities'],
  open: ['всех желающих', 'kõigile huvilistele', 'everyone'],
})) {
  const [ru, et, en] = labels;
  pages[`winter-cup/${route}/rules/`] = seoPage(
    [`Регламент Winter Cup для ${ru}`, `Winter Cupi üldjuhend ${et}`, `Winter Cup general rules for ${en}`],
    [`Состав команды, регистрация, взносы и правила соревнований Winter Cup для ${ru} в Нарва-Йыэсуу.`, `Võistkonna koosseis, registreerimine, osalustasu ja Winter Cupi võistlusreeglid ${et} Narva-Jõesuus.`, `Team composition, registration, fees and competition rules for the Winter Cup category for ${en} in Narva-Jõesuu.`],
    'cup-1600.webp', 'cup');
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const organization={'@type':'Organization','@id':origin+'/#organizer',name:'MTÜ Noorteaeg',url:'https://noorteaeg.ee',email:'info@winterfest.ee',logo:{'@type':'ImageObject',url:origin+'/favicon-192.png',width:192,height:192}};
const website={'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Estonia Winter Fest',alternateName:['Winter Fest','Винтер Фест','Estonia Winter Fest 2027'],inLanguage:langs,publisher:{'@id':organization['@id']}};
const venue={
 '@type':'Place',name:'Suur-Lootsi Kultuurikvartal',
 address:{'@type':'PostalAddress',addressLocality:'Narva-Jõesuu',addressRegion:'Ida-Virumaa',addressCountry:'EE'}
};
const events={
 festival:{'@type':'Festival','@id':origin+'/#festival',name:'Estonia Winter Fest 2027',alternateName:['Winter Fest','Винтер Фест'],startDate:'2027-01-23T11:00:00+02:00',endDate:'2027-01-23T19:00:00+02:00',eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',url:origin+'/',image:[origin+'/assets/hero-1600.webp'],location:venue,organizer:{'@id':organization['@id']},isAccessibleForFree:true,audience:{'@type':'Audience',geographicArea:{'@type':'Country',name:'Estonia'}}},
 cup:{'@type':'SportsEvent','@id':origin+'/winter-cup/#event',name:'Winter Cup 2027',startDate:'2027-01-22T12:00:00+02:00',endDate:'2027-01-22T16:00:00+02:00',eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',url:origin+'/winter-cup/',image:[origin+'/assets/cup-1600.webp'],location:venue,organizer:{'@id':organization['@id']}},
 run:{'@type':'SportsEvent','@id':origin+'/winter-run/#event',name:'Estonia Winter Run 2027',alternateName:['Winter Run','Talvejooks Narva-Jõesuus','Зимний забег в Нарва-Йыэсуу'],startDate:'2027-01-23T12:00:00+02:00',endDate:'2027-01-23T13:30:00+02:00',eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',url:origin+'/winter-run/',image:[origin+'/assets/winter-run-wide.webp'],location:{'@type':'Place',name:'Narva-Jõesuu sadam',address:{'@type':'PostalAddress',streetAddress:'Suur-Lootsi 4',addressLocality:'Narva-Jõesuu',addressRegion:'Ida-Virumaa',addressCountry:'EE'}},organizer:{'@id':organization['@id']}}
};
const selectedPages=winterRunOnly?[['winter-run/',pages['winter-run/']]]:Object.entries(pages);
for(const [route,data] of selectedPages)for(const [i,lang] of langs.entries()){
 const f=path.join(docs,lang==='ru'?'':lang,route,'index.html');let html=await fs.readFile(f,'utf8');
 html=html.replace(/<title>.*?<\/title>/s,'').replace(/<meta\b[^>]*(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g,'').replace(/<link\b[^>]*rel="(?:canonical|alternate)"[^>]*>/g,'').replace(/<script[^>]*id="wf-search-data"[^>]*>.*?<\/script>/sg,'');
 // The Winter Run renderer previously emitted a second, conflicting Event block.
 if(route.startsWith('winter-run/'))html=html.replace(/<script type="application\/ld\+json">.*?<\/script>/s,'');
 if(!winterRunOnly)html=html.replace(/<link\b[^>]*rel="(?:icon|shortcut icon|apple-touch-icon|manifest)"[^>]*>/gi,'');
 html=html.replace(/\s+<\/head>/,'</head>');
 const canonical=url(lang,route),image=origin+'/assets/'+(data.about==='cup'?`cup-poster-${lang}-1920.webp`:data.image);
 let event=data.about==='cup'?{...events.cup,image:[origin+`/assets/cup-poster-${lang}-1920.webp`]}:events[data.about];
 if(data.about==='noep')event={
  '@type':'MusicEvent','@id':canonical+'#concert',name:['Концерт NOËP','NOËPi kontsert','NOËP concert'][i],description:data.descriptions[i],
  eventStatus:'https://schema.org/EventScheduled',startDate:'2027-01-23T16:00:00+02:00',endDate:'2027-01-23T17:00:00+02:00',url:canonical,image,isAccessibleForFree:true,eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',
  performer:{'@type':'Person',name:'NOËP',alternateName:['NOEP','Ноэп','Нёп'],url:'https://www.noepmusic.com/'},organizer:{'@id':organization['@id']},
  location:venue
 };
 if(data.about==='ski'||data.about==='football') {
  const skiing=data.about==='ski';
  event={
   '@type':'SportsEvent','@id':url('ru',route)+'#event',
   name:skiing?'WINTER SKI': ['Футбол на снегу','Talvejalgpall','Snow football'][i],
   startDate:skiing?'2027-01-23T13:30:00+02:00':'2027-01-23T12:00:00+02:00',
   ...(!skiing&&{endDate:'2027-01-23T15:00:00+02:00'}),
   eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',
   location:skiing?events.run.location:venue, organizer:{'@id':organization['@id']},image:[image]
  };
 }
 if(event)event={...event,url:canonical,description:data.descriptions[i]};
 const webPage={'@type':'WebPage','@id':canonical+'#page',url:canonical,name:data.titles[i],description:data.descriptions[i],inLanguage:lang,isPartOf:{'@id':website['@id']},about:event?{'@id':event['@id']}:{'@id':events.festival['@id']},primaryImageOfPage:{'@type':'ImageObject',url:image}};
 const graph=[organization,website,webPage];
 if((data.about==='festival'&&route==='')||(data.about==='cup'&&route==='winter-cup/')||(data.about==='run'&&route==='winter-run/')||['noep','ski','football'].includes(data.about))graph.push(event);
 let head=`<title>${esc(data.titles[i])}</title>\n<meta name="description" content="${esc(data.descriptions[i])}">\n<link rel="canonical" href="${canonical}">\n<meta name="robots" content="index,follow,max-image-preview:large">\n`;
 head+=langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${url(l,route)}">`).join('\n');
 head+=`\n<link rel="alternate" hreflang="x-default" href="${url('et',route)}">\n<meta property="og:type" content="website"><meta property="og:site_name" content="Estonia Winter Fest"><meta property="og:title" content="${esc(data.titles[i])}"><meta property="og:description" content="${esc(data.descriptions[i])}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${image}"><meta property="og:locale" content="${{ru:'ru_EE',et:'et_EE',en:'en_GB'}[lang]}"><meta name="twitter:card" content="summary_large_image">\n<script type="application/ld+json" id="wf-search-data">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>\n`;
 await fs.writeFile(f,html.replace('</head>',head+'</head>'));
}

if(winterRunOnly)console.log(`Prepared ${langs.length} Winter Run pages.`);
else await refreshSiteIndex();

async function refreshSiteIndex(){
 // Google Search needs a crawlable, stable favicon URL. Data URLs are not used here.
 const iconHead=`<link rel="icon" type="image/png" sizes="192x192" href="${base}/favicon-192.png"><link rel="icon" type="image/png" sizes="48x48" href="${base}/favicon-48.png"><link rel="shortcut icon" href="${base}/favicon.ico"><link rel="apple-touch-icon" sizes="180x180" href="${base}/apple-touch-icon.png"><link rel="manifest" href="${base}/site.webmanifest">`;
 for(const f of await walkHtml(docs)){
  let html=await fs.readFile(f,'utf8');
  html=html.replace(/<link\b[^>]*rel="(?:icon|shortcut icon|apple-touch-icon|manifest)"[^>]*>/gi,'');
  html=html.replace('</head>',iconHead+'</head>');
  if(/Правила будут опубликованы позже|Reeglid avaldatakse hiljem|Rules will be published later/.test(html)){
   html=html.replace(/<meta\b[^>]*name="robots"[^>]*>/gi,'').replace('</head>','<meta name="robots" content="noindex,follow">'+'</head>');
  }
  await fs.writeFile(f,html);
 }

 const {redirects}=JSON.parse(await fs.readFile(path.join(root,'vercel.json'),'utf8'));
 await prepareSearchIndex(docs,origin,redirects,{normalize:false});
 console.log(`Prepared ${Object.keys(pages).length*langs.length} priority pages, favicon links and sitemap.`);
}

async function walkHtml(dir){
 const files=[];
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  const p=path.join(dir,entry.name);
  if(entry.isDirectory())files.push(...await walkHtml(p));
  else if(entry.isFile()&&entry.name.endsWith('.html'))files.push(p);
 }
 return files;
}
