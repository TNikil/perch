import Link from 'next/link';
import type { Metadata } from 'next';
import SearchForm from '@/components/SearchForm';
import PropertyCard from '@/components/PropertyCard';
import MapView, { type Pin } from '@/components/MapViewLoader';
import { getProperties } from '@/lib/data';
import { getLocale, getCurrency } from '@/lib/prefs';
import { tr } from '@/lib/dict';
import { money } from '@/lib/format';
import type { Filters } from '@/lib/types';

export const metadata: Metadata = { title: 'Search properties' };
type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | string[] | undefined) => { const s = one(v); const n = Number(s); return s && Number.isFinite(n) ? n : undefined; };

export default async function Search({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [locale, cur] = await Promise.all([getLocale(), getCurrency()]);
  const t = (k: Parameters<typeof tr>[1]) => tr(locale, k);
  const type = one(sp.type) === 'rent' ? 'rent' : one(sp.type) === 'sale' ? 'sale' : undefined;
  const sortRaw = one(sp.sort);
  const f: Filters = {
    type, category: one(sp.category) || undefined, district: one(sp.district) || undefined, q: one(sp.q)?.trim() || undefined,
    min: num(sp.min), max: num(sp.max), beds: num(sp.beds), lat: num(sp.lat), lng: num(sp.lng), radius: num(sp.radius) ?? (num(sp.lat) != null ? 10 : undefined),
    sort: sortRaw === 'price_asc' || sortRaw === 'price_desc' ? sortRaw : 'new',
  };
  const list = await getProperties(f);
  const view = one(sp.view) === 'map' ? 'map' : 'list';

  const href = (o: Record<string, string>) => {
    const p = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => { const s = one(v); if (s) p.set(k, s); });
    Object.entries(o).forEach(([k, v]) => p.set(k, v));
    return `/search?${p.toString()}`;
  };
  const link = (on: boolean) => `py-1 ${on ? 'border-b-2 border-ink font-semibold' : 'text-slate hover:text-ink'}`;
  const pins: Pin[] = list.filter((p) => p.lat != null && p.lng != null)
    .map((p) => ({ id: p.id, lat: p.lat!, lng: p.lng!, label: money(p.price, cur), title: p.title, href: `/property/${p.id}` }));

  const initial = {
    type, category: f.category, district: f.district, q: f.q, min: one(sp.min), max: one(sp.max), beds: one(sp.beds),
    lat: one(sp.lat), lng: one(sp.lng), radius: one(sp.radius),
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[300px_1fr]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <SearchForm key={JSON.stringify(initial)} locale={locale} initial={initial} variant="side" />
      </aside>
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-3">
          <h1 className="text-2xl font-bold">{list.length} {t('properties')}</h1>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <nav className="flex gap-4" aria-label="Sort">
              <Link href={href({ sort: 'new' })} className={link(f.sort === 'new')}>{t('sort_new')}</Link>
              <Link href={href({ sort: 'price_asc' })} className={link(f.sort === 'price_asc')}>{t('sort_low')}</Link>
              <Link href={href({ sort: 'price_desc' })} className={link(f.sort === 'price_desc')}>{t('sort_high')}</Link>
            </nav>
            <nav className="flex gap-4" aria-label="View">
              <Link href={href({ view: 'list' })} className={link(view === 'list')}>{t('view_list')}</Link>
              <Link href={href({ view: 'map' })} className={link(view === 'map')}>{t('view_map')}</Link>
            </nav>
          </div>
        </div>
        {list.length === 0 ? (
          <p className="max-w-prose border-l-4 border-turmeric bg-white p-4">{t('no_results')}</p>
        ) : view === 'map' ? (
          <MapView pins={pins} />
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => <PropertyCard key={p.id} p={p} locale={locale} cur={cur} />)}
          </div>
        )}
      </section>
    </div>
  );
}
