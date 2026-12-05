import { programme } from '../docs/programme-data.js';

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const time = value => `<time datetime="${value}">${value}</time>`;

export function renderHomeProgramme(html, lang, base) {
  const prefix = base + (lang === 'ru' ? '' : `/${lang}`);
  return html.replace(
    /(<ol class="home-programme-events" data-programme-date="([^"]+)">)[\s\S]*?(<\/ol>)/g,
    (_, opening, date, closing) => {
      const day = programme.days.find(day => day.date === date);
      if (!day) throw new Error(`Missing programme data for ${date}`);
      const events = [...day.events].sort((a, b) => a.start.localeCompare(b.start));
      const rows = events.map(event => {
        const title = escape(event.title[lang]);
        const label = event.route ? `<a href="${prefix + event.route}">${title}</a>` : title;
        const times = event.end ? `${time(event.start)}–${time(event.end)}` : time(event.start);
        return `          <li><span class="home-programme-time">${times}</span><span>${label}</span></li>`;
      });
      return `${opening}\n${rows.join('\n')}\n        ${closing}`;
    },
  );
}
