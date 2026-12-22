"""Render the winter karting activity and update its festival listings."""
from html import escape
import json
from pathlib import Path
import re
from home_activity_order import sort_home_activities

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
ORIGIN = 'https://www.winterfest.ee'
ROUTE = '/festival/karting/'
ASSETS = BASE + '/assets/karting'
LOGO = BASE + '/assets/partners/time-to-race.svg'
VENUE_MAP = 'https://www.google.com/maps/search/?api=1&amp;query=Suur-Lootsi+1d%2C+Narva-J%C3%B5esuu%2C+Estonia'
COPY = {
    'ru': {
        'name': 'Зимний картинг', 'card': 'Бесплатный картинг',
        'title': 'Бесплатный зимний картинг в Нарва-Йыэсуу | WINTER FEST',
        'description': 'Попробуй зимний картинг бесплатно на WINTER FEST 23 января 2027 года в Нарва-Йыэсуу. С 11:00 до 16:00, пять картов и экипировка. Без предварительной регистрации.',
        'headline': [('Попробуй', False), ('картинг', False), ('бесплатно!', True)],
        'date': '23 января 2027', 'city': 'Нарва-Йыэсуу',
        'venue': 'Культурный квартал Suur-Lootsi',
        'queue': 'Без регистрации. В порядке живой очереди.',
        'map': 'Карта фестиваля', 'map_button': 'Площадка фестиваля на карте',
        'track_location': 'Точное расположение картинговой трассы будет указано на схеме фестиваля.',
        'photo': 'Карт на шипованных колёсах на снежной трассе',
        'poster': 'Открыть афишу', 'poster_title': 'Афиша зимнего картинга', 'close': 'Закрыть',
        'karts': 'картов', 'track': 'Специально оборудованная зимняя трасса.',
        'gear': 'Экипировка', 'gear_text': 'Всё необходимое для катания предоставляется на месте.',
        'snow': 'Проведение картинга зависит от снежных условий.',
        'partner': 'Партнёр и организатор картинга',
    },
    'et': {
        'name': 'Talvine kardisõit', 'card': 'Tasuta kardisõit',
        'title': 'Tasuta talvine kardisõit Narva-Jõesuus | WINTER FEST',
        'description': 'Proovi tasuta kardisõitu WINTER FESTil 23. jaanuaril 2027 Narva-Jõesuus. Kell 11.00–16.00, viis karti ja vajalik varustus kohapeal. Eelregistreerimiseta.',
        'headline': [('Proovi', False), ('tasuta', True), ('kardisõitu!', False)],
        'date': '23. jaanuar 2027', 'city': 'Narva-Jõesuu',
        'venue': 'Suur-Lootsi kultuurikvartal',
        'queue': 'Eelregistreerimist pole vaja. Sõidud elava järjekorra alusel.',
        'map': 'Festivali kaart', 'map_button': 'Vaata festivaliala kaardil',
        'track_location': 'Kardiraja täpne asukoht märgitakse festivali alade kaardile.',
        'photo': 'Naastrehvidega kart lumisel rajal',
        'poster': 'Vaata plakatit', 'poster_title': 'Talvise kardisõidu plakat', 'close': 'Sulge',
        'karts': 'karti', 'track': 'Spetsiaalselt ettevalmistatud talvine kardirada.',
        'gear': 'Varustus', 'gear_text': 'Kogu sõiduks vajalik varustus on kohapeal olemas.',
        'snow': 'Kardisõidu toimumine sõltub lumeoludest.',
        'partner': 'Kardisõidu partner ja korraldaja',
    },
    'en': {
        'name': 'Winter karting', 'card': 'Free karting',
        'title': 'Free winter karting in Narva-Jõesuu | WINTER FEST',
        'description': 'Try winter karting for free at WINTER FEST in Narva-Jõesuu on 23 January 2027, 11:00–16:00. Five karts and equipment provided. No advance registration.',
        'headline': [('Try', False), ('karting', False), ('for free!', True)],
        'date': '23 January 2027', 'city': 'Narva-Jõesuu',
        'venue': 'Suur-Lootsi cultural quarter',
        'queue': 'No advance registration. Join the queue on site.',
        'map': 'Festival map', 'map_button': 'View the festival grounds on the map',
        'track_location': 'The exact kart track location will be marked on the festival site map.',
        'photo': 'A kart with studded tyres on a snowy track',
        'poster': 'View the poster', 'poster_title': 'Winter karting poster', 'close': 'Close',
        'karts': 'karts', 'track': 'A specially prepared winter karting track.',
        'gear': 'Equipment', 'gear_text': 'All the equipment you need for karting is provided on site.',
        'snow': 'Karting depends on snow conditions.',
        'partner': 'Karting partner and organiser',
    },
}


