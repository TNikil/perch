import Link from 'next/link';
import PropertyImage from './PropertyImage';
import { tr, type Key } from '@/lib/dict';
import { money, trimNum, perchesToAcres } from '@/lib/format';
import { PERCHES_PER_ACRE, type Currency, type Locale } from '@/lib/constants';
import type { Property } from '@/lib/types';

export function landLabel(p: number, l: Locale) {
  return p >= PERCHES_PER_ACRE ? `${trimNum(perchesToAcres(p))} ${tr(l, 'acres')}` : `${trimNum(p)} ${tr(l, 'perches')}`;
}

export default function PropertyCard({ p, locale, cur, status }: { p: Property; locale: Locale; cur: Currency; status?: boolean }) {
  const t = (k: Key) => tr(locale, k);
  const isLand = p.category === 'land' || p.category === 'agricultural';
  const unit = p.listing_type === 'rent' ? (p.rent_term === 'short' ? t('per_night') : t('per_month')) : null;
  const specs: string[] = [];
  if (p.bedrooms != null) specs.push(`${p.bedrooms} ${t('bd')}`);
  if (p.bathrooms != null) specs.push(`${p.bathrooms} ${t('ba')}`);
  if (p.land_perches != null) specs.push(landLabel(p.land_perches, locale));
  if (p.floor_sqft != null) specs.push(`${Math.round(p.floor_sqft).toLocaleString('en-US')} ${t('sqft')}`);
  const perPerch = isLand && p.listing_type === 'sale' && p.land_perches ? money(p.price / p.land_perches, cur) : null;
  const label: Record<string, string> = { pending: 'In review', approved: 'Live', rejected: 'Rejected', closed: 'Closed' };

  return (
    <article className="group border-t-2 border-ink pt-3">
      <Link href={`/property/${p.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-mist">
          <PropertyImage url={p.images[0]} category={p.category} alt={p.title} />
          <div className="absolute left-0 top-0 flex flex-col items-start gap-1">
            {p.featured && <span className="bg-turmeric px-2 py-1 text-xs font-bold text-ink">{t('featured')}</span>}
            {p.verified && <span className="bg-palm px-2 py-1 text-xs font-bold text-white">{t('verified')}</span>}
          </div>
          <div className="absolute bottom-0 left-0 bg-ink px-3 py-2 text-white">
            <span className="font-display text-xl font-bold">{money(p.price, cur)}</span>
            {unit && <span className="ml-1.5 text-xs text-white/75">{unit}</span>}
          </div>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug group-hover:text-sapphire">{p.title}</h3>
      </Link>
      <p className="mt-0.5 text-sm text-slate">{[p.city, p.district].filter(Boolean).join(', ')}</p>
      <div className="mt-2 flex flex-wrap text-sm font-medium">
        {specs.map((s, i) => (
          <span key={i} className={`py-0.5 pr-3 ${i > 0 ? 'border-l border-line pl-3' : ''}`}>{s}</span>
        ))}
      </div>
      {perPerch && <p className="mt-1 text-sm text-slate">{perPerch} {t('per_perch')}</p>}
      {status && <p className="mt-2 inline-block border border-ink px-2 py-0.5 text-xs font-semibold">{label[p.status]}</p>}
    </article>
  );
}
