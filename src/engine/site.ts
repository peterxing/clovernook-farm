export type LonLat = [number, number];
export type GeoRing = LonLat[];
export type GeoPolygon = GeoRing[]; // [outer, ...holes]
/** Local metres east and north of an unpublished origin. */
export type Point = [number, number];
export type Polygon = Point[][]; // [outer, ...holes]

/**
 * The published site data (src/data/site.json): areas, planning facts and the array zones and equipment pad in local
 * metres. It carries no address, title or coordinates, so the public site can't be used to locate the land.
 */
export interface SiteData {
  generated: string;
  areaHa: number;
  perimeterM: number;
  zones: Record<'RU1' | 'R5', { areaHa: number; minLotSizeHa: number; name: string }>;
  acidSulfate: { cls: string; areaHa: number }[];
  elevation: {
    source: string;
    minM: number; p10M: number; medianM: number; p90M: number; maxM: number;
    haAbove: Record<string, number>;
  };
  planning: {
    lep: string;
    zoning: Record<string, { pct: number; amendment: string }>;
    maxBuildingHeightM: number;
    heritage: boolean;
    floodPlanningMapFeatures: number;
    bushfire: string;
    obstacleLimitationSurfaceM: number;
    koalaManagementArea: boolean;
    coastalEnvironmentArea: boolean;
  };
  layout: {
    arrayZoneKeepTrees: Polygon[];
    arrayZoneNoTrees: Polygon[];
    arrayZoneKeepTreesHa: number;
    arrayZoneNoTreesHa: number;
    pad: { centre: Point; angleDeg: number };
  };
  sources: { name: string; url: string }[];
}

/**
 * The full site data with the address, title, coordinates and map layers (src/data/site.private.json). It is gitignored
 * and only exists on the owner's machine, where it restores the address and the site map.
 */
export interface SiteGeo {
  generated: string;
  address: string;
  lotPlan: string;
  addressPoint: LonLat;
  centroid: LonLat;
  areaHa: number;
  perimeterM: number;
  lot: GeoRing[];
  zones: Record<'RU1' | 'R5', { areaHa: number; rings: GeoPolygon[]; minLotSizeHa: number; name: string }>;
  acidSulfate: { cls: string; areaHa: number; rings: GeoPolygon[] }[];
  elevation: SiteData['elevation'] & { grid: [number, number, number][] };
  planning: SiteData['planning'];
  layout: {
    arrayZoneKeepTrees: GeoPolygon[];
    arrayZoneNoTrees: GeoPolygon[];
    arrayZoneKeepTreesHa: number;
    arrayZoneNoTreesHa: number;
    trees: GeoRing[];
    dam: { centre: LonLat; radiusM: number };
    house: LonLat;
    pad: { centre: LonLat; angleDeg: number };
    refugeMound: { centre: LonLat; angleDeg: number };
    greenhouse: { centre: LonLat; angleDeg: number };
    grannyFlat: LonLat;
    cabins: LonLat[];
    accessTrack: LonLat[];
    northBufferLine: LonLat[];
    localFrame: { originLon: number; originLat: number; mPerDegLon: number; mPerDegLat: number };
  };
  airport: { name: string; lonLat: LonLat };
  sources: { name: string; url: string }[];
}
