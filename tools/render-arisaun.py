"""Render the ÄRISAUN pages with the festival site shell."""

import html
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
ORIGIN = 'https://www.winterfest.ee'
ROUTE = '/festival/arisaun/'
ASSETS = BASE + '/assets/arisaun'
REGISTRATION_URL = 'https://forms.gle/4Knud4YepYyaETJN8'

COPY = {
    'ru': {
        'title': 'ÄRISAUN — предпринимательский семинар в бане | WINTER FEST',
        'description': '22 января 2027 года в Нарва-Йыэсуу Евгений Тимощук проведёт бесплатный предпринимательский семинар в парной. 17:00–18:00, на эстонском языке, 80 мест.',
        'slogan': 'Горячая баня. Свежие идеи.',
        'date': '22 января 2027', 'city': 'Нарва-Йыэсуу', 'venue': 'Культурный квартал Suur-Lootsi',
        'free': 'Бесплатно', 'capacity': '80 мест', 'language': 'Семинар на эстонском языке',
        'register': 'Зарегистрироваться', 'registration': 'Регистрация',
        'requirement': 'Нужна предварительная регистрация.',
        'photo': 'Гости в парной мобильной бани',
        'about': 'Семинар в парной',
        'intro': 'Предпринимательская встреча в парной крупнейшей мобильной бани Эстонии. Можно прийти со своим опытом или с первой идеей для бизнеса.',
        'topics_label': 'Темы встречи', 'topics': ('Предпринимательство и развитие бизнеса', 'Перспективы Ида-Вирумаа', 'Новые идеи и сотрудничество', 'Обмен опытом и знакомства'),
        'speaker_label': 'Спикер', 'speaker': 'Евгений Тимощук',
        'bio': 'Евгений много лет проводит мероприятия и тренинги для взрослых, ведёт дискуссии и групповую работу.',
        'programme': 'Программа', 'tentative': 'Расписание ориентировочное.',
        'seminar': 'Предпринимательский семинар в парной.',
        'after': 'Свободное посещение бань, общение и новые знакомства.',
        'pack': 'Что взять с собой', 'items': ('Полотенце', 'Купальные принадлежности', 'Тапочки', 'Сменную одежду'),
        'amenities': 'Будут тёплые раздевалки и отапливаемая зона отдыха.',
        'cup': 'Участникам WINTER CUP тоже нужно отдельно зарегистрироваться на ÄRISAUN.',
        'support': 'ÄRISAUN проходит в рамках WINTER FEST при поддержке городской управы Нарва-Йыэсуу.',
        'full_programme': 'Программа на 22 января',
    },
    'et': {
        'title': 'ÄRISAUN – ettevõtlusseminar leiliruumis | WINTER FEST',
        'description': '22. jaanuaril 2027 kell 17.00–18.00 toimub Narva-Jõesuus Jevgeni Timoštšuki tasuta ettevõtlusseminar leiliruumis. Seminar on eesti keeles, kohti on 80.',
        'slogan': 'Kuum saun. Värsked ideed.',
        'date': '22. jaanuar 2027', 'city': 'Narva-Jõesuu', 'venue': 'Suur-Lootsi Kultuurikvartal',
        'free': 'Tasuta', 'capacity': '80 kohta', 'language': 'Seminar toimub eesti keeles',
        'register': 'Registreeru', 'registration': 'Registreerimine',
        'requirement': 'Osalemiseks tuleb eelnevalt registreeruda.',
        'photo': 'Külastajad mobiilsauna leiliruumis',
        'about': 'Seminar leiliruumis',
        'intro': 'Ettevõtluskohtumine Eesti suurima mobiilsauna leiliruumis. Oodatud on nii kogenud ettevõtjad kui ka need, kel on alles esimene äriidee.',
        'topics_label': 'Kohtumise teemad', 'topics': ('Ettevõtlus ja äri arendamise võimalused', 'Ida-Virumaa arenguvõimalused', 'Uued ideed ja koostöö', 'Kogemuste jagamine ja tutvused'),
        'speaker_label': 'Esineja', 'speaker': 'Jevgeni Timoštšuk',
        'bio': 'Jevgeni on aastaid korraldanud üritusi, koolitanud täiskasvanuid ning juhtinud arutelusid ja rühmatööd.',
        'programme': 'Ajakava', 'tentative': 'Ajakava on orienteeruv.',
        'seminar': 'Ettevõtlusseminar sauna leiliruumis.',
        'after': 'Vaba saunaskäik, suhtlemine ja uued tutvused.',
        'pack': 'Mida kaasa võtta', 'items': ('Rätik', 'Ujumisriided', 'Plätud', 'Vahetusriided'),
        'amenities': 'Kohapeal on soojad riietusruumid ja köetav puhkeala.',
        'cup': 'Ka WINTER CUPil osalejad peavad ÄRISAUNale eraldi registreeruma.',
        'support': 'ÄRISAUN on osa WINTER FESTi programmist. Üritus toimub Narva-Jõesuu Linnavalitsuse toetusel.',
        'full_programme': '22. jaanuari programm',
    },
    'en': {
        'title': 'ÄRISAUN — a business seminar in the sauna | WINTER FEST',
        'description': 'A free business seminar in the sauna with Jevgeni Timoštšuk in Narva-Jõesuu on 22 January 2027, 17:00–18:00. In Estonian, with 80 places.',
        'slogan': 'Hot sauna. Fresh ideas.',
        'date': '22 January 2027', 'city': 'Narva-Jõesuu', 'venue': 'Suur-Lootsi Cultural Quarter',
        'free': 'Free', 'capacity': '80 places', 'language': 'Seminar in Estonian',
        'register': 'Register', 'registration': 'Registration',
        'requirement': 'Please register in advance.',
        'photo': 'Visitors inside the mobile sauna',
        'about': 'A seminar in the sauna',
        'intro': 'A business meetup inside Estonia’s largest mobile sauna. Come with years of experience or with your first business idea.',
        'topics_label': 'What we’ll discuss',
        'topics': ('Entrepreneurship and business growth', 'Opportunities in Ida-Virumaa', 'New ideas and partnerships', 'Sharing experience and meeting people'),
        'speaker_label': 'Speaker', 'speaker': 'Jevgeni Timoštšuk',
        'bio': 'Jevgeni has years of experience running events, training adults, moderating discussions and facilitating groups.',
        'programme': 'Schedule', 'tentative': 'Times are approximate.',
        'seminar': 'Business seminar in the sauna.',
        'after': 'Open sauna time and informal conversation.',
        'pack': 'What to bring', 'items': ('Towel', 'Swimwear', 'Flip-flops', 'Change of clothes'),
        'amenities': 'There will be warm changing rooms and a heated rest area.',
        'cup': 'WINTER CUP participants need to register separately for ÄRISAUN.',
        'support': 'ÄRISAUN is part of WINTER FEST and is supported by Narva-Jõesuu City Government.',
        'full_programme': '22 January programme',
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
    return f'''<main class="arisaun-page" id="main">
  <section class="arisaun-hero arisaun-wrap" aria-labelledby="arisaun-title">
    <div class="arisaun-mast">
      <h1 class="display" id="arisaun-title">ÄRISAUN</h1>
      <p class="arisaun-slogan">{e(c["slogan"])}</p>
    </div>
    <div class="arisaun-lead">
      <figure class="arisaun-cover"><img src="{ASSETS}/gathering-1440.webp" srcset="{ASSETS}/gathering-720.webp 720w, {ASSETS}/gathering-1440.webp 1440w" sizes="(max-width: 720px) calc(100vw - 32px), 60vw" width="1440" height="960" alt="{e(c["photo"])}" fetchpriority="high"></figure>
      <div class="arisaun-essentials">
        <p class="arisaun-date"><time datetime="2027-01-22">{e(c["date"])}</time><span><time datetime="17:00">17:00</time>–<time datetime="18:00">18:00</time></span></p>
        <p class="arisaun-place"><strong>{e(c["venue"])}</strong><span>{e(c["city"])}</span></p>
        <div class="arisaun-action">{registration(c["register"])}<p>{e(c["free"])} · {e(c["capacity"])}</p></div>
      </div>
    </div>
  </section>
  <div class="arisaun-wrap arisaun-content">
    <div class="arisaun-feature">
      <section class="arisaun-programme" aria-labelledby="arisaun-programme">
        <h2 class="display" id="arisaun-programme">{e(c["programme"])}</h2>
        <ol class="arisaun-agenda">
          <li><span><time datetime="17:00">17:00</time>–<time datetime="17:30">17:30</time></span><p>{e(c["seminar"])}</p></li>
          <li><span><time datetime="17:30">17:30</time>–<time datetime="18:00">18:00</time></span><p>{e(c["after"])}</p></li>
        </ol>
        <p class="arisaun-note">{e(c["language"])}. {e(c["tentative"])}</p>
      </section>
      <section class="arisaun-speaker" aria-labelledby="arisaun-speaker">
        <img class="arisaun-portrait" src="{ASSETS}/jevgeni-timostsuk-480.webp" srcset="{ASSETS}/jevgeni-timostsuk-480.webp 480w, {ASSETS}/jevgeni-timostsuk-960.webp 960w" sizes="(max-width: 480px) 140px, (max-width: 720px) 220px, 30vw" width="480" height="480" alt="" loading="lazy" decoding="async">
        <div class="arisaun-copy">
          <p class="arisaun-label">{e(c["speaker_label"])}</p>
          <h2 class="display" id="arisaun-speaker">{e(c["speaker"])}</h2>
          <p>{e(c["bio"])}</p>
        </div>
      </section>
    </div>
    <section class="arisaun-brief" aria-labelledby="arisaun-about">
      <div class="arisaun-copy">
        <h2 class="display" id="arisaun-about">{e(c["about"])}</h2>
        <p>{e(c["intro"])}</p>
      </div>
      <div class="arisaun-details">
        <details><summary>{e(c["topics_label"])}</summary><ul>{topics}</ul></details>
        <details><summary>{e(c["pack"])}</summary><ul>{items}</ul><p>{e(c["amenities"])}</p></details>
      </div>
    </section>
    <section class="arisaun-signup" id="registration" aria-labelledby="arisaun-registration">
      <div class="arisaun-copy">
        <h2 class="display" id="arisaun-registration">{e(c["registration"])}</h2>
        <p>{e(c["requirement"])} {e(c["cup"])}</p>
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
    page = DOCS / prefix.lstrip('/') / 'festival/index.html'
    catalogue = page.read_text()
    card = (f'<article class="experience-tile tile-arisaun" data-category="warmth"><a href="{BASE}{prefix}{ROUTE}">'
            f'<div class="tile-photo"><img src="{ASSETS}/gathering-720.webp" width="720" height="480" alt="" loading="lazy" decoding="async"></div>'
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
    prefix = '' if lang == 'ru' else '/' + lang
    folder = DOCS / prefix.lstrip('/')
    template = (folder / 'festival/sauna/index.html').read_text()
    template = template.replace('/festival/sauna/', ROUTE).replace('sauna-village.css', 'arisaun.css')
    template, count = re.subn(
        r'(<div class="sub-footer-top">.*?</a>)<p>.*?</p>', r'\1', template, count=1, flags=re.S,
    )
    assert count == 1
    template = re.sub(r'<title>.*?</title>', lambda _: f'<title>{e(c["title"])}</title>', template, count=1)
    for attribute, value in {
        'name="description"': c['description'], 'property="og:title"': c['title'],
        'property="og:description"': c['description'], 'property="og:image"': ORIGIN + '/assets/arisaun/gathering-social.jpg',
        'property="og:image:alt"': c['photo'], 'property="og:image:height"': '800',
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
