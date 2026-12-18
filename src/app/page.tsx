import Link from 'next/link';
import SearchForm from '@/components/SearchForm';
import PropertyCard from '@/components/PropertyCard';
import { getFeatured, getDistrictCounts } from '@/lib/data';
import { getLocale, getCurrency } from '@/lib/prefs';
import { tr } from '@/lib/dict';
import { DISTRICTS, dname } from '@/lib/constants';

export default async function Home() {
  const [locale, cur] = await Promise.all([getLocale(), getCurrency()]);
  const [featured, counts] = await Promise.all([getFeatured(), getDistrictCounts()]);
  return (
    <>
      <section className="bg-sapphire text-white">
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-14 md:pt-20">
          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.04] md:text-6xl">{tr(locale, 'hero_title')}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/80">{tr(locale, 'hero_sub')}</p>
        </div>
      </section>
      <div className="relative z-10 mx-auto -mt-16 max-w-6xl px-4">
        <SearchForm locale={locale} initial={{}} variant="hero" />
      </div>

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="text-3xl font-bold">{tr(locale, 'featured')}</h2>
          <Link href="/search" className="font-semibold text-sapphire underline underline-offset-2">{tr(locale, 'search')}</Link>
        </div>
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => <PropertyCard key={p.id} p={p} locale={locale} cur={cur} />)}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-4">
        <h2 className="mb-6 text-3xl font-bold">{tr(locale, 'browse_district')}</h2>
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-5">
          {DISTRICTS.map((d) => (
            <li key={d.id} className="border-t border-line">
              <Link href={`/search?district=${encodeURIComponent(d.id)}`} className="flex items-baseline justify-between py-2.5 hover:text-sapphire">
                <span className="font-medium">{dname(d, locale)}</span>
                <span className="tabular-nums text-sm text-slate" aria-label={`${counts[d.id] ?? 0} ${tr(locale, 'listings')}`}>{counts[d.id] ?? 0}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-12">
          <div>
            <h2 className="text-3xl font-bold">{tr(locale, 'cta_title')}</h2>
            <p className="mt-2 max-w-lg text-white/75">{tr(locale, 'cta_body')}</p>
          </div>
          <Link href="/post" className="btn-turmeric">{tr(locale, 'post')}</Link>
        </div>
      </section>
    </>
  );
}
