import siteJson from '../data/site.json';
import climateJson from '../data/climate.json';
import pricesJson from '../data/prices.json';
import type { SiteData, SiteGeo } from '../engine/site';
import type { Climate } from '../engine/types';
import { createContext, type Context } from '../engine/model';

export const site = siteJson as unknown as SiteData;
// The full site file (address, title and map layers) is gitignored, so only the owner's local copy shows them.
const privateSite = import.meta.glob<SiteGeo>('../data/site.private.json', { eager: true, import: 'default' });
export const siteGeo: SiteGeo | null = Object.values(privateSite)[0] ?? null;
export const climate = climateJson as unknown as Climate & { source: string; url: string; dniScale: number; monthsSelected: { month: number; year: number }[] };
export const prices = pricesJson as unknown as { source: string; url: string; period: string; intervalMean: number; negativeIntervalShare: number; price: number[] };

let ctx: Context | null = null;
export function getContext(): Context {
  if (!ctx) ctx = createContext(site, climate, prices.price);
  return ctx;
}
