import { programme, programmeEventPath } from '../docs/programme-data.js';

// Both posters use the same 1080 × 1350 artwork. Each zone uses its artwork bounds in original image coordinates.
const places = [
  ['stage', [449, 235, 285, 248], ['Главная сцена', 'Pealava', 'Main stage']],
  ['rink', [105, 520, 300, 182], ['Каток', 'Uisuväljak', 'Ice rink']],
  ['run', [56, 292, 186, 226], ['Старт забега', 'Jooksu start', 'Run start']],
  ['ski', [207, 63, 238, 148], ['Лыжи', 'Suusatamine', 'Skiing']],
  ['biathlon', [445, 83, 200, 125], ['Биатлон', 'Laskesuusatamine', 'Biathlon']],
  ['karting', [646, 1158, 369, 182], ['Картинг', 'Karting', 'Karting']],
  ['sauna', [755, 395, 225, 168], ['Банная деревня', 'Saunaküla', 'Sauna village']],
  ['market', [643, 800, 316, 237], ['Ярмарка', 'Laat', 'Market']],
  ['retro', [62, 719, 253, 326], ['Ретромотоциклы', 'Retromootorrattad', 'Retro motorcycles']],
  ['kids', [339, 905, 248, 168], ['Детская зона', 'Lasteala', 'Kids’ area'], '/festival/family/'],
  ['bonfire', [405, 612, 136, 151], ['Костёр', 'Lõke', 'Bonfire']],
  ['carousel', [317, 764, 289, 141], ['Карусель', 'Karussell', 'Carousel']],
  ['football', [738, 215, 247, 155], ['Футбол', 'Jalgpall', 'Football']],
  ['red-bull', [686, 563, 119, 57], ['Red Bull', 'Red Bull', 'Red Bull']],
  ['tent', [606, 620, 365, 179], ['Тёплый шатёр', 'Soojendustelk', 'Heated tent']],
  ['changing', [308, 338, 141, 117], ['Раздевалки', 'Riietusruumid', 'Changing rooms']],
  ['info', [587, 1037, 159, 121], ['Инфопункт', 'Infopunkt', 'Information point']],
  ['lighthouse', [242, 211, 66, 288], ['Маяк', 'Tuletorn', 'Lighthouse']],
  ['pier', [652, 14, 326, 184], ['Мол', 'Muul', 'Pier']],
];

const notes = {
  stage: ['Концерт NOËP, огненное шоу Old City Lights и сет DJ bassofsky.', 'NOËPi kontsert, Old City Lightsi tuleetendus ja DJ bassofsky muusika.', 'NOËP live, a fire show by Old City Lights and a set by DJ bassofsky.'],
  rink: ['Катание и прокат коньков бесплатны. На льду выступят фигуристы и сыграют юные хоккеисты.', 'Uisutamine ja uisulaenutus on tasuta. Jääl esinevad iluuisutajad ja mängivad noored hokimängijad.', 'Skating and skate hire are free. Watch figure skaters and a youth hockey match.'],
  run: ['Дети бегут 300 м. На общем старте можно выбрать дистанцию 3,5 или 7 км.', 'Lapsed jooksevad 300 m. Ühisstardis saab valida 3,5 või 7 km distantsi.', 'The children’s run is 300 m. Choose 3.5 or 7 km for the mass start.'],
  ski: ['Уроки для начинающих и лыжные заезды на 500 м, 3 и 5 км.', 'Suusatunnid algajatele ning 500 m, 3 km ja 5 km suusasõidud.', 'Beginner lessons and ski races over 500 m, 3 km and 5 km.'],
  biathlon: ['Попробуйте стрельбу по мишеням и познакомьтесь с биатлоном.', 'Proovi märki lasta ja tutvu laskesuusatamisega.', 'Try shooting at targets and learn about biathlon.'],
  karting: ['Бесплатные заезды на зимней трассе. Экипировку выдадут на месте.', 'Tasuta sõidud talvisel kardirajal. Varustuse saab kohapealt.', 'Ride the winter track for free. Equipment is provided.'],
  sauna: ['Бесплатный вход в банную деревню. Специалисты Meresuu SPA проведут банные ритуалы.', 'Saunaküla külastus on tasuta. Meresuu SPA spetsialistid viivad läbi saunarituaale.', 'Free admission to the sauna village, with sauna rituals led by Meresuu SPA.'],
  market: ['Горячие напитки, уличная еда, местные продукты и подарки ручной работы.', 'Kuumad joogid, tänavatoit, kohalikud toidukaubad ja käsitöökingitused.', 'Hot drinks, street food, local produce and handmade gifts.'],
  retro: ['Можно бесплатно прокатиться в коляске ретромотоцикла с участником Classic Riders.', 'Classic Ridersi liikmega saab tasuta sõita retrotsikli külgkorvis.', 'Take a free sidecar ride with a Classic Riders motorcyclist.'],
  kids: ['Игры на снегу и зимние развлечения для детей и родителей.', 'Lumemängud ja talvised tegevused lastele ning vanematele.', 'Snow games and winter activities for children and parents.'],
  bonfire: ['В 14:00 зажжём большой костёр у моря.', 'Kell 14.00 süütame mere ääres suure lõkke.', 'The big bonfire by the sea will be lit at 14:00.'],
  carousel: ['Дети смогут прокатиться на карусели с лошадками.', 'Lapsed saavad sõita hobustega karussellil.', 'Children can ride the carousel horses.'],
  football: ['На снегу сыграют детские команды, а после турнира пройдёт матч звёзд.', 'Lumel mängivad laste võistkonnad. Pärast turniiri toimub tähtede mäng.', 'Children’s teams play on snow, followed by an all-star match.'],
  'red-bull': ['Получите бесплатный напиток и сфотографируйтесь с машиной Red Bull.', 'Võta tasuta jook ja tee Red Bulli autoga pilti.', 'Pick up a free drink and take a photo with the Red Bull car.'],
  tent: ['Здесь можно согреться и отдохнуть между мероприятиями.', 'Siin saab ürituste vahel sooja ja puhata.', 'Warm up and take a break between events.'],
  changing: ['Можно бесплатно переодеться и оставить вещи в камере хранения.', 'Siin saab tasuta riideid vahetada ja asjad hoiule jätta.', 'Change for free and leave your belongings in storage.'],
  info: ['Узнайте расписание, спросите о мероприятиях и найдите нужную площадку.', 'Küsi programmi ja tegevuste kohta ning leia õige koht.', 'Ask about the programme, activities and where to find them.'],
  pier: ['Прогуляйтесь по молу и сделайте фотографии у моря.', 'Jaluta muulil ja tee mere ääres pilte.', 'Walk along the pier and take photos by the sea.'],
  lighthouse: ['Подняться на маяк можно за 5 €.', 'Tuletorni saab üles minna 5 € eest.', 'Climb the lighthouse for €5.'],
};

