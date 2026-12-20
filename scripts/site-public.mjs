// The published site data carries no street address, title, coordinates or map layers. The model only needs areas,
// planning facts and the array zones and equipment pad in local metres (east, north), so those are converted here with
// the same arithmetic the engine used to apply at runtime. The full file stays in src/data/site.private.json (gitignored)
// for local use: it restores the address and the map when it is present.
export function publicSite(full) {
  const f = full.layout.localFrame;
  const local = ([lon, lat]) => [(lon - f.originLon) * f.mPerDegLon, (lat - f.originLat) * f.mPerDegLat];
  const polys = (p) => p.map((poly) => poly.map((ring) => ring.map(local)));
  const e = full.elevation;
  return {
    generated: full.generated,
    areaHa: full.areaHa,
    perimeterM: full.perimeterM,
    zones: Object.fromEntries(Object.entries(full.zones).map(([k, z]) => [k, { areaHa: z.areaHa, minLotSizeHa: z.minLotSizeHa, name: z.name }])),
    acidSulfate: full.acidSulfate.map((a) => ({ cls: a.cls, areaHa: a.areaHa })),
    elevation: { source: e.source, minM: e.minM, p10M: e.p10M, medianM: e.medianM, p90M: e.p90M, maxM: e.maxM, haAbove: e.haAbove },
    planning: full.planning,
    layout: {
      arrayZoneKeepTrees: polys(full.layout.arrayZoneKeepTrees),
      arrayZoneNoTrees: polys(full.layout.arrayZoneNoTrees),
      arrayZoneKeepTreesHa: full.layout.arrayZoneKeepTreesHa,
      arrayZoneNoTreesHa: full.layout.arrayZoneNoTreesHa,
      pad: { centre: local(full.layout.pad.centre), angleDeg: full.layout.pad.angleDeg },
    },
    sources: full.sources.map((s) => ({ name: s.name.replace(` (${full.lotPlan})`, ''), url: s.url })),
  };
}

/** Weather data is labelled to the nearest 0.1 degree (about 10 km), enough for sun geometry and no more. */
export const coarse = (v) => Math.round(v * 10) / 10;
