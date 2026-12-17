"""Render the ÄRISAUN pages with the festival site shell."""

import html
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
ORIGIN = 'https://www.winterfest.ee'
ROUTE = '/festival/arisaun/'
ASSETS = BASE + '/assets/arisaun'
REGISTRATION_URL = ''  # Set to the confirmed Google Forms URL once supplied.
SPEAKER_PHOTO = ''  # Set to the approved portrait asset path once supplied.

COPY = {
    'ru': {
        'title': 'ÄRISAUN — предпринимательский семинар в бане | WINTER FEST',
        'description': '22 января 2027 года в Нарва-Йыэсуу Евгений Тимощук проведёт бесплатный предпринимательский семинар в парной. 17:00–18:00, на эстонском языке, 80 мест.',
        'slogan': 'Горячая баня. Свежие идеи.',
        'date': '22 января 2027', 'city': 'Нарва-Йыэсуу', 'venue': 'культурный квартал Suur-Lootsi',
        'free': 'Бесплатно', 'capacity': '80 мест', 'language': 'На эстонском языке',
        'register': 'Зарегистрироваться', 'registration': 'Регистрация',
        'requirement': 'Нужна предварительная регистрация.',
        'photo': 'Деревянные полки и печи в парной мобильной бани',
        'about': 'Семинар в парной',
        'intro': 'ÄRISAUN пройдёт в парной крупнейшей мобильной бани Эстонии. Здесь можно обсудить рабочие вопросы, обменяться опытом и продолжить разговор за пределами семинара.',
        'audience': 'Встреча открыта для руководителей, владельцев бизнеса и тех, кто только планирует открыть своё дело.',
        'topics': ('Предпринимательство и развитие бизнеса', 'Перспективы Ида-Вирумаа', 'Новые идеи и сотрудничество', 'Обмен опытом и знакомства'),
        'speaker_label': 'Спикер', 'speaker': 'Евгений Тимощук',
        'bio': 'Евгений много лет проводит мероприятия и обучает взрослых, модерирует дискуссии и работает с группами.',
        'programme': 'Программа', 'tentative': 'Расписание ориентировочное.',
        'seminar': 'Предпринимательский семинар в парной.',
        'after': 'Свободное посещение бань, общение и новые знакомства.',
        'pack': 'Что взять с собой', 'items': ('Полотенце', 'Купальные принадлежности', 'Тапочки', 'Сменную одежду'),
        'amenities': 'Будут тёплые раздевалки и отапливаемая зона отдыха.',
        'cup': 'Участникам WINTER CUP тоже нужно отдельно зарегистрироваться на ÄRISAUN.',
        'registration_info': 'Участие бесплатное, всего 80 мест. Нужна предварительная регистрация.',
        'support': 'ÄRISAUN проходит в рамках WINTER FEST при поддержке городской управы Нарва-Йыэсуу.',
        'full_programme': 'Программа на 22 января',
    },
    'et': {
        'title': 'ÄRISAUN – ettevõtlusseminar leiliruumis | WINTER FEST',
        'description': '22. jaanuaril 2027 kell 17.00–18.00 toimub Narva-Jõesuus Jevgeni Timoštšuki tasuta ettevõtlusseminar leiliruumis. Seminar on eesti keeles, kohti on 80.',
        'slogan': 'Kuum saun. Värsked ideed.',
        'date': '22. jaanuar 2027', 'city': 'Narva-Jõesuu', 'venue': 'Suur-Lootsi Kultuurikvartal',
        'free': 'Tasuta', 'capacity': '80 kohta', 'language': 'Eesti keeles',
        'register': 'Registreeru', 'registration': 'Registreerimine',
        'requirement': 'Osalemiseks tuleb eelnevalt registreeruda.',
        'photo': 'Puitlava ja kerised mobiilsauna leiliruumis',
        'about': 'Seminar leiliruumis',
        'intro': 'ÄRISAUN toimub Eesti suurima mobiilsauna leiliruumis. Seal saab arutada ettevõtluse üle, jagada kogemusi ja jätkata vestlust ka pärast seminari.',
        'audience': 'Oodatud on ettevõtjad, juhid ja kõik, kes alles mõtlevad oma ettevõtte loomisele.',
        'topics': ('Ettevõtlus ja äri arendamise võimalused', 'Ida-Virumaa arenguvõimalused', 'Uued ideed ja koostöö', 'Kogemuste jagamine ja tutvused'),
        'speaker_label': 'Esineja', 'speaker': 'Jevgeni Timoštšuk',
        'bio': 'Jevgenil on pikaajaline kogemus ürituste läbiviimisel, täiskasvanute koolitamisel, arutelude modereerimisel ja rühmaprotsesside juhtimisel.',
        'programme': 'Ajakava', 'tentative': 'Ajakava on orienteeruv.',
        'seminar': 'Ettevõtlusseminar sauna leiliruumis.',
        'after': 'Vaba saunaskäik, suhtlemine ja uued tutvused.',
        'pack': 'Mida kaasa võtta', 'items': ('Rätik', 'Ujumisriided', 'Plätud', 'Vahetusriided'),
        'amenities': 'Kohapeal on soojad riietusruumid ja köetav puhkeala.',
        'cup': 'Ka WINTER CUPil osalejad peavad ÄRISAUNale eraldi registreeruma.',
        'registration_info': 'Osalemine on tasuta. Kohti on 80 ja osalemiseks tuleb eelnevalt registreeruda.',
        'support': 'ÄRISAUN on osa WINTER FESTi programmist. Üritus toimub Narva-Jõesuu Linnavalitsuse toetusel.',
        'full_programme': '22. jaanuari programm',
    },
}