def prefix(lang):
    return '' if lang == 'ru' else '/' + lang


def local(lang, route):
    return BASE + prefix(lang) + route


def body(lang, c):
    headline = '\n'.join(
        '<span class="karting-accent">' + escape(word) + "</span>" if highlight else "<span>" + escape(word) + "</span>"
        for word, highlight in c['headline']
    )
    return f'''<main class="karting-page" id="main">
  <section class="karting-hero" aria-labelledby="karting-title">
    <div class="karting-wrap">
      <div class="karting-feature">
        <div class="karting-title-block">
          <h1 class="display" id="karting-title">{headline}</h1>
          <p class="karting-queue">{escape(c['queue'])}</p>
        </div>
        <figure class="karting-cover">
          <img class="karting-photo" src="{ASSETS}/track-1080.webp" srcset="{ASSETS}/track-640.webp 640w, {ASSETS}/track-1080.webp 1080w" sizes="(max-width: 820px) calc(100vw - 32px), 60vw" width="1080" height="690" fetchpriority="high" decoding="async" alt="{escape(c['photo'])}">
          <a class="karting-poster-link" data-poster-open href="{ASSETS}/poster.jpg">{escape(c['poster'])} <span aria-hidden="true">↗</span></a>
        </figure>
      </div>
      <div class="karting-essentials">
        <div class="karting-date">
          <time datetime="2027-01-23">{escape(c['date'])}</time>
          <strong><time datetime="11:00">11:00</time>–<time datetime="16:00">16:00</time></strong>
        </div>
        <div class="karting-place">
          <strong>{escape(c['city'])}</strong>
          <span>{escape(c['venue'])}</span>
        </div>
        <a class="karting-map" href="{local(lang, '/visit/#festival-map')}"><span>{escape(c['map'])}</span><span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>
  <div class="karting-wrap karting-content">
    <section class="karting-practical" aria-label="{escape(c['name'])}">
      <div class="karting-track">
        <div class="karting-quantity"><strong>5</strong><span>{escape(c['karts'])}</span></div>
        <p>{escape(c['track'])}</p>
      </div>
      <div class="karting-equipment">
        <h2>{escape(c['gear'])}</h2>
        <p>{escape(c['gear_text'])}</p>
        <p class="karting-note">{escape(c['snow'])}</p>
      </div>
    </section>
    <section class="karting-partner" aria-label="{escape(c['partner'])}">
      <div>
        <p>{escape(c['partner'])}</p>
        <h2>MTÜ Time to Race</h2>
      </div>
      <img src="{LOGO}" width="783" height="233" alt="Time to Race Motorsport" loading="lazy" decoding="async">
    </section>
  </div>
  <dialog class="karting-poster-dialog" data-poster-dialog aria-label="{escape(c['poster_title'])}">
    <form method="dialog" class="karting-poster-bar">
      <button value="close">{escape(c['close'])} <span aria-hidden="true">×</span></button>
    </form>
    <img data-poster-image data-src="{ASSETS}/poster.jpg" width="1080" height="1350" alt="{escape(c['poster_title'])}">
  </dialog>
</main>'''


def render_page(lang, c, folder):
    canonical = ORIGIN + prefix(lang) + ROUTE
    image = ORIGIN + '/assets/karting/social.jpg'
    source = (folder / 'festival/hockey/index.html').read_text()
    source = source.replace('/festival/hockey/', ROUTE).replace('hockey.css', 'karting.css')
    source = re.sub(r'<script type="application/ld\+json"[^>]*>.*?</script>', '', source, flags=re.S)
    source = source.replace('</head>', f'<script defer src="{BASE}/karting.js"></script></head>')
    source = re.sub(r'<title>.*?</title>', lambda _: f'<title>{escape(c["title"])}</title>', source, count=1)
    for attribute, value in {
        'name="description"': c['description'], 'property="og:title"': c['title'],
        'property="og:description"': c['description'], 'property="og:image"': image,
    }.items():
        source, count = re.subn(r'<meta ' + attribute + r' content="[^"]*">', lambda _: f'<meta {attribute} content="{escape(value)}">', source, count=1)
        assert count == 1, attribute
    source = source.replace('<meta name="twitter:card"', f'<meta property="og:image:alt" content="{escape(c["photo"])}"><meta property="og:image:width" content="1080"><meta property="og:image:height" content="690"><meta name="twitter:card"')
    event = {
        '@context': 'https://schema.org', '@type': 'SportsEvent',
        '@id': canonical + '#event', 'name': c['name'], 'description': c['description'],
        'url': canonical, 'image': image, 'inLanguage': lang,
        'startDate': '2027-01-23T11:00:00+02:00', 'endDate': '2027-01-23T16:00:00+02:00',
        'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
        'eventStatus': 'https://schema.org/EventScheduled', 'isAccessibleForFree': True,
        'organizer': {'@type': 'Organization', 'name': 'MTÜ Time to Race'},
        'location': {'@type': 'Place', 'name': 'Suur-Lootsi Kultuurikvartal',
                     'address': {'@type': 'PostalAddress', 'addressLocality': 'Narva-Jõesuu', 'addressCountry': 'EE'}},
        'offers': {'@type': 'Offer', 'price': 0, 'priceCurrency': 'EUR', 'url': canonical},
    }
    source = source.replace('</head>', '<script type="application/ld+json">' + json.dumps(event, ensure_ascii=False).replace('<', '\\u003c') + '</script></head>')
    source = re.sub(r'<main\b.*?</main>', lambda _: body(lang, c), source, count=1, flags=re.S)
    page = folder / 'festival/karting/index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(source)


