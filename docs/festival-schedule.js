import { programme, programmeEventPath } from './programme-data.js';
import { renderTimeline } from './programme-timeline.js';

const root = document.querySelector('#festival-schedule');
const lang = document.documentElement.lang;
const copy = {
  ru: {
    views: 'Формат программы', timeline: 'Сетка', list: 'Список', timelineRegion: 'Сетка программы',
    directions: 'Направления', time: 'Время',
    day: 'День фестиваля',
    previous: 'Предыдущие направления', next: 'Следующие направления', now: 'Что происходит сейчас?',
    open: 'Страница активности', map: 'На карте фестиваля', close: 'Закрыть', empty: 'На этот день событий нет.',
  },
  et: {
    views: 'Programmi vaade', timeline: 'Ajajoon', list: 'Nimekiri', timelineRegion: 'Festivali ajajoon',
    directions: 'Teemad', time: 'Kell',
    day: 'Festivalipäev',
    previous: 'Eelmised teemad', next: 'Järgmised teemad', now: 'Mis praegu toimub?',
    open: 'Tegevuse leht', map: 'Festivali kaardil', close: 'Sulge', empty: 'Sel päeval tegevusi ei ole.',
  },
  en: {
    views: 'Programme view', timeline: 'Timeline', list: 'List', timelineRegion: 'Festival timeline',
    directions: 'Categories', time: 'Time',
    day: 'Festival day',
    previous: 'Previous categories', next: 'Next categories', now: 'What’s on now?',
    open: 'Activity page', map: 'On the festival map', close: 'Close', empty: 'There are no events on this day.',
  },
};
const labels = copy[lang] ?? copy.en;
const local = field => field?.[lang] ?? field?.en ?? '';
const minuteOfDay = time => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};
const dateFormat = new Intl.DateTimeFormat(lang, {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: programme.timeZone,
});
const clock = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: programme.timeZone,
});
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const categories = programme.categories;
const dayList = programme.days;
const requestedDay = new URL(location.href).searchParams.get('day');
const state = { day: dayList.find(day => day.date === requestedDay) ?? dayList[0], view: 'list' };
let timeline;
let anchor;
let focusBeforeDialog;

function el(tag, name, text) {
  const node = document.createElement(tag);
  if (name) node.className = `wf-schedule__${name}`;
  if (text) node.textContent = text;
  return node;
}

function button(name, text) {
  const node = el('button', name, text);
  node.type = 'button';
  return node;
}

function group(name, label) {
  const node = el('div', name);
  node.setAttribute('role', 'group');
  node.setAttribute('aria-label', label);
  return node;
}

function time(name, value) {
  const node = el('time', name, value);
  node.dateTime = value;
  return node;
}

function date(dateString) {
  return dateFormat.format(new Date(`${dateString}T12:00:00Z`));
}

function eventTime(event, name) {
  const node = el('span', name);
  node.append(time(null, event.start));
  if (event.end) node.append('–', time(null, event.end));
  return node;
}

const toolbar = el('div', 'toolbar');
const formats = group('formats', labels.views);
const viewportTools = group('viewport-tools', labels.directions);
const earlier = button('scroll-button', '←');
const later = button('scroll-button', '→');
const nowButton = button('now-button', labels.now);
const results = el('div', 'results');

for (const [control, label] of [[earlier, labels.previous], [later, labels.next]]) {
  control.setAttribute('aria-label', label);
  control.title = label;
}
viewportTools.append(earlier, later);
nowButton.hidden = true;

