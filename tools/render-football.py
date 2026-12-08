"""Render the localized winter football page using the match page layout."""

import html
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
ROUTE = '/festival/football/'
ART = '/assets/football/field'
COPY = {
    'ru': {
        'title': 'Зимний футбол',
        'date': '23 января 2027',
        'tournament': 'Детский футбольный турнир',
        'tournament_detail': 'Детские команды сыграют друг с другом в коротких таймах. Команда-победитель получит приз.',
        'tournament_unit': 'минут в тайме',
        'show_match': 'Футбольный матч звёзд',
        'show_detail': 'Два тайма, один большой кубок для победителей. Имена звёзд объявим позже.',
        'show_unit': 'минут',
        'programme': 'Вся программа фестиваля',
        'summary': '12:00–14:00 — детский турнир. 14:30–15:00 — матч звёзд.',
        'description': 'Зимний футбол 23 января 2027 в Нарва-Йыэсуу. С 12:00 до 14:00 — детский турнир, с 14:30 до 15:00 — футбольный матч звёзд.',
    },
    'et': {
        'title': 'Talvejalgpall',
        'date': '23. jaanuar 2027',
        'tournament': 'Laste jalgpalliturniir',
        'tournament_detail': 'Lastevõistkonnad mängivad omavahel lühikeste poolaegadega mänge. Võitjameeskond saab auhinna.',
        'tournament_unit': 'minutit poolaja kohta',
        'show_match': 'Jalgpallitähtede show-mäng',
        'show_detail': 'Kaks poolaega ja võitjatele suur karikas. Mängijate nimed avaldame hiljem.',
        'show_unit': 'minutit',
        'programme': 'Kogu festivali programm',
        'summary': '12.00–14.00 laste jalgpalliturniir. 14.30–15.00 jalgpallitähtede show-mäng.',
        'description': 'Talvejalgpall Narva-Jõesuus 23. jaanuaril 2027. Kell 12.00–14.00 toimub laste jalgpalliturniir, kell 14.30–15.00 jalgpallitähtede show-mäng.',
    },
    'en': {
        'title': 'Winter Football',
        'date': '23 January 2027',
        'tournament': 'Children’s football tournament',
        'tournament_detail': 'Children’s teams play each other in short halves. The winning team gets a prize.',
        'tournament_unit': 'minutes per half',
        'show_match': 'Football all-star match',
        'show_detail': 'Two halves, one big trophy for the winners. The star line-up will be announced later.',
        'show_unit': 'minutes',
        'programme': 'Full festival programme',
        'summary': '12:00–14:00 children’s tournament. 14:30–15:00 all-star match.',
        'description': 'Winter Football in Narva-Jõesuu on 23 January 2027. The children’s tournament runs from 12:00 to 14:00 and the all-star match from 14:30 to 15:00.',
    },
}


def range_markup(start, end):
    return f'<time datetime="{start}">{start}</time>–<time datetime="{end}">{end}</time>'


def body(c, prefix):
    events = (
        ('tournament', '12:00', '14:00', c['tournament'], '12', c['tournament_unit'], c['tournament_detail']),
        ('show-match', '14:30', '15:00', c['show_match'], '2 × 15', c['show_unit'], c['show_detail']),
    )
    links = []
    cards = []
    for event_id, start, end, title, minutes, unit, detail in events:
        time = range_markup(start, end)
        links.append(f'''          <a class="football-event-link" href="#{event_id}">
            <span class="football-event-time">{time}</span>
            <strong>{html.escape(title)}</strong>
            <span class="football-event-arrow" aria-hidden="true">↓</span>
          </a>''')
        cards.append(f'''      <article class="football-event" id="{event_id}" aria-labelledby="{event_id}-title">
        <p class="football-event-time">{time}</p>
        <h2 id="{event_id}-title">{html.escape(title)}</h2>
        <p class="football-duration"><strong>{minutes}</strong> {html.escape(unit)}</p>
        <p>{html.escape(detail)}</p>
      </article>''')

    return f'''<main id="main" class="hockey-page football-page">
  <section class="hockey-hero" aria-labelledby="football-title">
    <div class="hockey-wrap">
      <h1 class="display" id="football-title">{html.escape(c['title'])}</h1>
      <div class="hockey-match">
        <img class="hockey-photo football-photo" src="{BASE}{ART}-1600.webp" srcset="{BASE}{ART}-800.webp 800w, {BASE}{ART}-1600.webp 1600w" sizes="(max-width: 760px) calc(100vw - 32px), 1060px" width="1600" height="900" alt="" fetchpriority="high">
        <div class="football-event-links">
{chr(10).join(links)}
        </div>
      </div>
      <div class="hockey-info football-info">
        <div class="hockey-when">
          <time class="football-date" datetime="2027-01-23">{html.escape(c['date'])}</time>
        </div>
        <div class="hockey-place">
          <strong>Narva-Jõesuu</strong>
          <span lang="et">Suur-Lootsi Kultuurikvartal</span>
        </div>
      </div>
    </div>
  </section>
  <div class="hockey-wrap football-details">
    <div class="football-events">
{chr(10).join(cards)}
    </div>
    <a class="football-programme" href="{BASE}{prefix}/programme/">{html.escape(c['programme'])} <span aria-hidden="true">↗</span></a>
  </div>
</main>'''


