// How wild was it? Scored on the phone while filming: loudness, sudden noise, and movement. No AI.
// samples: [ms, volume 0-128, movement 0-255] about ten times a second
export function wildest(samples, dur, win = 900) {
  if (samples.length < 3) return { peak: Math.round(dur / 2), wild: 20 };
  const vols = samples.map((s) => s[1]).sort((a, b) => a - b), usual = Math.max(vols[vols.length >> 1], 2), cap = (x) => Math.min(1, Math.max(0, x));
  let best = -1, ties = [dur / 2];
  for (const [t] of samples) {
    const near = samples.filter((s) => Math.abs(s[0] - t) <= win), avg = (i) => near.reduce((a, s) => a + s[i], 0) / near.length, v = avg(1), m = avg(2);
    const score = 0.35 * cap(v / 45) + 0.3 * cap((Math.max(...near.map((s) => s[1])) / usual - 1.2) / 2) + 0.35 * cap(m / 32) + 0.0005 * (v + m); // the last bit breaks ties toward the middle of the action
    if (score > best + 1e-6) { best = score; ties = [t]; } else if (score > best - 1e-6) ties.push(t);
  }
  const peak = ties[ties.length >> 1]; // equally wild moments: take the middle one
  return { peak: Math.round(peak), wild: Math.min(100, Math.round(best * 100)) };
}
