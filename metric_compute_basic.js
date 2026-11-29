// metric_compute_basic.js
// Works with quantities_basic.json. Shows numbers and one bar chart.
//
// compute(entries, quantities, view) is called whenever you save, or pick a
// different date range in the calendar.
//   entries: only the days inside the picked range, oldest first
//   view.label: the range as text, such as "All time" or "Nov 20 - Nov 28, 2026"

function compute(entries, quantities, view) {
  const nums = (key) => entries.map(e => e[key]).filter(v => typeof v === 'number');
  const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

  return [
    { label: 'Days logged', value: entries.length, note: view.label },
    { label: 'Average sleep', value: avg(nums('sleep')), note: 'hours' },
    { label: 'Average mood', value: avg(nums('mood')), note: 'out of 5' },
    {
      label: 'Mood by day',
      display: 'bar',
      data: entries.slice(-14).map(e => ({ label: e.date.slice(8), value: typeof e.mood === 'number' ? e.mood : null })),
      note: 'last 14 logged days in the range',
    },
  ];
}
