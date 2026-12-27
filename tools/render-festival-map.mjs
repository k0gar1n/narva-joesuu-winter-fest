import { programme, programmeEventPath } from '../docs/programme-data.js';

// Both posters use the same 1080 × 1350 artwork. Each zone has a hit area
// and a separate outline around its caption, in original image coordinates.
const places = [
  ['stage', [449, 235, 285, 248], [530, 436, 108, 38], ['Главная сцена', 'Pealava', 'Main stage']],
  ['rink', [105, 520, 300, 182], [205, 658, 145, 36], ['Каток', 'Uisuväljak', 'Ice rink']],
  ['run', [56, 292, 186, 226], [70, 480, 167, 36], ['Старт забега', 'Jooksu start', 'Run start']],
  ['ski', [207, 63, 238, 148], [212, 171, 164, 38], ['Лыжи', 'Suusatamine', 'Skiing']],
  ['biathlon', [445, 83, 200, 125], [446, 165, 190, 38], ['Биатлон', 'Laskesuusatamine', 'Biathlon']],
  ['karting', [646, 1158, 369, 182], [762, 1258, 133, 40], ['Картинг', 'Karting', 'Karting']],
  ['sauna', [755, 395, 225, 168], [806, 522, 109, 39], ['Банная деревня', 'Saunaküla', 'Sauna village']],
  ['market', [643, 800, 316, 237], [723, 874, 138, 39], ['Ярмарка', 'Laat', 'Market']],
  ['retro', [62, 719, 253, 326], [90, 1004, 223, 39], ['Ретромотоциклы', 'Retromootorrattad', 'Retro motorcycles']],
  ['kids', [339, 905, 248, 168], [378, 1031, 188, 39], ['Детская зона', 'Lasteala', 'Kids’ area'], '/festival/family/'],
  ['bonfire', [405, 612, 136, 151], [405, 723, 112, 38], ['Костёр', 'Lõke', 'Bonfire']],
  ['carousel', [317, 764, 289, 141], [457, 865, 148, 39], ['Карусель', 'Karussell', 'Carousel']],
  ['football', [738, 215, 247, 155], [800, 325, 133, 40], ['Футбол', 'Jalgpall', 'Football']],
  ['red-bull', [686, 563, 119, 57], [691, 586, 102, 32], ['Red Bull', 'Red Bull', 'Red Bull']],
  ['tent', [606, 620, 365, 179], [680, 760, 213, 39], ['Тёплый шатёр', 'Soojendustelk', 'Heated tent']],
  ['changing', [308, 338, 141, 117], [309, 416, 140, 37], ['Раздевалки', 'Riietusruumid', 'Changing rooms']],
  ['info', [587, 1037, 159, 121], [587, 1118, 159, 39], ['Инфопункт', 'Infopunkt', 'Information point']],
  ['entrance', [457, 1199, 185, 143], [469, 1282, 148, 53], ['Вход', 'Sissepääs', 'Entrance']],
  ['wc', [321, 1223, 135, 111], [354, 1284, 81, 44], ['Туалеты', 'WC', 'Toilets']],
  ['lighthouse', [242, 211, 66, 288], [236, 460, 92, 38], ['Маяк', 'Tuletorn', 'Lighthouse']],
  ['pier', [652, 14, 326, 184], [695, 53, 100, 42], ['Мол', 'Muul', 'Pier']],
];

const notes = {
  carousel: ['Рядом с детской зоной.', 'Lasteala kõrval.', 'Next to the kids’ area.'],
  tent: ['Здесь можно погреться рядом с ярмаркой.', 'Laada kõrval saab soojas puhata.', 'Warm up next to the market.'],
  changing: ['Между маяком и сценой.', 'Tuletorni ja lava vahel.', 'Between the lighthouse and the stage.'],
  info: ['Справа от входа, рядом с картингом.', 'Sissepääsust paremal, kardiraja kõrval.', 'Right of the entrance, next to the kart track.'],
  entrance: ['Культурный квартал Suur-Lootsi, Нарва-Йыэсуу.', 'Suur-Lootsi kultuurikvartal, Narva-Jõesuu.', 'Suur-Lootsi cultural quarter, Narva-Jõesuu.'],
  wc: ['Слева от входа.', 'Sissepääsust vasakul.', 'Left of the entrance.'],
  pier: ['За площадкой для биатлона.', 'Laskesuusatamise ala taga.', 'Beyond the biathlon area.'],
  lighthouse: ['Рядом со стартом забега.', 'Jooksu stardi kõrval.', 'Next to the run start.'],
  football: ['Площадка у мола.', 'Väljak muuli juures.', 'Pitch by the pier.'],
  'red-bull': ['Между баней и тёплым шатром.', 'Sauna ja soojendustelgi vahel.', 'Between the sauna and the heated tent.'],
};

