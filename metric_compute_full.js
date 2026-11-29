// metric_compute.js
// Define compute(entries, quantities) and return a list of { label, value, note }.
//
// entries: one object per day, oldest first, for example
//   { date: '2026-11-28', ts: '...', mood: 4, sleep: 7.5, screen_time: 135, exercise: 'Light' }
// accumulate and reading values are stored in the quantity's unit, so screen_time is in minutes.
// A quantity that was not logged on a day is simply missing from that entry (the CSV shows N/A).
// quantities lists each definition: id, type, unit, label.

function compute(entries) {
  const out = [];

  const dayString = (d) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const avg = (rows, key) => {
    const v = rows.map(r => r[key]).filter(x => typeof x === 'number');
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const hm = (min) => min == null ? 'no data' : Math.floor(min / 60) + 'h ' + Math.round(min % 60) + 'min';

  const start = new Date();
  start.setDate(start.getDate() - 6);
  const last7 = entries.filter(r => r.date >= dayString(start));

  out.push({ label: 'Days logged, last 7 days', value: last7.length + ' of 7' });
  out.push({ label: 'Average screen time, last 7 days', value: hm(avg(last7, 'screen_time')) });
  out.push({ label: 'Average sleep, last 7 days', value: avg(last7, 'sleep'), note: 'hours' });

  const slept = entries.filter(r => typeof r.sleep === 'number' && typeof r.mood === 'number');
  const good = slept.filter(r => r.sleep >= 7), poor = slept.filter(r => r.sleep < 7);
  if (good.length && poor.length) {
    out.push({
      label: 'Average mood: 7+ h sleep vs less',
      value: avg(good, 'mood').toFixed(1) + ' vs ' + avg(poor, 'mood').toFixed(1),
      note: good.length + ' day(s) vs ' + poor.length + ' day(s)',
    });
  }

  return out;
}