def e(value):
    return html.escape(value, quote=True)


def registration(label):
    if REGISTRATION_URL:
        return f'<a class="arisaun-register" href="{e(REGISTRATION_URL)}">{e(label)} <span aria-hidden="true">↗</span></a>'
    return f'<button type="button" class="arisaun-register" disabled>{e(label)}</button>'


def body(c, prefix):
    topics = ''.join(f'<li>{e(item)}</li>' for item in c['topics'])
    items = ''.join(f'<li>{e(item)}</li>' for item in c['items'])
    portrait = (f'      <img class="arisaun-portrait" src="{BASE}{e(SPEAKER_PHOTO)}" alt="{e(c["speaker"])}" loading="lazy" decoding="async">\n'
                if SPEAKER_PHOTO else '')
    return f'''<main class="arisaun-page" id="main">
  <section class="arisaun-hero" aria-labelledby="arisaun-title">
    <div class="arisaun-wrap arisaun-hero-grid">
      <div class="arisaun-hero-copy">
        <h1 id="arisaun-title"><img src="{ASSETS}/wordmark.svg" width="339" height="174" alt="ÄRISAUN"></h1>
        <p class="arisaun-slogan">{e(c["slogan"])}</p>
        <p class="arisaun-date"><time datetime="2027-01-22">{e(c["date"])}</time><span><time datetime="17:00">17:00</time>–<time datetime="18:00">18:00</time></span></p>
        <p class="arisaun-place"><strong>{e(c["city"])}</strong><span>{e(c["venue"])}</span></p>
        <ul class="arisaun-facts" role="list"><li>{e(c["free"])}</li><li>{e(c["capacity"])}</li><li>{e(c["language"])}</li></ul>
        <div class="arisaun-action">{registration(c["register"])}<p>{e(c["requirement"])}</p></div>
      </div>
      <figure class="arisaun-cover"><img src="{ASSETS}/sauna-1480.webp" srcset="{ASSETS}/sauna-740.webp 740w, {ASSETS}/sauna-1480.webp 1480w" sizes="(max-width: 760px) calc(100vw - 32px), 56vw" width="1480" height="833" alt="{e(c["photo"])}" fetchpriority="high"></figure>
    </div>
  </section>
  <div class="arisaun-wrap arisaun-content">
    <section class="arisaun-split" aria-labelledby="arisaun-about">
      <div class="arisaun-copy">
        <h2 class="display" id="arisaun-about">{e(c["about"])}</h2>
        <p>{e(c["intro"])}</p>
        <p>{e(c["audience"])}</p>
      </div>
      <ul class="arisaun-topics">{topics}</ul>
    </section>
    <section class="arisaun-speaker" aria-labelledby="arisaun-speaker">
{portrait}      <div class="arisaun-copy">
        <p class="arisaun-label">{e(c["speaker_label"])}</p>
        <h2 class="display" id="arisaun-speaker">{e(c["speaker"])}</h2>
        <p>{e(c["bio"])}</p>
      </div>
    </section>
    <section class="arisaun-split" aria-labelledby="arisaun-programme">
      <div class="arisaun-copy">
        <h2 class="display" id="arisaun-programme">{e(c["programme"])}</h2>
        <p>{e(c["tentative"])}</p>
      </div>
      <ol class="arisaun-agenda">
        <li><span><time datetime="17:00">17:00</time>–<time datetime="17:30">17:30</time></span><p>{e(c["seminar"])}</p></li>
        <li><span><time datetime="17:30">17:30</time>–<time datetime="18:00">18:00</time></span><p>{e(c["after"])}</p></li>
      </ol>
    </section>
    <section class="arisaun-split" aria-labelledby="arisaun-pack">
      <div class="arisaun-copy"><h2 class="display" id="arisaun-pack">{e(c["pack"])}</h2><p>{e(c["amenities"])}</p></div>
      <ul class="arisaun-topics arisaun-pack">{items}</ul>
    </section>
    <section class="arisaun-signup" id="registration" aria-labelledby="arisaun-registration">
      <div class="arisaun-copy">
        <h2 class="display" id="arisaun-registration">{e(c["registration"])}</h2>
        <p>{e(c["registration_info"])}</p><p>{e(c["cup"])}</p>
      </div>
      {registration(c["register"])}
    </section>
    <section class="arisaun-support" aria-label="WINTER FEST · Narva-Jõesuu">
      <div class="arisaun-brand">
        <img src="{BASE}/assets/wordmark-horizontal-blue.svg" width="210" height="50" alt="WINTER FEST" loading="lazy">
        <img src="{BASE}/assets/partners/narva-joesuu.webp" width="300" height="375" alt="Narva-Jõesuu" loading="lazy">
      </div>
      <div class="arisaun-copy">
        <p>{e(c["support"])}</p>
        <a href="{BASE}{prefix}/programme/?day=2027-01-22">{e(c["full_programme"])} <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  </div>
</main>'''