def render(template, c, prefix):
    title = html.escape(c['title'])
    description = html.escape(c['description'])
    source = template.replace('/festival/hockey/', ROUTE)
    source = source.replace(f'href="{BASE}/hockey.css">', '\n'.join((
        f'href="{BASE}/hockey.css">',
        f'<link rel="stylesheet" href="{BASE}/football.css">',
    )))
    source = re.sub(r'<title>.*?</title>', f'<title>{title} | WINTER FEST 2027</title>', source)
    metadata = {
        'name="description"': description,
        'property="og:description"': description,
        'property="og:title"': title,
        'property="og:image"': f'https://www.winterfest.ee{ART}-1600.webp',
    }
    for attribute, value in metadata.items():
        source = re.sub(f'<meta {attribute} content="[^"]*">', f'<meta {attribute} content="{value}">', source)
    source = re.sub(r'<script type="application/ld\+json"[^>]*>.*?</script>', '', source, flags=re.S)
    return re.sub(r'<main\b.*?</main>', lambda _: body(c, prefix), source, flags=re.S)


def add_activity_links(directory, c, prefix):
    href = BASE + prefix + ROUTE
    title = html.escape(c['title'])
    overview = directory / 'index.html'
    source = overview.read_text(encoding='utf-8')
    if href not in source:
        tile = (
            f'<article class="experience-tile tile-football" data-category="sport"><a href="{href}">'
            f'<div class="tile-photo"><img src="{BASE}{ART}-800.webp" width="800" height="450" alt="" loading="lazy"></div>'
            f'<div class="tile-caption"><h2>{title}</h2><img class="activity-figure" src="{BASE}/assets/25-football.webp" '
            'width="100" height="86" alt="" loading="lazy"><span class="tile-arrow" aria-hidden="true">↗</span></div></a></article>'
        )
        source, count = re.subn(r'<article class="experience-tile tile-hockey".*?</article>', lambda match: match[0] + tile, source, count=1)
        if count != 1:
            raise ValueError(f'Cannot add the football activity to {overview}')
        overview.write_text(source, encoding='utf-8')

    sports = directory / 'sports/index.html'
    source = sports.read_text(encoding='utf-8')
    source, count = re.subn(
        r'(<section class="activity-detail-row"[^>]*><span class="detail-number">01</span><div>)<h3>.*?</h3><p>.*?</p>(</div><img[^>]+/25-football\.webp)',
        lambda match: match[1] + f'<h3><a href="{href}">{title} <span aria-hidden="true">↗</span></a></h3>'
        + f'<p>{html.escape(c["summary"])}</p>' + match[2],
        source, count=1,
    )
    if count != 1:
        raise ValueError(f'Cannot locate the football row in {sports}')
    sports.write_text(source, encoding='utf-8')


for lang, copy in COPY.items():
    prefix = '' if lang == 'ru' else '/' + lang
    directory = DOCS / prefix.strip('/') / 'festival'
    template = (directory / 'hockey/index.html').read_text(encoding='utf-8')
    target = directory / 'football/index.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(render(template, copy, prefix), encoding='utf-8')
    add_activity_links(directory, copy, prefix)
