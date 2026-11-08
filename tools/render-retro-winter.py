"""Render RETRO WINTER in the site's existing static language shells."""

import html
import json
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
ORIGIN = 'https://www.winterfest.ee'
ROUTE = '/festival/retro-winter/'
TEMPLATE = '/festival/horse-riding/'
ASSETS = BASE + '/assets/retro-winter/'
HERO = 'hero'  # Supply replacement WebP variants and social.jpg in the same folder.

COPY = {
    'et': {
        'experience': 'Sõidud ja motošõu',
        'programme_summary': 'Tasuta sõidud • Motošõu',
        'date': '23. jaanuar', 'full_date': 'Laupäev, 23. jaanuar 2027', 'free': 'Tasuta',
        'back': 'Kõik tegevused', 'programme': 'Festivali programm',
        'ride': 'Tasuta motosõidud',
        'ride_text': 'Nii lapsed kui ka täiskasvanud saavad sõita külgkorvis. Mootorratast juhib Classic Ridersi liige ja sõit kulgeb motoalal selleks mõeldud rajal.',
        'show': 'Motošõu',
        'show_text': 'Classic Ridersi sõitjad näitavad päeva jooksul oma oskusi hoogsates näidissõitudes. Sõidud toimuvad jooksvalt.',
        'photos': ('Külgkorviga retromootorratas lumisel metsateel', 'Kaks sõitjat punasel külgkorviga mootorrattal', 'Külgkorviga mootorratas paiskab kurvis lund õhku'),
        'club': 'Narva-Jõesuu motoklubi Classic Riders koondab ajalooliste mootorrataste huvilisi ja korraldab siin rahvusvahelist talverallit.',
        'website': 'Classic Ridersi veebileht', 'info': 'Praktiline info',
        'facts': ('Kuupäev', 'Kellaaeg', 'Koht', 'Sõidud', 'Näidissõidud', 'Korraldaja'),
        'place': 'Narva-Jõesuu, WINTER FESTi motoala', 'during': 'Päeva jooksul',
        'description': 'Tasuta külgkorvisõidud ja Classic Ridersi motošõu 23. jaanuaril 2027 kell 11.00–16.00 WINTER FESTil Narva-Jõesuus.',
    },
    'ru': {
        'experience': 'Катание и мотошоу',
        'programme_summary': 'Бесплатное катание • Мотошоу',
        'date': '23 января', 'full_date': 'Суббота, 23 января 2027', 'free': 'Бесплатно',
        'back': 'Все активности', 'programme': 'Программа фестиваля',
        'ride': 'Бесплатное катание',
        'ride_text': 'Дети и взрослые едут пассажирами в коляске. За рулём участник Classic Riders. Маршрут проходит по отдельной трассе в мотозоне.',
        'show': 'Мотошоу',
        'show_text': 'В течение дня мотоциклисты Classic Riders будут выходить на трассу для показательных заездов и демонстрировать свои манёвры.',
        'photos': ('Ретромотоцикл с коляской на заснеженной лесной дороге', 'Два участника ралли на красном мотоцикле с коляской', 'Мотоцикл с коляской взметает снег в повороте'),
        'club': 'Classic Riders — мотоклуб из Нарва-Йыэсуу. Он объединяет любителей исторических мотоциклов и проводит в городе международное зимнее ралли.',
        'website': 'Сайт Classic Riders', 'info': 'Практическая информация',
        'facts': ('Дата', 'Время', 'Место', 'Катание', 'Показательные заезды', 'Организатор'),
        'place': 'Нарва-Йыэсуу, мотозона WINTER FEST', 'during': 'В течение дня',
        'description': 'Бесплатные поездки в коляске ретромотоцикла и мотошоу Classic Riders на WINTER FEST в Нарва-Йыэсуу 23 января 2027 с 11:00 до 16:00.',
    },
    'en': {
        'experience': 'Rides and show',
        'programme_summary': 'Free sidecar rides • Motorcycle show',
        'date': '23 January', 'full_date': 'Saturday, 23 January 2027', 'free': 'Free',
        'back': 'All activities', 'programme': 'Festival programme',
        'ride': 'Free sidecar rides',
        'ride_text': 'Children and adults can ride in the sidecar as passengers. A Classic Riders member drives the motorcycle around a dedicated course within the motorcycle area.',
        'show': 'Motorcycle show',
        'show_text': 'Watch Classic Riders demonstrate their skills in a series of lively runs and manoeuvres throughout the day.',
        'photos': ('Vintage motorcycle and sidecar on a snowy forest road', 'Two rally participants on a red motorcycle and sidecar', 'A motorcycle and sidecar throw up snow as they turn'),
        'club': 'Classic Riders is a Narva-Jõesuu motorcycle club for vintage motorcycle enthusiasts. The club holds an international winter rally in the town.',
        'website': 'Classic Riders website', 'info': 'Practical information',
        'facts': ('Date', 'Time', 'Location', 'Sidecar rides', 'Demonstration runs', 'Organiser'),
        'place': 'Narva-Jõesuu, WINTER FEST motorcycle area', 'during': 'Throughout the day',
        'description': 'Free vintage sidecar rides and a Classic Riders motorcycle show at WINTER FEST in Narva-Jõesuu on 23 January 2027, from 11:00 to 16:00.',
    },
}


