#!/usr/bin/env python3
"""Render the three localised WINTER RUN pages and their legacy links."""

import html
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
BASE = '/narva-joesuu-winter-fest'
DOMAIN = 'https://www.winterfest.ee'
TABS = ['route', 'programme', 'prices', 'participant-info', 'rules']
DATA = json.loads((ROOT / 'tools/winter-run-content.json').read_text())
LABELS = {
    'ru': {
        'prices': 'Цены', 'period': 'Период регистрации', 'unit': 'м',
        'question': 'Есть вопрос о забеге?',
    },
    'et': {
        'prices': 'Hinnad', 'period': 'Registreerimisaeg', 'unit': 'm',
        'question': 'Küsimus talvejooksu kohta?',
    },
    'en': {
        'prices': 'Fees', 'period': 'Registration period', 'unit': 'm',
        'question': 'A question about the race?',
    },
}


def escape(value):
    return html.escape(str(value), quote=True)


def language_path(lang):
    return '/' if lang == 'ru' else f'/{lang}/'


def render(lang, copy):
    prefix = language_path(lang)
    folder = DOCS / prefix.strip('/') / 'winter-run'
    path = folder / 'index.html'
    old_page = path.read_text()
    shell = old_page.split('<main', 1)[0].strip()
    # Keep the shared site shell and refresh the WINTER RUN head after rendering.
    shell = re.sub(r'<body class="[^"]+"', '<body class="subpage ski-page run-page"', shell, count=1)
    shell = shell.replace('initial-scale=1"', 'initial-scale=1,viewport-fit=cover"')
    ski_css = f'<link rel="stylesheet" href="{BASE}/skiing.css">'
    run_css = f'<link rel="stylesheet" href="{BASE}/winter-run.css">'
    ski_js = f'<script defer src="{BASE}/skiing.js"></script>'
    run_js = f'<script defer src="{BASE}/winter-run.js"></script>'
    if ski_css not in shell:
        shell = shell.replace(run_css, ski_css + '\n' + run_css)
    if ski_js not in shell:
        shell = shell.replace(run_js, ski_js + '\n' + run_js)

    contact = (DOCS / prefix.strip('/') / 'contact/index.html').read_text()
    footer_start = contact.index('<footer')
    footer = contact[footer_start:contact.index('</footer>', footer_start) + len('</footer>')]
    labels = LABELS[lang]
    booking = f'https://fienta.com/{"ru" if lang == "ru" else "et"}/winter-run-2027-talvine-jooks'
    travel = f'{BASE}{prefix}visit/travel/'
    panel_titles = dict(zip(TABS, [copy['nav'][2], copy['nav'][1], labels['prices'], copy['nav'][3], copy['nav'][4]]))
    kids = f'{escape(copy["kids"])} · 300 {labels["unit"]}'

    def register(extra=''):
        classes = 'ski-register fienta-embed' + (f' {extra}' if extra else '')
        return (f'<a class="{classes}" href="{booking}">{escape(copy["register"])}'
                '<span aria-hidden="true">↗</span></a>')

    def disclosures(entries, numbered=False):
        rows = []
        for i, (title, body) in enumerate(entries, start=1):
            title = f'{i}. {title}' if numbered else title
            initial = ' open' if not numbered and i == 1 else ''
            rows.append(
                f'      <details{initial}><summary>{escape(title)}<span aria-hidden="true">+</span></summary>\n'
                f'        <p>{escape(body)}</p>\n'
                '      </details>'
            )
        return '\n'.join(rows)

    tabs = []
    for panel, title in panel_titles.items():
        active = ' class="is-active"' if panel == 'route' else ''
        tabs.append(f'  <a id="ski-tab-{panel}" data-ski-tab="{panel}" href="#{panel}"{active}>{escape(title)}</a>')
    times = '\n'.join(
        f'      <li><span class="ski-schedule-time">{escape(time)}</span>'
        f'<div><h2>{escape(title)}</h2><p>{escape(note)}</p></div></li>'
        for time, title, note in sorted(copy['times'], key=lambda row: re.search(r'\d\d:\d\d', row[0]).group())
    )
    fees = []
    for title, fee, ended, *cutoff in copy['ticketTiers']:
        tier_class = ' class="is-sold"' if ended else ''
        status = f'<small>{escape(copy["soldOut"])}</small>' if ended else ''
        deadline = f' data-run-price-deadline="{escape(cutoff[0])}"' if cutoff else ''
        fees.append(f'        <tr{tier_class}{deadline}><th scope="row">{escape(title)}{status}</th><td>{fee} €</td></tr>')
    tab_links = '\n'.join(tabs)
    fee_rows = '\n'.join(fees)
    route_photo = f'{BASE}/assets/winter-run-route.webp'
    poster = f'{BASE}/assets/winter-run-medal-poster.webp'
    main = f'''
<main id="main" class="ski-main run-main">
  <section class="ski-hero run-hero" aria-labelledby="run-title">
    <h1 id="run-title" class="ski-sr">WINTER RUN</h1>
    <div class="run-hero-artwork">
      <a class="run-hero-photo" href="{poster}" target="_blank" rel="noopener" title="{escape(copy["posterOpen"])}">
        <img src="{poster}" srcset="{BASE}/assets/winter-run-medal-poster-1000.webp 1000w, {poster} 1672w" sizes="100vw" width="1672" height="941" alt="{escape(copy["posterAlt"])}" fetchpriority="high">
      </a>
    </div>
    <div class="ski-hero-bottom run-hero-bottom">
      <div class="run-hero-details">
        <p><time datetime="2027-01-23">{escape(copy["date"])}</time><span>{escape(copy["place"])}</span></p>
        <p><strong>{escape(copy["adult"])}</strong><span>{kids}</span></p>
      </div>
      <div class="ski-hero-action">{register()}</div>
    </div>
  </section>
  <nav class="ski-jump run-jump" aria-label="{escape(copy["menu"])}">
{tab_links}
  </nav>
  <div class="ski-panels ski-container" id="ski-content">
    <section class="ski-panel ski-route-panel run-route-panel" id="route" aria-label="{escape(panel_titles["route"])}">
      <div class="run-route-description">
        <h2>{escape(copy["homeNextTitle"])}</h2>
        <p>{escape(copy["routeIntro"])}</p>
        <p>{escape(copy["routeSimple"])}</p>
        <a class="ski-outline-button" href="{travel}">{escape(copy["travel"])}<span aria-hidden="true">↗</span></a>
      </div>
      <figure class="run-map">
        <a href="{route_photo}" target="_blank" rel="noopener" aria-label="{escape(copy["zoom"])}">
          <img src="{route_photo}" alt="{escape(copy["map"])}" width="1054" height="1528" loading="lazy" decoding="async">
          <span>{escape(copy["zoom"])} <span aria-hidden="true">↗</span></span>
        </a>
      </figure>
    </section>
    <section class="ski-panel ski-programme-panel" id="programme" aria-label="{escape(panel_titles["programme"])}">
      <ol class="ski-schedule">
{times}
      </ol>
    </section>
    <section class="ski-panel ski-prices-panel" id="prices" aria-labelledby="run-prices-title">
      <h2 id="run-prices-title">{escape(copy["priceHeading"])}</h2>
      <table class="ski-fees-table run-fees-table">
        <thead><tr><th scope="col">{escape(labels["period"])}</th><th scope="col">{escape(copy["adult"])}</th></tr></thead>
        <tbody>
{fee_rows}
        </tbody>
      </table>
      <p class="run-kids-fee"><span>{kids}</span><strong>{copy["kidsFee"]} €</strong></p>
    </section>
    <section class="ski-panel ski-rules-panel run-info-panel" id="participant-info" aria-labelledby="run-info-title">
      <h2 id="run-info-title">{escape(copy["nav"][3])}</h2>
      <p class="run-panel-intro">{escape(copy["infoIntro"])}</p>
      <div class="run-accordion">
{disclosures(copy["info"])}
      </div>
      <a class="ski-outline-button" href="{travel}">{escape(copy["travel"])}<span aria-hidden="true">↗</span></a>
    </section>
    <section class="ski-panel ski-rules-panel run-rules-panel" id="rules" aria-labelledby="run-rules-title">
      <div class="run-rules-head">
        <div>
          <h2 id="run-rules-title">{escape(copy["nav"][4])}</h2>
          <p class="run-panel-intro">{escape(copy["rulesIntro"])}</p>
        </div>
        <button class="ski-outline-button" type="button" data-run-print>{escape(copy["print"])}<span aria-hidden="true">↗</span></button>
      </div>
      <div class="run-accordion">
{disclosures(copy["rules"], numbered=True)}
      </div>
    </section>
  </div>
  <div class="ski-contact ski-container">
    <div><p>{escape(labels["question"])}</p><a href="mailto:info@winterfest.ee">info@winterfest.ee<span aria-hidden="true">↗</span></a></div>
    {register("ski-bottom-register")}
  </div>
  <div class="ski-mobile-register">{register()}</div>
</main>
'''
    path.write_text(shell + main + footer + '\n</body></html>\n')

    for panel in TABS:
        if panel == 'prices':
            continue
        legacy = folder / panel
        legacy.mkdir(parents=True, exist_ok=True)
        target = f'{BASE}{prefix}winter-run/#{panel}'
        canonical = f'{DOMAIN}{prefix}winter-run/'
        title = f'WINTER RUN · {escape(panel_titles[panel])}'
        price_link = (f'<p><a href="{BASE}{prefix}winter-run/#prices">{escape(labels["prices"])}</a></p>'
                      if panel == 'participant-info' else '')
        (legacy / 'index.html').write_text(f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{title}</title>
  <link rel="canonical" href="{canonical}">
  <meta name="robots" content="noindex,follow">
  {run_js}
  <noscript><meta http-equiv="refresh" content="0;url={target}"></noscript>
</head>
<body>
  <main><p><a class="run-redirect" href="{target}">{title}</a></p>{price_link}</main>
</body>
</html>
''')


for language, content in DATA.items():
    render(language, content)
subprocess.run(['node', str(ROOT / 'tools/prepare-search.mjs'), '--winter-run'], check=True)
print('Rendered WINTER RUN in RU / ET / EN and connected legacy links.')
