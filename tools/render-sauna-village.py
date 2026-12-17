"""Render the localized Sauna Village pages using the festival navigation."""

from html import escape
from pathlib import Path
import re

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
ORIGIN = 'https://www.winterfest.ee'
ROUTE = '/festival/sauna/'
ART = '/assets/sauna-village/'
COPY = {
    'ru': {
        'title': 'Крупнейшая баня Эстонии на берегу моря',
        'description': 'Бесплатная банная деревня WINTER FEST в Нарва-Йыэсуу 23 января 2027 года. Мобильная баня на 100 человек, ритуалы Meresuu SPA и тёплая палатка для отдыха.',
        'date': '23 января 2027', 'date_label': 'Дата', 'hours': 'Часы работы', 'provisional': 'Предварительно',
        'place': 'Нарва-Йыэсуу', 'venue': 'культурный квартал Suur-Lootsi', 'entry': 'Посещение полностью бесплатное',
        'cover_alt': 'Визуализация банной деревни на заснеженном берегу моря',
        'about': 'Банная деревня', 'about_alt': 'Посетители сидят на деревянных полках в большой бане',
        'intro': '23 января на берегу моря откроется банная деревня WINTER FEST. В её центре — крупнейшая мобильная баня Эстонии, в которой могут париться до 100 человек одновременно. Сюда можно зайти после зимних активностей или приехать на фестиваль специально ради бани.',
        'amenities': 'Рядом будут тёплые раздевалки и отдельная отапливаемая палатка, где можно отдохнуть между заходами и после бани.',
        'rituals': 'Банные ритуалы от Meresuu SPA', 'ritual_alt': 'Банщик с двумя вениками проводит ритуал',
        'ritual_intro': 'В течение дня специалисты Meresuu SPA проведут для гостей фестиваля специальные банные ритуалы.',
        'ritual_pending': 'Расписание ритуалов опубликуем здесь ближе к фестивалю.',
        'pack': 'Что взять с собой',
        'items': ('Полотенце', 'Купальные принадлежности', 'Тапочки', 'Сменную одежду', 'Бутылку питьевой воды'),
        'visit': 'Когда лучше прийти', 'peak': '14:00–16:00',
        'peak_note': 'В это время ожидается больше всего гостей, возможны очереди. Если хочется попариться в более спокойной обстановке, приходите в первой половине дня.',
        'faq_title': 'Частые вопросы',
        'faq': (
            ('Сколько стоит посещение?', 'Посещение банной деревни полностью бесплатное.'),
            ('Сколько человек вмещает большая баня?', 'До 100 человек одновременно.'),
            ('Можно ли переодеться на месте?', 'Да, для посетителей будут тёплые раздевалки.'),
            ('Можно ли отдохнуть после бани?', 'Да, для отдыха будет отдельная отапливаемая палатка.'),
            ('Когда состоятся банные ритуалы?', 'Точное расписание появится на этой странице ближе к фестивалю.'),
        ),
        'festival': 'Банная деревня — часть WINTER FEST, крупнейшего зимнего фестиваля Эстонии.',
        'programme': 'Вся программа фестиваля',
    },
    'et': {
        'title': 'Eesti suurim saun mere ääres',
        'description': 'Tasuta saunaküla WINTER FESTil Narva-Jõesuus 23. jaanuaril 2027. Mobiilne saun 100 inimesele, Meresuu SPA saunarituaalid ja köetav puhketelk.',
        'date': '23. jaanuar 2027', 'date_label': 'Kuupäev', 'hours': 'Lahtiolekuaeg', 'provisional': 'Esialgne',
        'place': 'Narva-Jõesuu', 'venue': 'Suur-Lootsi kultuurikvartal', 'entry': 'Külastus on tasuta',
        'cover_alt': 'Illustratsioon saunakülast lumisel merekaldal',
        'about': 'Saunaküla', 'about_alt': 'Külastajad istuvad suure sauna puidust laval',
        'intro': '23. jaanuaril avatakse mere ääres WINTER FESTi saunaküla. Selle keskmes on Eesti suurim mobiilne saun, kuhu mahub korraga kuni 100 inimest. Sauna saab tulla pärast talviseid tegevusi või võtta saunaskäigu oma festivalipäeva plaani.',
        'amenities': 'Sauna kõrval on soojad riietusruumid ja eraldi köetav puhketelk, kus saab leilivõtmise vahel ja pärast sauna puhata.',
        'rituals': 'Meresuu SPA saunarituaalid', 'ritual_alt': 'Saunameister viib läbi rituaali kahe saunavihaga',
        'ritual_intro': 'Päeva jooksul viivad Meresuu SPA saunameistrid festivalikülastajatele läbi saunarituaale.',
        'ritual_pending': 'Rituaalide ajakava avaldame siin festivalile lähemal.',
        'pack': 'Mida kaasa võtta',
        'items': ('Rätik', 'Ujumisriided', 'Plätud', 'Vahetusriided', 'Pudel joogivett'),
        'visit': 'Millal tasub tulla', 'peak': '14:00–16:00',
        'peak_note': 'Sel ajal ootame kõige rohkem külastajaid ja võib tekkida järjekord. Kui soovid rahulikumat saunaskäiku, tule päeva esimeses pooles.',
        'faq_title': 'Korduma kippuvad küsimused',
        'faq': (
            ('Kui palju külastus maksab?', 'Saunaküla külastus on tasuta.'),
            ('Mitu inimest mahub suurde sauna?', 'Korraga kuni 100 inimest.'),
            ('Kas kohapeal saab riideid vahetada?', 'Jah, külastajatele on soojad riietusruumid.'),
            ('Kas pärast sauna saab puhata?', 'Jah, puhkamiseks on eraldi köetav telk.'),
            ('Millal saunarituaalid toimuvad?', 'Täpne ajakava ilmub siia lehele festivalile lähemal.'),
        ),
        'festival': 'Saunaküla kuulub Eesti suurima talvefestivali WINTER FEST programmi.',
        'programme': 'Kogu festivali programm',
    },
    'en': {
        'title': 'Estonia’s largest sauna by the sea',
        'description': 'Visit the free WINTER FEST sauna village in Narva-Jõesuu on 23 January 2027. A 100-person mobile sauna, Meresuu SPA rituals and a heated lounge tent.',
        'date': '23 January 2027', 'date_label': 'Date', 'hours': 'Opening hours', 'provisional': 'Provisional',
        'place': 'Narva-Jõesuu', 'venue': 'Suur-Lootsi Cultural Quarter', 'entry': 'Free admission',
        'cover_alt': 'Illustration of the sauna village on a snowy seashore',
        'about': 'Sauna Village', 'about_alt': 'Visitors sitting on wooden benches inside the large sauna',
        'intro': 'The WINTER FEST sauna village opens by the sea on 23 January. At its centre is Estonia’s largest mobile sauna, with room for up to 100 people at a time. Stop by after a winter activity or make the sauna the reason for your visit.',
        'amenities': 'There will be warm changing rooms and a separate heated tent where you can rest between sessions and after the sauna.',
        'rituals': 'Sauna rituals by Meresuu SPA', 'ritual_alt': 'A sauna master using two bundles of leafy branches during a ritual',
        'ritual_intro': 'Meresuu SPA sauna masters will lead special sauna rituals for festival visitors throughout the day.',
        'ritual_pending': 'We’ll publish the ritual schedule here closer to the festival.',
        'pack': 'What to bring',
        'items': ('Towel', 'Swimwear', 'Flip-flops', 'Change of clothes', 'Bottle of drinking water'),
        'visit': 'When to visit', 'peak': '14:00–16:00',
        'peak_note': 'We expect the most visitors during these hours, so there may be a queue. Come in the first half of the day for a quieter visit.',
        'faq_title': 'Frequently asked questions',
        'faq': (
            ('How much does it cost?', 'The sauna village is free to visit.'),
            ('How many people fit in the large sauna?', 'Up to 100 people at a time.'),
            ('Can I get changed on site?', 'Yes, visitors can use the warm changing rooms.'),
            ('Can I relax after the sauna?', 'Yes, there will be a separate heated tent for resting.'),
            ('When are the sauna rituals?', 'We’ll publish the full schedule on this page closer to the festival.'),
        ),
        'festival': 'The sauna village is part of WINTER FEST, Estonia’s largest winter festival.',
        'programme': 'Full festival programme',
    },
}

