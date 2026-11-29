// metric_compute_full.js
// Works with quantities_full.json. Shows numbers, a bar chart and a pie chart.
//
// compute(entries, quantities, view)
//   entries   only the days inside the date range picked in the calendar
//   quantities your quantity definitions (id, type, unit, label)
//   view      { label, mode, from, to, today, days, all }
//             days = every date in the range, even days with no entry
//             all  = the full history, if you want to compare with other periods
//
// Each returned item is one of:
//   { label, value, note }                         a number or text
//   { label, display: 'bar', data, note }          bar chart
//   { label, display: 'pie', data, note }          pie chart
// data is [{ label, value }] or { label: value }. A value of null leaves a gap.
//
// accumulate and reading values are stored in the quantity's unit, so
// screen_time is in minutes. A quantity that was not logged on a day is
// missing from that entry (the CSV shows N/A).

function compute(entries, quantities, view) {
  const out = [];
  const nums = (key) => entries.map(r => r[key]).filter(v => typeof v === 'number');
  const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
  const hm = (min) => (min == null ? 'no data' : Math.floor(min / 60) + 'h ' + Math.round(min % 60) + 'min');

  // Numbers
  out.push({ label: 'Days logged', value: entries.length + ' of ' + view.days.length, note: view.label });
  out.push({ label: 'Average screen time', value: hm(avg(nums('screen_time'))) });
  out.push({ label: 'Average sleep', value: avg(nums('sleep')), note: 'hours' });

  // Bar chart: screen time per day, in hours (last 31 days of the range)
  const byDate = Object.fromEntries(entries.map(r => [r.date, r]));
  const days = view.days.slice(-31);
  out.push({
    label: 'Screen time per day',
    display: 'bar',
    data: days.map(d => ({
      label: d.slice(8),
      value: byDate[d] && typeof byDate[d].screen_time === 'number' ? byDate[d].screen_time / 60 : null,
    })),
    note: 'hours' + (view.days.length > 31 ? ', last 31 days of the range' : ''),
  });

  // Pie chart: how often each exercise level was chosen
  const counts = {};
  for (const r of entries) if (r.exercise) counts[r.exercise] = (counts[r.exercise] || 0) + 1;
  out.push({ label: 'Exercise levels', display: 'pie', data: counts, note: 'days per level' });

  // Comparing two groups of days
  const slept = entries.filter(r => typeof r.sleep === 'number' && typeof r.mood === 'number');
  const good = slept.filter(r => r.sleep >= 7), poor = slept.filter(r => r.sleep < 7);
  if (good.length && poor.length) {
    out.push({
      label: 'Average mood: 7+ h sleep vs less',
      value: avg(good.map(r => r.mood)).toFixed(1) + ' vs ' + avg(poor.map(r => r.mood)).toFixed(1),
      note: good.length + ' day(s) vs ' + poor.length + ' day(s)',
    });
  }

  return out;
}