def local(lang, route):
    return ('' if lang == 'ru' else '/' + lang) + route


def esc(value):
    return html.escape(value, quote=True)


def photo(name, alt, sizes, eager=False):
    loading = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return (f'<img src="{ASSETS}{name}-750.webp" '
            f'srcset="{ASSETS}{name}-750.webp 750w, {ASSETS}{name}.webp 1500w" '
            f'sizes="{sizes}" width="1500" height="1000" alt="{esc(alt)}" {loading}>')


def figure(css_class, width, height):
    return f'<img class="{css_class}" src="{ASSETS}sidecar.svg" width="{width}" height="{height}" alt="" loading="lazy">'


def body(lang, copy):
    activity_url = BASE + local(lang, '/festival/')
    programme_url = BASE + local(lang, '/programme/') + '?day=23'
    logo = f'<img src="{ASSETS}classic-riders.png" width="100" height="100" alt="">'
    club_url = 'https://classicriders.eu/' + lang + '/'
    cards = []
    for index, (asset, key) in enumerate((('ride', 'ride'), ('show', 'show')), 1):
        image = photo(asset, copy['photos'][index], '(max-width: 760px) 92vw, 46vw')
        cards.append(f'<article class="retro-card"><div class="retro-card-image">{image}</div>'
                     f'<h3>{copy[key]}</h3><p>{copy[key + "_text"]}</p></article>')

    values = (f'<time datetime="2027-01-23">{copy["full_date"]}</time>',
              '11:00–16:00', copy['place'], copy['free'], copy['during'], 'Classic Riders')
    facts = ''.join(f'<div><dt>{key}</dt><dd>{value}</dd></div>' for key, value in zip(copy['facts'], values))
    hero = photo(HERO, copy['photos'][0], '(max-width: 760px) 92vw, (min-width: 1800px) 980px, 56vw', eager=True)
    return f'''<main id="main" class="retro-page">
  <a class="retro-back" href="{activity_url}"><span aria-hidden="true">←</span>{copy['back']}</a>
  <section class="retro-hero" aria-labelledby="retro-title">
    <div class="retro-hero-copy">
      <h1 class="retro-title" id="retro-title">RETRO <span>WINTER</span></h1>
      <div class="retro-lockup">{logo}<span>by Classic Riders</span></div>
      <div class="retro-when"><time datetime="2027-01-23">{copy['date']}</time><span>11:00–16:00</span><strong class="retro-free">{copy['free']}</strong></div>
    </div>
    <div class="retro-frame">{hero}</div>
  </section>
  <section class="retro-section" aria-labelledby="retro-experience">
    <header class="retro-section-head"><h2 id="retro-experience">{copy['experience']}</h2></header>
    <div class="retro-card-grid">{''.join(cards)}</div>
    <div class="retro-track" aria-hidden="true">{figure('retro-sidecar', 240, 128)}</div>
  </section>
  <section class="retro-section retro-end" aria-label="{copy['info']}">
    <div class="retro-club">
      <h2>Classic Riders</h2>
      <p>{copy['club']}</p>
      <a href="{club_url}">{logo}{copy['website']} <span aria-hidden="true">↗</span></a>
    </div>
    <div class="retro-info">
      <h2>{copy['info']}</h2>
      <dl>{facts}</dl>
      <a href="{programme_url}">{copy['programme']} <span aria-hidden="true">↗</span></a>
    </div>
  </section>
</main>'''


