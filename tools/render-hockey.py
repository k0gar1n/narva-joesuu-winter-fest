"""Render the localized hockey match page and its activity links."""

import html
import json
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
ORIGIN = 'https://www.winterfest.ee'
ROUTE = '/festival/hockey/'
ART = '/assets/hockey/match'
COPY = {
    'ru': {
        'match': 'Хоккейный матч', 'card': 'Хоккейный матч U8',
        'date': '23 января 2027', 'free': 'Вход свободный', 'admission': 'Зрителям регистрация не нужна.',
        'place': 'Открытый каток у моря', 'schedule': 'Расписание катка',
        'narva': 'Нарва', 'kohta': 'Кохтла-Ярве',
        'photo': 'Афиша матча с эмблемами клубов и юными хоккеистами на катке у моря',
        'public': 'Свободное катание', 'skaters': 'Показательные выступления фигуристов', 'reopen': 'Свободное катание возобновляется',
        'before': 'Можно выйти на лёд до начала выступлений фигуристов.',
        'performance': 'На время выступлений и хоккейного матча свободное катание приостанавливается.',
        'game': 'Хоккеисты Narva PSK и SK Viru Sputnik сыграют 3 на 3. Матч длится 30 минут.',
        'after': 'После матча каток снова открыт для посетителей до 18:00.',
        'organizer': 'Организатор',
        'description': 'Хоккейный матч Narva PSK vs SK Viru Sputnik (U8) 23 января 2027 с 14:00 до 14:30 на открытом катке WINTER FEST в Нарва-Йыэсуу. Вход свободный.',
    },
    'et': {
        'match': 'Jäähokimäng', 'card': 'U8 jäähokimäng',
        'date': '23. jaanuar 2027', 'free': 'Sissepääs tasuta', 'admission': 'Pealtvaatajatel pole vaja registreeruda.',
        'place': 'Mereäärne väliliuväli', 'schedule': 'Uisuväljaku ajakava',
        'narva': 'Narva', 'kohta': 'Kohtla-Järve',
        'photo': 'Mängu plakat klubide logode ja mereäärsel välijääl mängivate noorte hokimängijatega',
        'public': 'Vaba uisutamine', 'skaters': 'Iluuisutajate näidisesinemised', 'reopen': 'Vaba uisutamine jätkub',
        'before': 'Jää on uisutajatele avatud kuni iluuisutajate etteastete alguseni.',
        'performance': 'Iluuisutajate etteastete ja hokimängu ajaks vaba uisutamine peatub.',
        'game': 'Narva PSK ja SK Viru Sputnik mängivad kolm kolme vastu. Mäng kestab 30 minutit.',
        'after': 'Pärast mängu on jää jälle kõigile avatud kuni kella 18.00-ni.',
        'organizer': 'Korraldaja',
        'description': 'Narva PSK ja SK Viru Sputniku U8 jäähokimäng 23. jaanuaril 2027 kell 14.00–14.30 WINTER FESTi väliliuväljakul Narva-Jõesuus. Sissepääs on tasuta.',
    },
    'en': {
        'match': 'Ice Hockey Match', 'card': 'U8 Ice Hockey Match',
        'date': '23 January 2027', 'free': 'Free entry', 'admission': 'Spectators can come without registering.',
        'place': 'Outdoor rink by the sea', 'schedule': 'Ice rink schedule',
        'narva': 'Narva', 'kohta': 'Kohtla-Järve',
        'photo': 'Match poster showing the team crests and young hockey players at a seaside rink',
        'public': 'Public skating', 'skaters': 'Figure skating performances', 'reopen': 'Public skating resumes',
        'before': 'The rink is open to everyone until the figure skating performances.',
        'performance': 'Public skating pauses for the figure skating performances and the hockey match.',
        'game': 'Narva PSK and SK Viru Sputnik play 3-on-3. The match lasts 30 minutes.',
        'after': 'The rink reopens for public skating after the match and stays open until 18:00.',
        'organizer': 'Organiser',
        'description': 'U8 ice hockey match between Narva PSK and SK Viru Sputnik on 23 January 2027, 14:00–14:30, at the outdoor WINTER FEST rink in Narva-Jõesuu. Free entry.',
    },
}


def esc(value):
    return html.escape(value, quote=True)


def language_path(lang):
    return '' if lang == 'ru' else '/' + lang


def local(lang, route):
    return BASE + language_path(lang) + route


def range_markup(start, end):
    return f'<time datetime="{start}">{start}</time>–<time datetime="{end}">{end}</time>'