def update_catalogue(lang):
    prefix = '' if lang == 'ru' else '/' + lang
    target = '/et' if lang == 'en' else prefix
    language = ' hreflang="et"' if lang == 'en' else ''
    page = DOCS / prefix.lstrip('/') / 'festival/index.html'
    catalogue = page.read_text()
    card = (f'<article class="experience-tile tile-arisaun" data-category="warmth"><a href="{BASE}{target}{ROUTE}"{language}>'
            f'<div class="tile-photo"><img src="{ASSETS}/sauna-740.webp" width="740" height="417" alt="" loading="lazy" decoding="async"></div>'
            '<div class="tile-caption"><h2>ÄRISAUN · <time datetime="2027-01-22">22.01</time></h2>'
            f'<img class="activity-figure" src="{BASE}/assets/13-sauna.webp" width="100" height="86" alt="" loading="lazy">'
            '<span class="tile-arrow" aria-hidden="true">↗</span></div></a></article>')
    existing = r'<article class="experience-tile tile-arisaun".*?</article>'
    if re.search(existing, catalogue, flags=re.S):
        catalogue = re.sub(existing, lambda _: card, catalogue, count=1, flags=re.S)
    else:
        sauna = r'<article class="experience-tile tile-warmth".*?</article>'
        catalogue, count = re.subn(sauna, lambda match: match[0] + card, catalogue, count=1, flags=re.S)
        assert count == 1
    catalogue = catalogue.replace('NARVA-JÕESUU · 23.01.2027', 'NARVA-JÕESUU · 22–23.01.2027')
    page.write_text(catalogue)


for lang, c in COPY.items():
    prefix = '' if lang == 'ru' else '/et'
    folder = DOCS / prefix.lstrip('/')
    template = (folder / 'festival/sauna/index.html').read_text()
    template = template.replace('/festival/sauna/', ROUTE).replace('sauna-village.css', 'arisaun.css')
    template = re.sub(r'<a [^>]+data-language="en"[^>]*>.*?</a>', '', template)
    template = re.sub(r'<link rel="alternate" hreflang="en"[^>]*>\s*', '', template)
    template = re.sub(r'<title>.*?</title>', lambda _: f'<title>{e(c["title"])}</title>', template, count=1)
    for attribute, value in {
        'name="description"': c['description'], 'property="og:title"': c['title'],
        'property="og:description"': c['description'], 'property="og:image"': ORIGIN + '/assets/arisaun/social.jpg',
        'property="og:image:alt"': c['photo'], 'property="og:image:height"': '676',
    }.items():
        template, count = re.subn(r'<meta ' + attribute + r' content="[^"]*">',
                                  lambda _: f'<meta {attribute} content="{e(value)}">', template)
        assert count == 1, attribute
    result, count = re.subn(r'<main\b.*?</main>', lambda _: body(c, prefix), template, count=1, flags=re.S)
    assert count == 1
    page = folder / 'festival/arisaun/index.html'
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(result)

for language in ('ru', 'et', 'en'):
    update_catalogue(language)
