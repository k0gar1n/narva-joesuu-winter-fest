"""Publish the school team category using the shared Open Cup conditions."""

import html
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / 'docs'
BASE = '/narva-joesuu-winter-fest'
OPEN = '/winter-cup/open/'
ROUTE = '/winter-cup/gymnasium/'
STYLESHEET = f'<link rel="stylesheet" href="{BASE}/gymnasium-cup.css">'

COPY = {
    'ru': {
        'category': 'Для гимназий',
        'note': 'Отдельные команды учителей и учеников от 15 лет.',
        'card_note': 'Отдельные команды учителей и учеников.',
        'title': 'Winter Cup для гимназий — 22 января 2027',
        'description': 'Зимние командные соревнования для учителей и учеников гимназий в Нарва-Йыэсуу 22 января 2027. Пять участников от 15 лет в команде. Регистрация через Fienta.',
        'general': 'Категории для компаний, самоуправлений и всех желающих.',
        'general_new': 'Категории для компаний, самоуправлений, гимназий и всех желающих.',
        'open_card': 'Все желающие', 'participants': 'Учителя и ученики · 15+',
        'heading': 'Команды гимназий',
        'intro': 'Учителя и ученики выступают отдельными командами. В каждой команде пять человек. Спортивная подготовка не нужна.',
        'staff': 'Команда учителей',
        'staff_text': 'Соберите команду из пяти коллег по гимназии. На зимних станциях вы будете проходить задания вместе, от эстафет до испытаний на меткость.',
        'students': 'Команда учеников',
        'students_text': 'От гимназии можно заявить несколько ученических команд, например по одной от каждого класса. В каждой команде пять учеников от 15 лет. Учитель или руководитель внеклассной работы оформляет заявки и остаётся на связи с организатором.',
        'day': 'Как пройдёт день',
        'day_together': 'Все пятеро проходят каждую станцию вместе.',
        'day_example': 'На лыжах, в эстафетах и в заданиях на меткость участвует вся команда. Баллы за все испытания складываются в общий результат.',
        'day_text': 'После инструктажа и парада каждая команда отправляется по своему маршруту. В программе также тёплый обед, отдых, награждение и концерт для участников.',
        'register_heading': 'Как заявить команду',
        'offer_title': 'Спецпредложение для нескольких команд',
        'offer': 'Если гимназия заявляет несколько команд, можем предложить более выгодную цену за команду. Напишите нам, сколько команд планируете привезти.',
        'steps': [
            ('Выберите командный билет в Fienta', 'Используйте регистрацию «WINTER CUP 2027 – Avatud talvine võistlus». На каждую команду нужен один билет на пять человек.'),
            ('Укажите гимназию и тип команды', 'Добавьте их к названию команды, например «Название гимназии · ученики». Укажите контакт ответственного и имя капитана.'),
            ('Пришлите состав до 19 января', 'Для каждой команды отправьте её название, имена и фамилии всех пяти участников на <a href="mailto:info@winterfest.ee">info@winterfest.ee</a>. Ответственному пришлём график и место встречи.'),
        ],
        'more': 'Подробнее об участии',
    },
    'et': {
        'category': 'Gümnaasiumidele',
        'note': 'Eraldi võistkonnad õpetajatele ja vähemalt 15-aastastele õpilastele.',
        'card_note': 'Eraldi võistkonnad õpetajatele ja õpilastele.',
        'title': 'Winter Cup gümnaasiumidele — 22. jaanuar 2027',
        'description': 'Talvised võistkonnamängud gümnaasiumide õpetajatele ja õpilastele 22. jaanuaril 2027 Narva-Jõesuus. Viis vähemalt 15-aastast osalejat võistkonnas. Registreerimine Fientas.',
        'general': 'Kategooriad ettevõtetele, omavalitsustele ja kõigile soovijatele.',
        'general_new': 'Kategooriad ettevõtetele, omavalitsustele, gümnaasiumidele ja kõigile soovijatele.',
        'open_card': 'Kõik huvilised', 'participants': 'Õpetajad ja õpilased · 15+',
        'heading': 'Gümnaasiumide võistkonnad',
        'intro': 'Õpetajad ja õpilased osalevad eraldi võistkondades. Igas võistkonnas on viis osalejat. Spordikogemus ei ole vajalik.',
        'staff': 'Õpetajate võistkond',
        'staff_text': 'Pange koos kolleegidega kokku viieliikmeline võistkond. Talvistes mängupunktides läbite koos nii teatevõistlusi kui ka täpsusülesandeid.',
        'students': 'Õpilaste võistkond',
        'students_text': 'Ühest gümnaasiumist võib osaleda mitu õpilaste võistkonda, näiteks üks igast klassist. Igas võistkonnas on viis vähemalt 15-aastast õpilast. Õpetaja või huvijuht registreerib võistkonnad ja on korraldaja kontaktisik.',
        'day': 'Kuidas päev kulgeb',
        'day_together': 'Kõik viis võistkonnaliiget läbivad iga mängupunkti koos.',
        'day_example': 'Suusa-, teate- ja täpsusülesannetes osaleb kogu võistkond. Kõigi ülesannete punktid liidetakse võistkonna tulemuseks.',
        'day_text': 'Pärast juhendamist ja paraadi asub iga võistkond oma rajale. Päeva kuuluvad ka soe lõunasöök, puhkus, autasustamine ja kontsert osalejatele.',
        'register_heading': 'Võistkonna registreerimine',
        'offer_title': 'Eripakkumine mitmele võistkonnale',
        'offer': 'Kui gümnaasium registreerib mitu võistkonda, saame pakkuda soodsamat hinda võistkonna kohta. Kirjutage meile, mitu võistkonda plaanite osalema tuua.',
        'steps': [
            ('Valige Fientas võistkonnapilet', 'Registreeruge üritusele „WINTER CUP 2027 – Avatud talvine võistlus“. Igale viieliikmelisele võistkonnale on vaja üht võistkonnapiletit.'),
            ('Märkige kool ja võistkonna tüüp', 'Lisage need võistkonna nimesse, näiteks „Gümnaasiumi nimi · õpilased“. Märkige kontaktisik ja kapteni nimi.'),
            ('Saatke koosseis 19. jaanuariks', 'Saatke iga võistkonna nimi ning selle viie osaleja ees- ja perekonnanimed aadressile <a href="mailto:info@winterfest.ee">info@winterfest.ee</a>. Saadame kontaktisikule võistkonna ajakava ja kogunemiskoha.'),
        ],
        'more': 'Lähemalt osalemisest',
    },
    'en': {
        'category': 'For upper secondary schools',
        'note': 'Separate teams for teachers and students aged 15 and up.',
        'card_note': 'Separate teams for teachers and students.',
        'title': 'Winter Cup for upper secondary schools — 22 January 2027',
        'description': 'Winter team games for upper secondary teachers and students in Narva-Jõesuu on 22 January 2027. Five team members aged 15 or over. Register through Fienta.',
        'general': 'Categories for companies, municipalities and everyone else.',
        'general_new': 'Categories for companies, municipalities, upper secondary schools and everyone else.',
        'open_card': 'Everyone', 'participants': 'Teachers and students · 15+',
        'heading': 'School teams',
        'intro': 'Teachers and students compete in separate teams of five. No sporting experience is needed.',
        'staff': 'Teachers’ team',
        'staff_text': 'Get five colleagues from your school together. At each station you’ll tackle a different winter challenge together, from relays to target games.',
        'students': 'Students’ team',
        'students_text': 'Schools can enter several student teams, for example one from each class. Each team has five students aged 15 or over. A teacher or activities coordinator registers the teams and acts as the organiser’s contact.',
        'day': 'How the day works',
        'day_together': 'All five team members take part at every station together.',
        'day_example': 'The whole team takes part in the skiing, relays and target games. Points from every challenge count towards the team’s total score.',
        'day_text': 'After the briefing and parade, each team follows its own route. The day also includes a hot lunch, time to rest, awards and a concert for participants.',
        'register_heading': 'How to enter a team',
        'offer_title': 'Special offer for multiple teams',
        'offer': 'We can offer your school a lower price per team if you enter several teams. Email us with the number of teams you plan to bring.',
        'steps': [
            ('Choose a team ticket on Fienta', 'Register for “WINTER CUP 2027 – Avatud talvine võistlus”. Each team of five needs one team ticket.'),
            ('Include your school and team type', 'Add both to the team name, for example “School name · students”. Enter the contact person and the captain’s name.'),
            ('Send your roster by 19 January', 'Email each team’s name and the full names of its five members to <a href="mailto:info@winterfest.ee">info@winterfest.ee</a>. We’ll send the schedule and meeting point to the contact person.'),
        ],
        'more': 'Participation details',
    },
}