def body(c):
    slots = [
        ('11:00', '13:45', c['public'], c['before']),
        ('13:45', '14:00', c['skaters'], c['performance']),
        ('14:00', '14:30', c['card'], c['game']),
        ('14:30', '18:00', c['reopen'], c['after']),
    ]
    rows = []
    for start, end, title, detail in slots:
        current = ' hockey-slot--match' if start == '14:00' else ''
        rows.append(f'''        <details class="hockey-slot{current}" name="hockey-schedule">
          <summary><span class="hockey-slot-time">{range_markup(start, end)}</span><strong>{esc(title)}</strong><span class="hockey-toggle" aria-hidden="true"></span></summary>
          <p>{esc(detail)}</p>
        </details>''')
    return f'''<main id="main" class="hockey-page">
  <section class="hockey-hero" aria-labelledby="hockey-title">
    <div class="hockey-wrap">
      <h1 class="display" id="hockey-title">{esc(c['match'])}</h1>
      <div class="hockey-match">
        <img class="hockey-photo" src="{BASE}{ART}-1920.webp" srcset="{BASE}{ART}-960.webp 960w, {BASE}{ART}-1920.webp 1920w" sizes="(max-width: 800px) 100vw, 1160px" width="1920" height="1080" alt="{esc(c['photo'])}" fetchpriority="high">
        <div class="hockey-teams">
          <div class="hockey-team"><strong>Narva PSK</strong><span>{esc(c['narva'])}</span></div>
          <span class="hockey-format">U8 <span aria-hidden="true">·</span> 3 × 3</span>
          <div class="hockey-team"><strong>SK Viru Sputnik</strong><span>{esc(c['kohta'])}</span></div>
        </div>
      </div>
      <div class="hockey-info">
        <div class="hockey-when">
          <time datetime="2027-01-23">{esc(c['date'])}</time>
          <strong class="hockey-clock">{range_markup('14:00', '14:30')}</strong>
        </div>
        <div class="hockey-place">
          <span>{esc(c['place'])}</span>
          <strong>Narva-Jõesuu</strong>
          <span lang="et">Suur-Lootsi Kultuurikvartal</span>
        </div>
        <div class="hockey-admission"><strong>{esc(c['free'])}</strong><span>{esc(c['admission'])}</span></div>
      </div>
    </div>
  </section>
  <section class="hockey-schedule hockey-wrap" id="rink-schedule" aria-labelledby="rink-schedule-title">
    <h2 class="display" id="rink-schedule-title">{esc(c['schedule'])}</h2>
    <div class="hockey-agenda">
{chr(10).join(rows)}
      <p class="hockey-organizer">{esc(c['organizer'])} · MTÜ Noorteaeg</p>
    </div>
  </section>
</main>'''


def render(lang, c, template):
    title = f"{c['match']} — Narva PSK vs SK Viru Sputnik (U8)"
    canonical = ORIGIN + language_path(lang) + ROUTE
    description = c['description']
    image = ORIGIN + ART + '-1920.webp'
    source = template.replace('/festival/skating/', ROUTE)
    source = source.replace('skating.css', 'hockey.css')
    source = re.sub(r'<script defer src="[^"]+/skating\.js"></script>', '', source)
    source = re.sub(r'<script type="application/ld\+json"[^>]*>.*?</script>', '', source, flags=re.S)
    source = re.sub(r'<title>.*?</title>', f'<title>{esc(title)} | WINTER FEST 2027</title>', source)
    for attribute, value in {
        'name="description"': description,
        'property="og:title"': title,
        'property="og:description"': description,
        'property="og:image"': image,
    }.items():
        source = re.sub(r'<meta ' + attribute + r' content="[^"]*">', f'<meta {attribute} content="{esc(value)}">', source)
    source = re.sub(r'<main\b.*?</main>', lambda _: body(c), source, flags=re.S)
    event = {
        '@context': 'https://schema.org', '@type': 'SportsEvent', '@id': canonical + '#match',
        'name': title, 'description': description, 'url': canonical, 'image': image, 'inLanguage': lang,
        'startDate': '2027-01-23T14:00:00+02:00', 'endDate': '2027-01-23T14:30:00+02:00',
        'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
        'eventStatus': 'https://schema.org/EventScheduled', 'isAccessibleForFree': True,
        'competitor': [{'@type': 'SportsTeam', 'name': name} for name in ('Narva PSK', 'SK Viru Sputnik')],
        'organizer': {'@type': 'Organization', 'name': 'MTÜ Noorteaeg', 'url': 'https://noorteaeg.ee'},
        'location': {'@type': 'Place', 'name': 'Suur-Lootsi Kultuurikvartal',
                     'address': {'@type': 'PostalAddress', 'addressLocality': 'Narva-Jõesuu', 'addressCountry': 'EE'}},
    }
    script = '<script type="application/ld+json">' + json.dumps(event, ensure_ascii=False).replace('<', '\\u003c') + '</script>'
    return source.replace('</head>', script + '</head>')


def add_rink_link(lang, c, rink):
    href = local(lang, ROUTE)
    if href not in rink:
        link = f'<p><a class="rink-programme" href="{href}">{esc(c["card"])} · 14:00 <span aria-hidden="true">↗</span></a></p>'
        rink, count = re.subn(r'(<div class="rink-day-copy">.*?</a>)(</div>)', lambda m: m[1] + link + m[2], rink, count=1)
        if count != 1:
            raise ValueError(f'Cannot add the hockey link to skating ({lang})')
    return rink


def add_activity_card(lang, c, page):
    href = local(lang, ROUTE)
    if href in page:
        return page
    tile = f'''<article class="experience-tile tile-hockey" data-category="sport"><a href="{href}"><div class="tile-photo"><img src="{BASE}{ART}-960.webp" width="960" height="540" alt="" loading="lazy" decoding="async"></div><div class="tile-caption"><h2>{esc(c['card'])}</h2><img class="activity-figure" src="{BASE}/assets/06-hockey.webp" width="100" height="86" alt="" loading="lazy"><span class="tile-arrow" aria-hidden="true">↗</span></div></a></article>'''
    page, count = re.subn(r'<article class="experience-tile tile-skating".*?</article>', lambda m: m[0] + tile, page, count=1)
    if count != 1:
        raise ValueError(f'Cannot find a skating card ({lang})')
    return page


for lang, copy in COPY.items():
    folder = DOCS / language_path(lang).strip('/')
    rink_file = folder / 'festival/skating/index.html'
    rink_template = rink_file.read_text()
    page = folder / ROUTE.strip('/') / 'index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(render(lang, copy, rink_template))
    rink_file.write_text(add_rink_link(lang, copy, rink_template))
    for relative in ('festival/index.html', 'festival/family/index.html', 'festival/sports/index.html', 'festival/skiing/index.html'):
        index = folder / relative
        index.write_text(add_activity_card(lang, copy, index.read_text()))