def add_card(page, card, marker, existing):
    source = page.read_text()
    if re.search(existing, source, flags=re.S):
        source = re.sub(existing, lambda _: card, source, count=1, flags=re.S)
    else:
        source, count = re.subn(marker, lambda m: m[0] + card, source, count=1, flags=re.S)
        assert count == 1, page
    page.write_text(source)


def update_listings(lang, c, folder):
    href = local(lang, ROUTE)
    photo = f'<img src="{ASSETS}/track-640.webp" width="640" height="409" alt="{escape(c["photo"])}" loading="lazy" decoding="async">'
    card = (f'<article class="experience-tile tile-karting" data-category="sport"><a href="{href}"><div class="tile-photo">{photo}</div>'
            f'<div class="tile-caption"><h2>{escape(c["card"])}</h2><span class="tile-arrow" aria-hidden="true">↗</span></div></a></article>')
    for route in ('festival/index.html', 'festival/family/index.html', 'festival/skiing/index.html'):
        add_card(folder / route, card, r'<article class="experience-tile tile-hockey".*?</article>',
                 r'<article class="experience-tile tile-karting".*?</article>')
    home = folder / 'index.html'
    article = (f'<article class="activity activity-karting" data-reveal=""><a class="activity-card-link" href="{href}" data-site-route="{ROUTE}">'
               f'<div class="photo-wrap">{photo}</div><div class="activity-caption"><h3>{escape(c["card"])}</h3>'
               '<span class="activity-arrow" aria-hidden="true">↗</span></div></a></article>')
    add_card(home, article, r'<article class="activity activity-hockey\b.*?</article>',
             r'<article class="activity activity-karting\b.*?</article>')
    source = sort_home_activities(home.read_text())
    if LOGO not in source:
        source, count = re.subn(r'(<ul class="supporter-grid"[^>]*>.*?)</ul>',
            lambda m: m[1] + f'  <li><img src="{LOGO}" width="783" height="233" alt="MTÜ Time to Race" loading="lazy" decoding="async"></li>\n    </ul>',
            source, count=1, flags=re.S)
        assert count == 1, home
    home.write_text(source)
    visit = folder / 'visit/index.html'
    source = visit.read_text()
    if 'id="festival-map"' not in source:
        source = source.replace('<section class="arrival-block page-gutter">', '<section class="arrival-block page-gutter" id="festival-map">', 1)
        source, count = re.subn(r'<a class="text-link" href="https://www.google.com/maps/search/\?api=1&amp;query=Narva-J%C3%B5esuu"[^>]*><span>.*?</span><span aria-hidden="true">↗</span></a>',
            lambda _: f'<a class="text-link" href="{VENUE_MAP}" target="_blank" rel="noopener"><span>{escape(c["map_button"])}</span><span aria-hidden="true">↗</span></a>',
            source, count=1, flags=re.S)
        assert count == 1, visit
        source = re.sub(r'(<section class="arrival-block page-gutter" id="festival-map">.*?<p class="small">)(.*?)(</p>)',
            lambda m: m[1] + m[2] + ' ' + escape(c['track_location']) + m[3], source, count=1, flags=re.S)
        visit.write_text(source)


if __name__ == '__main__':
    for lang, c in COPY.items():
        folder = DOCS / prefix(lang).lstrip('/')
        render_page(lang, c, folder)
        update_listings(lang, c, folder)