# When confirmed, add (time, title, description) entries to the relevant language.
RITUAL_SCHEDULE = {'ru': (), 'et': (), 'en': ()}


def prefix(lang):
    return '' if lang == 'ru' else '/' + lang


def image(name, alt, cover=False):
    if cover:
        small, large, height = 720, 1440, 810
        sizes = '(max-width: 820px) calc(100vw - 32px), (max-width: 1320px) 52vw, 650px'
        loading = 'fetchpriority="high"'
    else:
        small, large, height = 600, 1100, 734
        sizes = '(max-width: 820px) calc(100vw - 32px), (max-width: 1320px) 46vw, 590px'
        loading = 'loading="lazy" decoding="async"'
    asset = BASE + ART + name
    return (f'<img src="{asset}-{large}.webp" srcset="{asset}-{small}.webp {small}w, {asset}-{large}.webp {large}w"'
            f' sizes="{sizes}" width="{large}" height="{height}" alt="{escape(alt)}" {loading}>')


def content(lang, c):
    items = ''.join(f'<li>{escape(item)}</li>' for item in c['items'])
    faqs = '\n'.join(f'        <details><summary>{escape(question)}</summary><p>{escape(answer)}</p></details>'
                    for question, answer in c['faq'])
    slots = RITUAL_SCHEDULE[lang]
    if slots:
        rows = ''.join(f'<li><time datetime="{escape(time)}">{escape(time)}</time> <strong>{escape(title)}</strong>'
                       f'<p>{escape(detail)}</p></li>' for time, title, detail in slots)
        schedule = f'<ol class="sauna-ritual-schedule">{rows}</ol>'
    else:
        schedule = f'<p>{escape(c["ritual_pending"])}</p>'

    return f'''<main id="main" class="sauna-page">
  <section class="sauna-hero" aria-labelledby="sauna-title">
    <div class="sauna-wrap sauna-hero-grid">
      <h1 class="display" id="sauna-title">{escape(c["title"])}</h1>
      <figure class="sauna-cover">{image("village", c["cover_alt"], cover=True)}</figure>
      <div class="sauna-facts">
        <p class="sauna-entry">{escape(c["entry"])}</p>
        <dl>
          <div><dt>{escape(c["date_label"])}</dt><dd><time datetime="2027-01-23">{escape(c["date"])}</time></dd></div>
          <div><dt>{escape(c["hours"])}</dt><dd><time datetime="11:00">11:00</time>–<time datetime="18:00">18:00</time><span>{escape(c["provisional"])}</span></dd></div>
          <div class="sauna-location"><dt>{escape(c["place"])}</dt><dd>{escape(c["venue"])}</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="sauna-section sauna-wrap sauna-split sauna-about" aria-labelledby="sauna-about">
    <figure>{image("sauna", c["about_alt"])}</figure>
    <div class="sauna-copy">
      <h2 class="display" id="sauna-about">{escape(c["about"])}</h2>
      <p>{escape(c["intro"])}</p>
      <p>{escape(c["amenities"])}</p>
    </div>
  </section>
  <section class="sauna-section sauna-rituals" id="rituals" aria-labelledby="sauna-rituals">
    <div class="sauna-wrap sauna-split">
      <figure>{image("ritual", c["ritual_alt"])}</figure>
      <div class="sauna-copy">
        <h2 class="display" id="sauna-rituals">{escape(c["rituals"])}</h2>
        <p>{escape(c["ritual_intro"])}</p>
        {schedule}
      </div>
    </div>
  </section>
  <div class="sauna-section sauna-wrap sauna-split sauna-practical">
    <section class="sauna-copy" aria-labelledby="sauna-pack">
      <h2 class="display" id="sauna-pack">{escape(c["pack"])}</h2>
      <ul class="sauna-checklist" role="list">{items}</ul>
    </section>
    <section class="sauna-copy sauna-hours" aria-labelledby="sauna-visit">
      <h2 class="display" id="sauna-visit">{escape(c["visit"])}</h2>
      <p><strong>{escape(c["peak"])}</strong></p>
      <p>{escape(c["peak_note"])}</p>
    </section>
  </div>
  <section class="sauna-section sauna-wrap sauna-faq-section" aria-labelledby="sauna-faq">
    <h2 class="display" id="sauna-faq">{escape(c["faq_title"])}</h2>
    <div class="sauna-faq">
{faqs}
    </div>
  </section>
  <div class="sauna-final">
    <div class="sauna-wrap">
      <p>{escape(c["festival"])}</p>
      <a href="{BASE}{prefix(lang)}/programme/">{escape(c["programme"])} <span aria-hidden="true">↗</span></a>
    </div>
  </div>
</main>'''