const labels = {
  ru: ['Карта фестиваля', 'Скачать карту', 'Закрыть', 'Площадки', 'Ориентиры и удобства', 'Подробнее'],
  et: ['Festivali kaart', 'Laadi kaart alla', 'Sulge', 'Tegevusalad', 'Orientiirid ja teenused', 'Loe lähemalt'],
  en: ['Festival map', 'Download map', 'Close', 'Activities', 'Landmarks and facilities', 'Learn more'],
};

const events = programme.days.find(day => day.date === '2027-01-23').events;

const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function position([x, y, width, height]) {
  const percent = (n, size) => (n / size * 100).toFixed(3) + '%';
  return `left:${percent(x, 1080)};top:${percent(y, 1350)};width:${percent(width, 1080)};height:${percent(height, 1350)}`;
}

function programmeRow(event, lang, prefix, index) {
  const href = programmeEventPath(event, lang);
  const title = event.id === 'u8-hockey' ? ['Хоккей U8', 'U8 jäähoki', 'U8 hockey'][index] : event.title[lang];
  // The market page and programme have different closing times. Link to the
  // market page for its hours instead of publishing a third version here.
  const time = event.id === 'winter-market' ? '' : `<time>${event.start}${event.end ? '–' + event.end : ''}</time>`;
  const content = `${time}<span>${esc(title)}</span>`;
  return href ? `<a href="${prefix + href}">${content}<span aria-hidden="true">↗</span></a>` : `<p>${content}</p>`;
}

export function renderFestivalMap(lang, home) {
  const index = ['ru', 'et', 'en'].indexOf(lang);
  const prefix = '/narva-joesuu-winter-fest';
  const base = prefix + (lang === 'ru' ? '' : '/' + lang);
  const image = `${prefix}/assets/festival-map-${lang === 'ru' ? 'ru' : 'et'}.webp`;
  const [title, download, close, activities, landmarks, more] = labels[lang];
  const heading = home ? 'h2' : 'h1';
  const points = [], directory = [], services = [], cards = [];
  for (const [id, area, names, page] of places) {
    const name = esc(names[index]);
    const schedule = events.filter(event => event.mapZone === id).sort((a, b) => a.start.localeCompare(b.start));
    const attrs = `data-zone="${id}" aria-controls="map-card-${id}" aria-expanded="false"`;
    points.push(`<button class="map-point" type="button" ${attrs} aria-label="${name}" style="${position(area)}"></button>`);
    const list = schedule.length || id === 'carousel' || id === 'red-bull' ? directory : services;
    list.push(`<button type="button" ${attrs}>${name}</button>`);
    const rows = id === 'bonfire' ? '' : schedule.map(event => programmeRow(event, lang, prefix, index)).join('');
    const action = page ? `<a href="${base + page}">${more}<span aria-hidden="true">↗</span></a>` : '';
    cards.push(`<article id="map-card-${id}" class="map-card" hidden>
      <h3>${name}</h3><button class="map-close" type="button" aria-label="${close}">×</button>
      <p class="map-note">${esc(notes[id][index])}</p>
      ${rows}${action}
    </article>`);
  }
  return `<section class="festival-map${home ? ' map-home' : ''}" id="festival-map" aria-labelledby="map-title">
  <div class="map-layout">
    <div class="map-heading">
      <${heading} id="map-title" class="display">${title}</${heading}>
      ${home ? '' : `<a class="map-open" href="${image}" download>${download} <span aria-hidden="true">↓</span></a>`}
    </div>
    <div class="map-viewport">
      <div class="map-art">
        <img src="${image}" alt="${title} · WINTER FEST" width="1080" height="1350" draggable="false" ${home ? 'loading="lazy"' : 'fetchpriority="high"'}>
        <div class="map-points" hidden>${points.join('')}</div>
      </div>
    </div>
    <div class="map-index" hidden>
      <div class="map-list" role="group" aria-label="${activities}">${directory.join('')}</div>
      <details><summary>${landmarks}</summary><div class="map-list">${services.join('')}</div></details>
    </div>
    <div class="map-cards" aria-live="polite">${cards.join('\n')}</div>
  </div>
</section>`;
}