if (dayList.length > 1) {
  const dayPicker = el('select', 'day-picker');
  dayPicker.setAttribute('aria-label', labels.day);
  for (const day of [...dayList].sort((a, b) => a.date.localeCompare(b.date))) {
    const option = el('option', null, date(day.date));
    option.value = day.date;
    dayPicker.append(option);
  }
  dayPicker.value = state.day.date;
  function showDay() {
    const mastDate = document.querySelector('.wf-schedule__date');
    const mastHours = document.querySelector('.wf-schedule__mast-hours');
    if (mastDate && mastDate.dateTime !== state.day.date) {
      mastDate.dateTime = state.day.date;
      mastDate.textContent = date(state.day.date);
    }
    if (mastHours) mastHours.replaceChildren(time(null, state.day.start), '–', time(null, state.day.end));
  }

  showDay();
  dayPicker.addEventListener('change', () => {
    state.day = dayList.find(day => day.date === dayPicker.value) ?? dayList[0];
    const url = new URL(location.href);
    url.searchParams.set('day', state.day.date);
    history.replaceState(history.state, '', url);
    for (const link of document.querySelectorAll('a[data-language]')) {
      const languageUrl = new URL(link.href);
      languageUrl.searchParams.set('day', state.day.date);
      link.href = languageUrl.href;
    }
    showDay();
    render();
  });
  toolbar.append(dayPicker);
}

for (const view of ['list', 'timeline']) {
  const control = button('format', labels[view]);
  control.dataset.view = view;
  control.addEventListener('click', () => {
    if (view === state.view) return;
    state.view = view;
    render();
  });
  formats.append(control);
}
toolbar.append(formats, nowButton, viewportTools);

const dialog = el('dialog', 'detail');
dialog.setAttribute('aria-labelledby', 'wf-schedule-detail-title');
const close = button('detail-close', '×');
close.setAttribute('aria-label', labels.close);
const detailBody = el('div', 'detail-body');
dialog.append(close, detailBody);
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bound = dialog.getBoundingClientRect();
  if (event.clientX < bound.left || event.clientX > bound.right ||
      event.clientY < bound.top || event.clientY > bound.bottom) dialog.close();
});
dialog.addEventListener('close', () => focusBeforeDialog?.focus({ preventScroll: true }));

function activityHref(event) {
  const route = programmeEventPath(event, lang);
  const base = (window.WF_BASE ?? '').replace(/\/$/, '');
  return route && base + route;
}

function showEvent(event, trigger) {
  const category = categories.find(item => item.id === event.category);
  const title = el('h2', 'detail-title', local(event.title));
  title.id = 'wf-schedule-detail-title';
  const theme = el('p', 'detail-category', local(category?.label));
  theme.dataset.category = event.category;
  const stamp = eventTime(event, 'detail-time');
  const body = el('p', 'detail-description', local(event.description));
  detailBody.replaceChildren(theme, title, stamp, body);
  const route = activityHref(event);
  if (route) {
    const link = el('a', 'detail-link', labels.open);
    link.href = route;
    detailBody.append(link);
  }
  if (event.mapZone) {
    const link = el('a', 'map-link', labels.map);
    link.href = (window.WF_BASE ?? '') + (lang === 'ru' ? '' : '/' + lang) + '/map/#zone-' + event.mapZone;
    detailBody.append(link);
  }
  focusBeforeDialog = trigger;
  dialog.showModal();
  close.focus();
}

function createEventControl(event, variant) {
  const href = event.linkDirectly ? activityHref(event) : null;
  const control = href ? el('a', 'event') : button('event');
  control.dataset.category = event.category;
  control.dataset.type = event.type;
  control.dataset.variant = variant;
  control.dataset.event = event.id;
  if (event.featured) control.dataset.featured = 'true';
  const content = el('span', 'event-content');
  const title = el('span', 'event-title', local(event.title));
  if (href) {
    control.href = href;
  } else {
    control.setAttribute('aria-haspopup', 'dialog');
    control.addEventListener('click', () => showEvent(event, control));
  }
  if (variant === 'list') {
    const category = categories.find(item => item.id === event.category);
    const tag = el('span', 'event-category', local(category?.label));
    content.append(tag, title, eventTime(event, 'event-time'));
  } else {
    content.append(eventTime(event, 'event-time'), title);
  }
  control.append(content);
  return control;
}

