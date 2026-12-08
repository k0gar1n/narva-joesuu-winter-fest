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
        'friendly': 'Товарищеский', 'match': 'хоккейный матч', 'card': 'Хоккейный матч U8',
        'date': '23 января 2027', 'free': 'Вход свободный', 'admission': 'Зрителям регистрация не нужна.',
        'place': 'Открытый каток у моря', 'calendar': 'В календарь', 'directions': 'Как добраться',
        'schedule': 'Расписание катка', 'programme': 'Программа фестиваля',
        'narva': 'Нарва', 'kohta': 'Кохтла-Ярве',
        'photo': 'Афиша матча с эмблемами клубов и юными хоккеистами на катке у моря',
        'intro': 'Юные хоккеисты из Нарвы и Кохтла-Ярве сыграют 3 на 3 на открытом льду у Балтийского моря. Приходите поддержать команды.',
        'public': 'Свободное катание', 'skaters': 'Показательные выступления фигуристов', 'reopen': 'Свободное катание возобновляется',
        'before': 'Можно выйти на лёд до начала выступлений фигуристов.',
        'performance': 'На время выступлений и хоккейного матча свободное катание приостанавливается.',
        'game': 'Товарищеский матч команд U8 в формате 3 на 3. Игра длится 30 минут.',
        'after': 'После матча каток снова открыт для посетителей до 18:00.',
        'details': 'О катке', 'organizer': 'Организатор',
        'description': 'Товарищеский хоккейный матч Narva PSK vs SK Viru Sputnik (U8) 23 января 2027 с 14:00 до 14:30 на открытом катке WINTER FEST в Нарва-Йыэсуу. Вход свободный.',
    },
    'et': {
        'friendly': 'Jäähoki', 'match': 'sõpruskohtumine', 'card': 'U8 jäähokimäng',
        'date': '23. jaanuar 2027', 'free': 'Sissepääs tasuta', 'admission': 'Pealtvaatajatel pole vaja registreeruda.',
        'place': 'Mereäärne väliliuväli', 'calendar': 'Lisa kalendrisse', 'directions': 'Kuidas kohale jõuda',
        'schedule': 'Uisuväljaku ajakava', 'programme': 'Festivali programm',
        'narva': 'Narva', 'kohta': 'Kohtla-Järve',
        'photo': 'Mängu plakat klubide logode ja mereäärsel välijääl mängivate noorte hokimängijatega',
        'intro': 'Narva ja Kohtla-Järve noored hokimängijad kohtuvad mereäärsel välijääl mängus kolm kolme vastu. Tule võistkondadele kaasa elama.',
        'public': 'Vaba uisutamine', 'skaters': 'Iluuisutajate näidisesinemised', 'reopen': 'Vaba uisutamine jätkub',
        'before': 'Jää on uisutajatele avatud kuni iluuisutajate etteastete alguseni.',
        'performance': 'Iluuisutajate etteastete ja hokimängu ajaks vaba uisutamine peatub.',
        'game': 'U8 vanuseklassi sõprusmäng kolm kolme vastu kestab 30 minutit.',
        'after': 'Pärast mängu on jää jälle kõigile avatud kuni kella 18.00-ni.',
        'details': 'Uisuväljaku info', 'organizer': 'Korraldaja',
        'description': 'Narva PSK ja SK Viru Sputniku U8 jäähoki sõpruskohtumine 23. jaanuaril 2027 kell 14.00–14.30 WINTER FESTi väliliuväljakul Narva-Jõesuus. Sissepääs on tasuta.',
    },
    'en': {
        'friendly': 'Friendly', 'match': 'Ice Hockey Match', 'card': 'U8 Ice Hockey Match',
        'date': '23 January 2027', 'free': 'Free entry', 'admission': 'Spectators can come without registering.',
        'place': 'Outdoor rink by the sea', 'calendar': 'Add to calendar', 'directions': 'Getting here',
        'schedule': 'Ice rink schedule', 'programme': 'Festival programme',
        'narva': 'Narva', 'kohta': 'Kohtla-Järve',
        'photo': 'Match poster showing the team crests and young hockey players at a seaside rink',
        'intro': 'Young players from Narva and Kohtla-Järve meet for a 3-on-3 game on outdoor ice by the Baltic Sea. Come and cheer on the teams.',
        'public': 'Public skating', 'skaters': 'Figure skating performances', 'reopen': 'Public skating resumes',
        'before': 'The rink is open to everyone until the figure skating performances.',
        'performance': 'Public skating pauses for the figure skating performances and the hockey match.',
        'game': 'The friendly U8 match is played 3-on-3 and lasts 30 minutes.',
        'after': 'The rink reopens for public skating after the match and stays open until 18:00.',
        'details': 'Rink information', 'organizer': 'Organiser',
        'description': 'Friendly U8 ice hockey match between Narva PSK and SK Viru Sputnik on 23 January 2027, 14:00–14:30, at the outdoor WINTER FEST rink in Narva-Jõesuu. Free entry.',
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


def body(lang, c):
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
  <section class="hockey-hero hockey-wrap" aria-labelledby="hockey-title">
    <div class="hockey-heading">
      <h1 class="display" id="hockey-title"><span>{esc(c['friendly'])}</span> {esc(c['match'])}</h1>
    </div>
    <div class="hockey-match">
      <img class="hockey-photo" src="{BASE}{ART}-1920.webp" srcset="{BASE}{ART}-960.webp 960w, {BASE}{ART}-1920.webp 1920w" sizes="(max-width: 960px) 96vw, 65vw" width="1920" height="1080" alt="{esc(c['photo'])}" fetchpriority="high">
      <div class="hockey-teams">
        <div><strong>Narva PSK</strong><span>{esc(c['narva'])}</span></div>
        <span class="hockey-versus">VS</span>
        <div><strong>SK Viru Sputnik</strong><span>{esc(c['kohta'])}</span></div>
      </div>
    </div>
    <div class="hockey-info">
      <div class="hockey-when">
        <time datetime="2027-01-23">{esc(c['date'])}</time>
        <strong class="hockey-clock">{range_markup('14:00', '14:30')}</strong>
        <span class="hockey-format">U8 <span aria-hidden="true">·</span> 3 × 3</span>
      </div>
      <p class="hockey-admission"><strong>{esc(c['free'])}</strong><span>{esc(c['admission'])}</span></p>
      <p class="hockey-place">{esc(c['place'])}<br><span>Narva-Jõesuu · Suur-Lootsi Kultuurikvartal</span></p>
      <div class="hockey-actions">
        <a class="button" href="{BASE}{ROUTE}match.ics" download><span>{esc(c['calendar'])}</span><span aria-hidden="true">+</span></a>
        <a class="text-link" href="{local(lang, '/visit/travel/')}"><span>{esc(c['directions'])}</span><span class="brand-arrow" aria-hidden="true"></span></a>
      </div>
    </div>
  </section>
  <section class="hockey-schedule hockey-wrap" id="rink-schedule" aria-labelledby="rink-schedule-title">
    <div>
      <h2 class="display" id="rink-schedule-title">{esc(c['schedule'])}</h2>
      <p class="hockey-intro">{esc(c['intro'])}</p>
    </div>
    <div class="hockey-agenda">
{chr(10).join(rows)}
      <nav class="hockey-links" aria-label="{esc(c['schedule'])}">
        <a class="text-link" href="{local(lang, '/festival/skating/')}"><span>{esc(c['details'])}</span><span class="brand-arrow" aria-hidden="true"></span></a>
        <a class="text-link" href="{local(lang, '/programme/')}"><span>{esc(c['programme'])}</span><span class="brand-arrow" aria-hidden="true"></span></a>
      </nav>
      <p class="hockey-organizer">{esc(c['organizer'])} · MTÜ Noorteaeg</p>
    </div>
  </section>
</main>'''


def render(lang, c, template):
    title = f"{c['friendly']} {c['match']} — Narva PSK vs SK Viru Sputnik (U8)"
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
    source = re.sub(r'<main\b.*?</main>', lambda _: body(lang, c), source, flags=re.S)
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


def add_links(lang, c, rink, catalogue):
    href = local(lang, ROUTE)
    if href not in rink:
        link = f'<p><a class="rink-programme" href="{href}">{esc(c["card"])} · 14:00 <span aria-hidden="true">↗</span></a></p>'
        rink, count = re.subn(r'(<div class="rink-day-copy">.*?</a>)(</div>)', lambda m: m[1] + link + m[2], rink, count=1)
        if count != 1:
            raise ValueError(f'Cannot add the hockey link to skating ({lang})')
    if href not in catalogue:
        tile = f'''<article class="experience-tile tile-hockey" data-category="sport"><a href="{href}"><div class="tile-photo"><img src="{BASE}{ART}-960.webp" width="960" height="540" alt="" loading="lazy" decoding="async"></div><div class="tile-caption"><h2>{esc(c['card'])}</h2><img class="activity-figure" src="{BASE}/assets/06-hockey.webp" width="100" height="86" alt="" loading="lazy"><span class="tile-arrow" aria-hidden="true">↗</span></div></a></article>'''
        catalogue, count = re.subn(r'<article class="experience-tile tile-skating".*?</article>', lambda m: m[0] + tile, catalogue, count=1)
        if count != 1:
            raise ValueError(f'Cannot add the hockey card to activities ({lang})')
    return rink, catalogue


for lang, copy in COPY.items():
    folder = DOCS / language_path(lang).strip('/')
    rink_file = folder / 'festival/skating/index.html'
    catalogue_file = folder / 'festival/index.html'
    rink_template = rink_file.read_text()
    page = folder / ROUTE.strip('/') / 'index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(render(lang, copy, rink_template))
    rink, catalogue = add_links(lang, copy, rink_template, catalogue_file.read_text())
    rink_file.write_text(rink)
    catalogue_file.write_text(catalogue)