def metadata(lang, copy):
    title = 'RETRO WINTER by Classic Riders | WINTER FEST 2027'
    url = ORIGIN + local(lang, ROUTE)
    social = ORIGIN + '/assets/retro-winter/social.jpg'
    description = esc(copy['description'])
    locale = {'et': 'et_EE', 'ru': 'ru_EE', 'en': 'en_GB'}[lang]
    alt = esc(copy['photos'][0])
    alternates = '\n'.join(f'<link rel="alternate" hreflang="{key}" href="{ORIGIN + local(key, ROUTE)}">'
                           for key in COPY)
    event = {
        '@context': 'https://schema.org', '@type': 'Event', 'name': 'RETRO WINTER by Classic Riders',
        'description': copy['description'], 'url': url, 'image': social, 'inLanguage': lang,
        'startDate': '2027-01-23T11:00:00+02:00', 'endDate': '2027-01-23T16:00:00+02:00',
        'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
        'eventStatus': 'https://schema.org/EventScheduled', 'isAccessibleForFree': True,
        'location': {'@type': 'Place', 'name': 'WINTER FEST, Narva-Jõesuu',
                     'address': {'@type': 'PostalAddress', 'addressLocality': 'Narva-Jõesuu', 'addressCountry': 'EE'}},
        'organizer': {'@type': 'Organization', 'name': 'Classic Riders', 'url': 'https://classicriders.eu/'},
    }
    return f'''<title>{title}</title>
<meta name="description" content="{description}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{url}">
{alternates}
<link rel="alternate" hreflang="x-default" href="{ORIGIN + local('et', ROUTE)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Estonia Winter Fest">
<meta property="og:locale" content="{locale}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{social}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{social}">
<meta name="twitter:image:alt" content="{alt}">
<script type="application/ld+json">{json.dumps(event, ensure_ascii=False)}</script>
'''


def insert_after(path, anchor, markup, tag):
    source = path.read_text()
    source = re.sub(rf'\n?<{tag}\b[^>]*data-retro-winter=""[^>]*>.*?</{tag}>', '', source, flags=re.S)
    point = source.index(f'</{tag}>', source.index(anchor)) + len(tag) + 3
    path.write_text(source[:point] + '\n' + markup + source[point:])


def integrate(lang, copy, folder):
    url = BASE + local(lang, ROUTE)
    horse_url = BASE + local(lang, TEMPLATE)
    thumb = photo(HERO, copy['photos'][0], '(max-width: 760px) 85vw, 34vw')
    art = figure('activity-figure', 100, 86)
    summary = copy['programme_summary']
    insert_after(folder / 'festival/index.html', f'href="{horse_url}"', f'''<article class="experience-tile" data-category="family" data-retro-winter=""><a href="{url}"><div class="tile-photo">{thumb}</div><div class="tile-caption"><h2>RETRO WINTER</h2>{art}<span class="tile-arrow" aria-hidden="true">↗</span></div></a></article>''', 'article')
    insert_after(folder / 'index.html', f'href="{horse_url}" data-site-route="{TEMPLATE}"', f'''<article class="activity activity-retro-winter" data-retro-winter="" data-reveal=""><a class="activity-card-link" href="{url}" data-site-route="{ROUTE}"><div class="photo-wrap">{thumb}</div><div class="activity-caption"><h3>RETRO WINTER</h3>{art}<span class="activity-arrow" aria-hidden="true">↗</span></div></a></article>''', 'article')
    insert_after(folder / 'programme/index.html', f'href="{horse_url}"', f'''<a class="agenda-row" data-days="23" data-category="family" data-retro-winter="" href="{url}">{figure("agenda-illustration", 96, 96)}<div class="agenda-period"><span>11:00–16:00</span></div><div><h2>RETRO WINTER by Classic Riders</h2><p>{summary}</p></div><span class="agenda-arrow" aria-hidden="true">↗</span></a>''', 'a')


for lang, copy in COPY.items():
    folder = DOCS if lang == 'ru' else DOCS / lang
    source = (folder / TEMPLATE.strip('/') / 'index.html').read_text()
    source = source.replace(TEMPLATE, ROUTE).replace('horse-activity-page', 'retro-activity-page')
    source = source.replace('horse-riding.css', 'retro-winter.css').replace('horse-riding.js', 'retro-winter.js')
    source = re.sub(r'<script type="application/ld\+json">[^<]*</script>', '', source, count=1)
    source = re.sub(r'<title>.*?(?=<link rel="icon")', lambda _: metadata(lang, copy), source, flags=re.S)
    source = re.sub(r'<main\b.*?</main>', lambda _: body(lang, copy), source, flags=re.S)
    page = folder / ROUTE.strip('/') / 'index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(source)
    integrate(lang, copy, folder)

sitemap = DOCS / 'sitemap.xml'
source = sitemap.read_text()
if ROUTE not in source:
    entries = [line.replace(TEMPLATE, ROUTE) for line in source.splitlines() if TEMPLATE in line]
    sitemap.write_text(source.replace('</urlset>', '\n'.join(entries) + '\n</urlset>'))