function renderList(events) {
  const list = el('div', 'list');
  const sorted = [...events].sort((a, b) => a.start.localeCompare(b.start));
  const groups = new Map();
  for (const event of sorted) {
    if (!groups.has(event.start)) groups.set(event.start, []);
    groups.get(event.start).push(event);
  }
  for (const [start, items] of groups) {
    const row = el('section', 'list-row');
    const head = el('h2', 'list-heading');
    const cards = el('div', 'list-events');
    head.append(time(null, start));
    cards.append(...items.map(event => createEventControl(event, 'list')));
    row.append(head, cards);
    list.append(row);
  }
  return list;
}

function updateViewportTools() {
  viewportTools.hidden = !timeline;
  if (!timeline) return;
  const limit = timeline.scrollWidth - timeline.clientWidth;
  viewportTools.hidden = limit <= 2;
  earlier.setAttribute('aria-disabled', String(timeline.scrollLeft <= 2));
  later.setAttribute('aria-disabled', String(timeline.scrollLeft >= limit - 2));
}

function moveViewport(direction) {
  if (!timeline) return;
  timeline.scrollBy({
    left: direction * Math.round(timeline.clientWidth * .66),
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
  });
}

earlier.addEventListener('click', () => moveViewport(-1));
later.addEventListener('click', () => moveViewport(1));
window.addEventListener('resize', updateViewportTools);

function festivalNow() {
  const parts = Object.fromEntries(clock.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  if (`${parts.year}-${parts.month}-${parts.day}` !== state.day.date) return null;
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  if (minute < minuteOfDay(state.day.start) || minute >= minuteOfDay(state.day.end)) return null;
  return { minute, time: `${parts.hour}:${parts.minute}` };
}

function updateNow() {
  const now = festivalNow();
  nowButton.hidden = !now;
  if (timeline && now) {
    if (!anchor) {
      anchor = time('now-marker', now.time);
      timeline.querySelector('.wf-schedule__hours').append(anchor);
    }
    anchor.dateTime = now.time;
    anchor.textContent = now.time;
    timeline.dataset.hasNow = 'true';
    timeline.style.setProperty('--now', String(now.minute - minuteOfDay(state.day.start)));
  } else if (timeline) {
    delete timeline.dataset.hasNow;
    anchor?.remove();
    anchor = null;
  }
  const events = state.day.events;
  const next = now && events.map(event => minuteOfDay(event.start))
    .filter(minute => minute > now.minute).sort((a, b) => a - b)[0];
  const byId = new Map(events.map(event => [event.id, event]));
  for (const control of results.querySelectorAll('[data-event]')) {
    const event = byId.get(control.dataset.event);
    const start = minuteOfDay(event.start);
    const current = now && now.minute >= start &&
      (event.end ? now.minute < minuteOfDay(event.end) : now.minute === start);
    if (current) control.dataset.state = 'current';
    else if (now && start === next) control.dataset.state = 'next';
    else delete control.dataset.state;
  }
}

nowButton.addEventListener('click', () => {
  const behavior = reducedMotion.matches ? 'instant' : 'smooth';
  if (timeline && anchor) {
    const header = timeline.querySelector('.wf-schedule__axis-head').offsetHeight;
    timeline.scrollTo({
      top: anchor.offsetTop + header - timeline.clientHeight / 3,
      behavior,
    });
  } else if (state.view === 'list') {
    const current = results.querySelectorAll('[data-state="current"]');
    const event = current[current.length - 1] ?? results.querySelector('[data-state="next"]');
    event?.scrollIntoView({ block: 'center', behavior });
  }
});

function render() {
  const events = state.day.events;
  timeline = null;
  anchor = null;
  for (const control of formats.children) control.setAttribute('aria-pressed', String(control.dataset.view === state.view));
  if (!events.length) {
    results.replaceChildren(el('p', 'empty', labels.empty));
  } else if (state.view === 'timeline') {
    timeline = renderTimeline({ day: state.day, categories, events, lang, labels, createEventControl });
    timeline.addEventListener('scroll', updateViewportTools, { passive: true });
    results.replaceChildren(timeline);
  } else {
    results.replaceChildren(renderList(events));
  }
  updateViewportTools();
  updateNow();
}

if (root) {
  root.replaceChildren(toolbar, results, dialog);
  render();
  setInterval(updateNow, 30_000);
}
