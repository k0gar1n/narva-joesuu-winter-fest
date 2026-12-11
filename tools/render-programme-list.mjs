import { programme } from '../docs/programme-data.js';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const time = value => `<time datetime="${value}">${value}</time>`;

export function renderProgrammeList(language) {
  const prefix = language === 'ru' ? '' : `/${language}`;
  const labels = new Map(programme.categories.map(category => [category.id, category.label[language]]));
  const events = [...programme.days[0].events].sort((left, right) => left.start.localeCompare(right.start));
  const groups = new Map();
  for (const event of events) {
    if (!groups.has(event.start)) groups.set(event.start, []);
    groups.get(event.start).push(event);
  }
  const rows = Array.from(groups, ([start, entries]) => {
    const cards = entries.map(event => {
      const attributes = `class="wf-schedule__event" data-category="${event.category}" data-type="${event.type}" data-variant="list" data-event="${event.id}"${event.featured ? ' data-featured="true"' : ''}`;
      const timing = `${time(event.start)}${event.end ? `–${time(event.end)}` : ''}`;
      const card = `<span class="wf-schedule__event-content"><span class="wf-schedule__event-category">${escape(labels.get(event.category))}</span><span class="wf-schedule__event-title">${escape(event.title[language])}</span><span class="wf-schedule__event-time">${timing}</span></span>`;
      return event.route ? `<a ${attributes} href="${escape(prefix + event.route)}">${card}</a>` : `<div ${attributes}>${card}</div>`;
    });
    return `<section class="wf-schedule__list-row"><h2 class="wf-schedule__list-heading">${time(start)}</h2><div class="wf-schedule__list-events">${cards.join('')}</div></section>`;
  });
  return `<div class="wf-schedule__results"><div class="wf-schedule__list">${rows.join('\n')}</div></div>`;
}
