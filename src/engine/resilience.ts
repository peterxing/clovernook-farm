import type { IslandResult } from './types';

/**
 * Island mode: the grid is gone for the whole typical year and the solar and battery alone carry the site. The essential
 * load (homes, farm, greenhouse) comes first; GPU servers are added until the battery would run short in some hour.
 * Each test runs the year twice so the battery starts the counted year from its own end-of-year state.
 */
export function islandAnalysis(
  pvAc: ArrayLike<number>, gpu: ArrayLike<number>, other: ArrayLike<number>,
  o: { bessKwh: number; bessKw: number; rtePct: number; minSocPct: number; servers: number },
): IslandResult {
  const n = pvAc.length;
  const usable = Math.max(0, o.bessKwh * (1 - o.minSocPct / 100));
  const eta = Math.sqrt(Math.min(1, Math.max(0.01, o.rtePct / 100))); // one-way efficiency
  const run = (gpuShare: number) => {
    let soc = usable, short = 0, demand = 0;
    for (let pass = 0; pass < 2; pass++) {
      short = 0; demand = 0;
      for (let t = 0; t < n; t++) {
        const load = other[t] + gpu[t] * gpuShare;
        demand += load;
        const net = pvAc[t] - load;
        if (net >= 0) soc = Math.min(usable, soc + Math.min(net, o.bessKw) * eta);
        else {
          const out = Math.min(-net, o.bessKw, soc * eta);
          soc -= out / eta;
          short += -net - out;
        }
      }
    }
    return { short, demand };
  };
  const ok = (k: number) => run(o.servers > 0 ? k / o.servers : 0).short <= 0.5; // kWh a year: rounding only
  const essential = run(0);
  let carried = 0;
  if (ok(0)) {
    let lo = 0, hi = o.servers;
    while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (ok(mid)) lo = mid; else hi = mid - 1; }
    carried = lo;
  }
  const all = run(o.servers > 0 ? 1 : 0);
  let otherSum = 0;
  for (let t = 0; t < n; t++) otherSum += other[t];
  const essentialKw = otherSum / Math.max(1, n);
  return {
    essentialKw,
    essentialSecure: essential.short <= 0.5,
    serversCarried: carried,
    shortfallAllPct: all.demand > 0 ? (100 * all.short) / all.demand : 0,
    batteryDays: essentialKw > 0 ? (usable * eta) / (essentialKw * 24) : 0,
  };
}
