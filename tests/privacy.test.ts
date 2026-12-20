import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import siteJson from '../src/data/site.json';
import climateJson from '../src/data/climate.json';

const decimals = (v: number) => (String(v).split('.')[1] ?? '').length;

describe('published site data', () => {
  const site = siteJson as unknown as Record<string, unknown> & { layout: Record<string, unknown>; zones: Record<string, Record<string, unknown>>; acidSulfate: Record<string, unknown>[]; elevation: Record<string, unknown> };

  it('carries no address, title, coordinates or map layers', () => {
    for (const k of ['address', 'lotPlan', 'addressPoint', 'centroid', 'lot', 'airport']) expect(site, k).not.toHaveProperty(k);
    expect(Object.keys(site.layout).sort()).toEqual(['arrayZoneKeepTrees', 'arrayZoneKeepTreesHa', 'arrayZoneNoTrees', 'arrayZoneNoTreesHa', 'pad']);
    for (const z of Object.values(site.zones)) expect(z).not.toHaveProperty('rings');
    for (const a of site.acidSulfate) expect(a).not.toHaveProperty('rings');
    expect(site.elevation).not.toHaveProperty('grid');
  });

  it('keeps the layout in local metres', () => {
    const pts: number[] = [];
    const walk = (o: unknown) => { if (Array.isArray(o)) o.forEach(walk); else if (typeof o === 'number') pts.push(o); };
    walk([site.layout.arrayZoneKeepTrees, site.layout.arrayZoneNoTrees, (site.layout.pad as { centre: number[] }).centre]);
    expect(pts.length).toBeGreaterThan(10);
    for (const v of pts) expect(Math.abs(v)).toBeLessThan(2000);
  });

  it('labels the weather data to 0.1 degree', () => {
    const c = climateJson as unknown as { lat: number; lon: number; url: string };
    expect(decimals(c.lat)).toBeLessThanOrEqual(1);
    expect(decimals(c.lon)).toBeLessThanOrEqual(1);
    expect(c.url).toContain(`lat=${c.lat}&lon=${c.lon}`);
  });
});

// The owner's machine keeps a gitignored list of identifying terms (scripts/private-terms.txt, one per line), and every
// published file is checked against it before the daily research pushes. Elsewhere (e.g. CI) the list is absent. Files
// are read at run time, not through import.meta.glob, so the test can't be served a cached list.
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TERMS_FILE = join(ROOT, 'scripts', 'private-terms.txt');
const terms = existsSync(TERMS_FILE)
  ? readFileSync(TERMS_FILE, 'utf8').split(/\r?\n/).map((t) => t.trim()).filter((t) => t && !t.startsWith('#'))
  : [];
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.cache', '.vite', 'coverage']);
const PRIVATE_FILES = new Set(['site.private.json', 'site.local.json', 'private-terms.txt']);
function publishedFiles(dir = ROOT, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) publishedFiles(p, out); }
    else if (/\.(ts|tsx|mjs|js|json|css|html|md|ya?ml|txt)$/i.test(e.name) && !PRIVATE_FILES.has(e.name)) out.push(p);
  }
  return out;
}

describe('published files', () => {
  it('include the main sources', () => {
    const files = publishedFiles().map((f) => relative(ROOT, f).replace(/\\/g, '/'));
    expect(files).toEqual(expect.arrayContaining(['README.md', 'index.html', 'src/data/delivery-plan.json', 'src/engine/model.ts', '.github/workflows/pages.yml']));
  });
  it.skipIf(terms.length === 0)('contain none of the private terms', () => {
    const hits: string[] = [];
    for (const file of publishedFiles()) {
      const lower = readFileSync(file, 'utf8').toLowerCase();
      terms.forEach((t, i) => { if (lower.includes(t.toLowerCase())) hits.push(`${relative(ROOT, file)} contains private term #${i + 1}`); });
    }
    expect(hits).toEqual([]);
  });
});