def esc(value):
    return html.escape(value, quote=True)


def fragment(source, pattern):
    match = re.search(pattern, source, flags=re.S)
    if not match:
        raise ValueError(f'Open Cup template changed: {pattern}')
    return match[0]


def render(source, c):
    head, rest = source.split('<main ', 1)
    template, tail = rest.split('</main>', 1)
    head = head.replace(OPEN, ROUTE)
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(c["title"])}</title>', head)
    for attribute, value in {'name="description"': c['description'], 'property="og:description"': c['description'],
                             'property="og:title"': c['title']}.items():
        head = re.sub(r'(<meta ' + attribute + r' content=")[^"]+', lambda m: m[1] + esc(value), head)
    # The Open Cup JSON-LD describes a different page.
    head = re.sub(r'<script type="application/ld\+json"[^>]*>.*?</script>', '', head, flags=re.S)
    head = head.replace('</head>', STYLESHEET + '</head>')

    hero = fragment(template, r'<section class="mc-hero"[^>]*>.*?</section>')
    hero = re.sub(r'<h1>.*?</h1>', f'<h1>Winter Cup<br>{esc(c["category"])}</h1><p class="mc-lead">{esc(c["note"])}</p>', hero)
    facts = fragment(template, r'<div class="mc-facts">[^\n]+').replace(c['open_card'], esc(c['participants']))
    nav = fragment(template, r'<nav class="mc-jump"[^>]*>.*?</nav>')
    package = fragment(template, r'<div class="mc-package">[^\n]+')
    sports = fragment(template, r'<section class="mc-section mc-sports-section"[^>]*>.*?</section>')
    fees = fragment(template, r'<div class="mc-fees">.*?</div>(?=<div class="mc-admin">)')
    offer = f'<aside class="mc-refund-note gymnasium-offer"><h3>{esc(c["offer_title"])}</h3><p>{esc(c["offer"])} <a href="mailto:info@winterfest.ee">info@winterfest.ee</a></p></aside>'
    bottom = template[template.index('<section class="mc-section mc-rules-compact"'):].strip()

    steps = '\n'.join(f'        <article><h4>{esc(title)}</h4><p>{text}</p></article>' for title, text in c['steps'])
    return head + f'''<main id="main" class="municipal-page open-page gymnasium-page">
  {hero}
  {facts}
  {nav}
  <section class="mc-section mc-story" id="team">
    <div class="mc-story-intro"><h2>{esc(c['heading'])}</h2><p class="mc-story-lead">{esc(c['intro'])}</p></div>
    <div class="gymnasium-teams">
      <article><h3>{esc(c['staff'])}</h3><p>{esc(c['staff_text'])}</p></article>
      <article><h3>{esc(c['students'])}</h3><p>{esc(c['students_text'])}</p></article>
    </div>
    <div class="mc-story-format">
      <div class="mc-story-symbol"><img src="{BASE}/assets/23-team.webp" width="115" height="100" loading="lazy" alt=""></div>
      <div><h3>{esc(c['day'])}</h3><p><strong>{esc(c['day_together'])}</strong> {esc(c['day_example'])}</p><p>{esc(c['day_text'])}</p></div>
    </div>
    {package}
  </section>
  {sports}
  <section class="mc-section mc-entry" id="registration">
    <h2>{esc(c['register_heading'])}</h2>
    <div class="mc-entry-grid">
      {fees}
      <div class="mc-admin">
{steps}
        {offer}
      </div>
    </div>
  </section>
  {bottom}
</main>''' + tail


