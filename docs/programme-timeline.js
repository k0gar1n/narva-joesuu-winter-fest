const startMarkerMinutes = 15;

const defaultLabels = {
  ru: { time: 'Время', timeline: 'Программа по времени' },
  et: { time: 'Kellaaeg', timeline: 'Programmi ajajoon' },
  en: { time: 'Time', timeline: 'Festival timeline' },
};

function createElement(tag, name) {
  const element = document.createElement(tag);
  element.className = `wf-schedule__${name}`;
  return element;
}

function minuteOfDay(time) {
  if (!time) return NaN;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function clockTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
  const remainder = String(minutes % 60).padStart(2, '0');
  return `${hours}:${remainder}`;
}

function renderAxis(start, end, label) {
  const axis = createElement('div', 'axis');
  const head = createElement('div', 'axis-head');
  const hours = createElement('div', 'hours');
  const marks = [start];
  for (let minute = (Math.floor(start / 60) + 1) * 60; minute < end; minute += 60) {
    marks.push(minute);
  }
  if (end > start) marks.push(end);

  head.textContent = label;
  for (const minute of marks) {
    const hour = createElement('time', 'hour');
    hour.dateTime = clockTime(minute);
    hour.textContent = hour.dateTime;
    hour.style.setProperty('--start', String(minute - start));
    if (minute === end) hour.dataset.last = 'true';
    hours.append(hour);
  }
  axis.append(head, hours);
  return axis;
}

function placeEvents(events, dayStart, dayLength) {
  const positions = [];
  for (const event of events) {
    const start = minuteOfDay(event.start) - dayStart;
    if (event.type === 'start') {
      if (start >= 0 && start <= dayLength) {
        positions.push({ event, start, duration: 0 });
      }
      continue;
    }

    const first = Math.max(start, 0);
    const last = Math.min(minuteOfDay(event.end) - dayStart, dayLength);
    if (last > first) {
      positions.push({ event, start: first, duration: last - first });
    }
  }
  positions.sort((a, b) => a.start - b.start || b.duration - a.duration);

  const occupiedUntil = [];
  for (const position of positions) {
    const available = occupiedUntil.findIndex(end => end <= position.start);
    position.lane = available === -1 ? occupiedUntil.length : available;
    // Reserve room for the point marker without assigning a duration to the event.
    occupiedUntil[position.lane] = position.start + (position.duration || startMarkerMinutes);
  }
  return { positions, lanes: occupiedUntil.length };
}

function renderTrack(category, layout, lang, createEventControl) {
  const track = createElement('section', 'track');
  const head = createElement('h3', 'track-head');
  const body = createElement('div', 'track-body');
  track.dataset.category = category.id;
  track.dataset.lanes = String(layout.lanes);
  track.style.setProperty('--lanes', String(layout.lanes));
  head.textContent = category.label[lang] ?? category.label.en;

  for (const { event, start, duration, lane } of layout.positions) {
    const item = createElement('div', 'item');
    item.dataset.category = category.id;
    item.dataset.type = event.type;
    if (event.featured) item.dataset.featured = 'true';
    if (duration > 0 && duration <= 15) item.dataset.short = 'true';
    item.style.setProperty('--start', String(start));
    item.style.setProperty('--duration', String(duration));
    item.style.setProperty('--lane', String(lane));
    item.append(createEventControl(event, 'timeline'));
    body.append(item);
  }
  track.append(head, body);
  return track;
}

export function renderTimeline({ day, categories, events, lang, labels = {}, createEventControl }) {
  const start = minuteOfDay(day.start);
  const end = minuteOfDay(day.end);
  const minutes = end - start;
  const defaults = defaultLabels[lang] ?? defaultLabels.en;
  const timeline = createElement('div', 'timeline');
  const tracks = createElement('div', 'tracks');

  timeline.dataset.date = day.date;
  timeline.style.setProperty('--minutes', String(minutes));
  timeline.style.setProperty('--marker-minutes', String(startMarkerMinutes));
  timeline.tabIndex = 0;
  timeline.setAttribute('role', 'region');
  timeline.setAttribute('aria-label', labels.timelineRegion ?? defaults.timeline);

  for (const category of categories) {
    const layout = placeEvents(events.filter(event => event.category === category.id), start, minutes);
    if (!layout.lanes) continue;

    tracks.append(renderTrack(category, layout, lang, createEventControl));
  }
  timeline.append(renderAxis(start, end, labels.time ?? defaults.time), tracks);
  return timeline;
}