def render(lang, c, template):
    title = c['title'] + ' | WINTER FEST 2027'
    source = template.replace('/festival/hockey/', ROUTE).replace('hockey.css', 'sauna-village.css')
    source = re.sub(r'<script type="application/ld\+json"[^>]*>.*?</script>', '', source, flags=re.S)
    source = re.sub(r'<title>.*?</title>', lambda _: f'<title>{escape(title)}</title>', source, count=1)
    for attribute, value in {
        'name="description"': c['description'],
        'property="og:title"': title,
        'property="og:description"': c['description'],
        'property="og:image"': ORIGIN + ART + 'village-social.jpg',
    }.items():
        source, count = re.subn(r'<meta ' + attribute + r' content="[^"]*">',
                                lambda _: f'<meta {attribute} content="{escape(value)}">', source)
        assert count == 1, attribute
    social = ('<meta property="og:image:width" content="1200">\n'
              '<meta property="og:image:height" content="675">\n'
              f'<meta property="og:image:alt" content="{escape(c["cover_alt"])}">\n')
    source = source.replace('</head>', social + '</head>', 1)
    source, count = re.subn(r'<main\b.*?</main>', lambda _: content(lang, c), source, count=1, flags=re.S)
    assert count == 1
    return source


for language, copy in COPY.items():
    folder = DOCS / prefix(language).lstrip('/')
    template = (folder / 'festival/hockey/index.html').read_text()
    page = folder / 'festival/sauna/index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(render(language, copy, template))
