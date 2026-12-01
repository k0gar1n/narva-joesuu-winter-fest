import { programme } from './programme-data.js';
import { renderTimeline } from './programme-timeline.js';

const root = document.querySelector('#festival-schedule');
const lang = document.documentElement.lang;
const copy = {
  ru: {
    views: 'Формат программы', timeline: 'Сетка', list: 'Список', timelineRegion: 'Сетка программы',
    filters: 'Направления', all: 'Все направления', time: 'Время', highlights: 'Главные события',
    day: 'День фестиваля', start: 'Отметка старта', ongoing: 'Доступно весь интервал',
    previous: 'Предыдущие направления', next: 'Следующие направления', now: 'Что происходит сейчас?',
    open: 'Страница активности', close: 'Закрыть', empty: 'На этот день событий в этом направлении нет.',
  },
  et: {
    views: 'Programmi vaade', timeline: 'Ajajoon', list: 'Nimekiri', timelineRegion: 'Festivali ajajoon',
    filters: 'Teemad', all: 'Kõik teemad', time: 'Kell', highlights: 'Põhisündmused',
    day: 'Festivalipäev', start: 'Algusaeg', ongoing: 'Avatud kogu märgitud ajal',
    previous: 'Eelmised teemad', next: 'Järgmised teemad', now: 'Mis praegu toimub?',
    open: 'Tegevuse leht', close: 'Sulge', empty: 'Sel päeval selles teemas tegevusi ei ole.',
  },
  en: {
    views: 'Programme view', timeline: 'Timeline', list: 'List', timelineRegion: 'Festival timeline',
    filters: 'Categories', all: 'All categories', time: 'Time', highlights: 'Highlights',
    day: 'Festival day', start: 'Start time', ongoing: 'Open throughout this time',
    previous: 'Previous categories', next: 'Next categories', now: 'What’s on now?',
    open: 'Activity page', close: 'Close', empty: 'There are no events in this category on this day.',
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
const state = { day: dayList[0], category: '', view: 'timeline' };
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

const featured = group('featured', labels.highlights);
const toolbar = el('div', 'toolbar');
const formats = group('formats', labels.views);
const filters = group('filters', labels.filters);
const viewportTools = group('viewport-tools', labels.filters);
const earlier = button('scroll-button', '←');
const later = button('scroll-button', '→');
const nowButton = button('now-button', labels.now);
const legend = el('div', 'legend');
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
  for (const day of dayList) {
    const option = el('option', null, date(day.date));
    option.value = day.date;
    dayPicker.append(option);
  }
  dayPicker.addEventListener('change', () => {
    state.day = dayList.find(day => day.date === dayPicker.value) ?? dayList[0];
    const mastDate = document.querySelector('.wf-schedule__date');
    const mastHours = document.querySelector('.wf-schedule__mast-hours');
    if (mastDate) {
      mastDate.dateTime = state.day.date;
      mastDate.textContent = date(state.day.date);
    }
    if (mastHours) mastHours.replaceChildren(time(null, state.day.start), '–', time(null, state.day.end));
    renderFeatured();
    render();
  });
  toolbar.append(dayPicker);
}

for (const view of ['timeline', 'list']) {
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

for (const category of [{ id: '', label: { [lang]: labels.all } }, ...categories]) {
  const control = button('filter', local(category.label));
  control.dataset.category = category.id;
  control.addEventListener('click', () => {
    if (category.id === state.category) return;
    state.category = category.id;
    render({ keepTime: true });
  });
  filters.append(control);
}

for (const kind of ['start', 'ongoing']) {
  const key = el('span', 'key', labels[kind]);
  key.dataset.type = kind;
  legend.append(key);
}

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

function activityHref(route) {
  if (!route?.startsWith('/')) return null;
  const base = (window.WF_BASE ?? '').replace(/\/$/, '');
  const prefix = lang === 'ru' ? '' : `/${lang}`;
  return base + prefix + route;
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
  if (event.type !== 'interval') {
    const annotation = el('p', 'detail-note', labels[event.type]);
    detailBody.append(annotation);
  }
  const route = activityHref(event.route);
  if (route) {
    const link = el('a', 'detail-link', labels.open);
    const arrow = el('span', null, '↗');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(arrow);
    link.href = route;
    detailBody.append(link);
  }
  focusBeforeDialog = trigger;
  dialog.showModal();
  close.focus();
}

function createEventControl(event, variant) {
  const control = button('event');
  control.dataset.category = event.category;
  control.dataset.type = event.type;
  control.dataset.variant = variant;
  control.dataset.event = event.id;
  if (event.featured) control.dataset.featured = 'true';
  control.setAttribute('aria-haspopup', 'dialog');
  const content = el('span', 'event-content');
  const title = el('span', 'event-title', local(variant === 'feature' && event.shortTitle ? event.shortTitle : event.title));
  if (variant === 'list') {
    const category = categories.find(item => item.id === event.category);
    const tag = el('span', 'event-category', local(category?.label));
    content.append(tag, title, eventTime(event, 'event-time'));
    if (event.type === 'ongoing') content.append(el('span', 'event-note', labels.ongoing));
  } else {
    content.append(eventTime(event, 'event-time'), title);
  }
  control.append(content);
  control.addEventListener('click', () => showEvent(event, control));
  return control;
}

function renderFeatured() {
  const events = state.day.events.filter(event => event.featured).sort((a, b) => a.start.localeCompare(b.start));
  featured.replaceChildren(...events.map(event => createEventControl(event, 'feature')));
  featured.hidden = !events.length;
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

function visibleEvents() {
  return state.day.events.filter(event => !state.category || event.category === state.category);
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
  const events = visibleEvents();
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
  if (state.view !== 'timeline') {
    state.view = 'timeline';
    render();
  }
  if (timeline && anchor) {
    const header = timeline.querySelector('.wf-schedule__axis-head').offsetHeight;
    timeline.scrollTo({
      top: anchor.offsetTop + header - timeline.clientHeight / 3,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }
});

function render({ keepTime = false } = {}) {
  const top = keepTime ? timeline?.scrollTop ?? 0 : 0;
  const events = visibleEvents();
  const shown = state.category ? categories.filter(category => category.id === state.category) : categories;
  timeline = null;
  anchor = null;
  for (const control of formats.children) control.setAttribute('aria-pressed', String(control.dataset.view === state.view));
  for (const control of filters.children) control.setAttribute('aria-pressed', String(control.dataset.category === state.category));
  if (!events.length) {
    results.replaceChildren(el('p', 'empty', labels.empty));
  } else if (state.view === 'timeline') {
    timeline = renderTimeline({ day: state.day, categories: shown, events, lang, labels, createEventControl });
    timeline.addEventListener('scroll', updateViewportTools, { passive: true });
    results.replaceChildren(timeline);
    timeline.scrollTop = top;
  } else {
    results.replaceChildren(renderList(events));
  }
  legend.hidden = !events.length;
  updateViewportTools();
  updateNow();
}

if (root) {
  root.replaceChildren(featured, toolbar, filters, legend, results, dialog);
  renderFeatured();
  render();
  setInterval(updateNow, 30_000);
}