const labels = {
  ru: ['Карта фестиваля', '23 января 2027', 'Открыть карту', 'Скачать карту', 'Увеличить', 'Уменьшить', 'Показать всю карту', 'Закрыть', 'Площадки', 'Ориентиры и удобства', 'Как добраться', 'Выберите площадку на карте или в списке.'],
  et: ['Festivali kaart', '23. jaanuar 2027', 'Ava kaart', 'Laadi kaart alla', 'Suurenda', 'Vähenda', 'Näita kogu kaarti', 'Sulge', 'Tegevusalad', 'Orientiirid ja teenused', 'Kuidas kohale jõuda', 'Vali koht kaardil või nimekirjast.'],
  en: ['Festival map', '23 January 2027', 'Open map', 'Download map', 'Zoom in', 'Zoom out', 'Show full map', 'Close', 'Activities', 'Landmarks and facilities', 'Getting here', 'Choose a location on the map or in the list.'],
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
  const [title, date, open, download, plus, minus, reset, close, activities, landmarks, travel, hint] = labels[lang];
  const heading = home ? 'h2' : 'h1';
  const points = [], directory = [], services = [], cards = [];
  for (const [id, area, caption, names, page] of places) {
    const name = esc(names[index]);
    const schedule = events.filter(event => event.mapZone === id);
    const attrs = `data-zone="${id}" aria-controls="map-card-${id}" aria-expanded="false"`;
    points.push(`<button class="map-point" type="button" ${attrs} aria-label="${name}" style="${position(area)}"></button>`);
    const list = schedule.length || id === 'carousel' || id === 'football' ? directory : services;
    list.push(`<button type="button" ${attrs}>${name}</button>`);
    const rows = schedule.length ? schedule.map(event => programmeRow(event, lang, prefix, index)).join('') :
      `<p>${esc(notes[id][index])}</p>`;
    const action = id === 'entrance' ? `<a href="${base}/visit/travel/">${travel}<span aria-hidden="true">↗</span></a>` :
      page ? `<a href="${base + page}">${name}<span aria-hidden="true">↗</span></a>` : '';
    cards.push(`<article id="map-card-${id}" class="map-card" data-caption="${caption.join(',')}" hidden>
      <h3>${name}</h3><button class="map-close" type="button" aria-label="${close}">×</button>
      ${rows}${action}
    </article>`);
  }
  return `<section class="festival-map${home ? ' map-home' : ''}" id="festival-map" aria-labelledby="map-title">
  <div class="map-layout">
    <div class="map-heading">
      <${heading} id="map-title" class="display">${title}</${heading}>
      <time datetime="2027-01-23">${date} · Narva-Jõesuu</time>
      <div class="map-tools">
        <a class="map-open" href="${home ? base + '/map/' : image}" ${home ? '' : 'download'}>${home ? open : download} <span aria-hidden="true">${home ? '↗' : '↓'}</span></a>
        <div class="map-zoom" hidden>
          <button type="button" data-zoom="out" aria-label="${minus}" disabled>−</button>
          <button type="button" data-zoom="reset" aria-label="${reset}">1×</button>
          <button type="button" data-zoom="in" aria-label="${plus}">+</button>
        </div>
      </div>
    </div>
    <div class="map-viewport">
      <div class="map-art">
        <img src="${image}" alt="${title} · WINTER FEST" width="1080" height="1350" draggable="false" ${home ? 'loading="lazy"' : 'fetchpriority="high"'}>
        <div class="map-points" hidden>${points.join('')}</div>
        <span class="map-outline" hidden></span>
      </div>
    </div>
    <div class="map-index" hidden>
      <p>${hint}</p>
      <div class="map-list" role="group" aria-label="${activities}">${directory.join('')}</div>
      <details><summary>${landmarks}</summary><div class="map-list">${services.join('')}</div></details>
    </div>
    <div class="map-cards" aria-live="polite">${cards.join('\n')}</div>
  </div>
</section>`;
}