def add_category(source, href, c, homepage=False):
    route = f' data-site-route="{ROUTE}" data-reveal=""' if homepage else ''
    title_attr = ' data-i18n="cupGymnasiumTitle"' if homepage else ''
    note_attr = ' data-i18n="cupGymnasiumNote"' if homepage else ''
    more_attr = ' data-i18n="cupConditions"' if homepage else ''
    card = f'''<a class="cup-choice cup-choice--gymnasium" href="{href}"{route}><img class="cup-choice-icon" src="{BASE}/assets/35-trophy.webp" width="100" height="88" alt="" loading="lazy"><h3{title_attr}>{esc(c['category'])}</h3><p{note_attr}>{esc(c['card_note'])}</p><span class="cup-choice-footer"><span{more_attr}>{esc(c['more'])}</span><span aria-hidden="true">↗</span></span></a>'''
    source = re.sub(r'<a class="cup-choice cup-choice--gymnasium".*?</a>', '', source, flags=re.S)
    source, count = re.subn(r'<a class="cup-choice" href="[^"]+/winter-cup/open/"', lambda m: card + m[0], source)
    if count != 1:
        raise ValueError(f'Could not locate the Open Cup card for {href}')
    if STYLESHEET not in source:
        source = source.replace('</head>', STYLESHEET + '</head>')
    return source


for lang, c in COPY.items():
    language = '' if lang == 'ru' else '/' + lang
    folder = DOCS / language.strip('/')
    page = folder / 'winter-cup/gymnasium/index.html'
    page.write_text(render((folder / 'winter-cup/open/index.html').read_text(), c))
    for relative in ('winter-cup/index.html', 'index.html'):
        target = folder / relative
        source = target.read_text().replace(c['general'], c['general_new'])
        target.write_text(add_category(source, BASE + language + ROUTE, c, relative == 'index.html'))
