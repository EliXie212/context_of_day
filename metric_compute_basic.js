// metric_compute_basic.js
// Three simple all-time metrics for the quantities_basic.json example.

function compute(entries) {
  const nums = (key) => entries.map(e => e[key]).filter(v => typeof v === 'number');
  const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

  return [
    { label: 'Days logged', value: entries.length },
    { label: 'Average sleep', value: avg(nums('sleep')), note: 'hours, all time' },
    { label: 'Average mood', value: avg(nums('mood')), note: 'out of 5, all time' },
  ];
}
