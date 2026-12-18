import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Gallery from '@/components/Gallery';
import InquiryForm from '@/components/InquiryForm';
import { landLabel } from '@/components/PropertyCard';
import { getProperty, getSavedIds } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { getLocale, getCurrency } from '@/lib/prefs';
import { tr, type Key } from '@/lib/dict';
import { money, dateLabel } from '@/lib/format';
import { SQFT_PER_SQM } from '@/lib/constants';
import { toggleSave } from '@/app/actions';
import { startConversation } from '@/app/actions2';
import { isOwnerVerified } from '@/lib/phase2';
import { hasSupabase } from '@/lib/supabase/env';
import ViewingForm from '@/components/ViewingForm';
import ReportForm from '@/components/ReportForm';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getProperty((await params).id);
  return { title: p?.title ?? 'Property' };
}

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProperty(id);
  if (!p) notFound();
  const [locale, cur, { user }] = await Promise.all([getLocale(), getCurrency(), getSession()]);
  const t = (k: Key) => tr(locale, k);
  const saved = (await getSavedIds(user?.id)).has(p.id);
  const ownerVerified = await isOwnerVerified(p.owner_id);
  const isOwner = Boolean(user && user.id === p.owner_id);
  const live = hasSupabase && p.status === 'approved';
  const wa = p.contact_whatsapp ? `https://wa.me/${p.contact_whatsapp}?text=${encodeURIComponent(`Hi, I am interested in "${p.title}" on Perch.`)}` : null;
  const isLand = p.category === 'land' || p.category === 'agricultural';
  const unit = p.listing_type === 'rent' ? (p.rent_term === 'short' ? t('per_night') : t('per_month')) : null;
  const place = [p.city, p.district].filter(Boolean).join(', ');
  const mapQ = p.lat != null && p.lng != null ? `${p.lat},${p.lng}` : encodeURIComponent(`${place}, Sri Lanka`);

  const rows: [string, string][] = [
    [t('listing'), p.listing_type === 'sale' ? t('for_sale') : `${t('for_rent')}${p.rent_term ? `, ${p.rent_term === 'short' ? t('short_term') : t('long_term')}` : ''}`],
    [t('type'), t(`cat_${p.category}` as Key)],
  ];
  if (p.bedrooms != null) rows.push([t('bedrooms'), String(p.bedrooms)]);
  if (p.bathrooms != null) rows.push([t('ba'), String(p.bathrooms)]);
  if (p.land_perches != null) rows.push([t('land_size'), `${landLabel(p.land_perches, locale)}${p.land_perches >= 160 ? ` (${p.land_perches} ${t('perches')})` : ''}`]);
  if (p.floor_sqft != null) rows.push([t('floor_area'), `${Math.round(p.floor_sqft).toLocaleString('en-US')} ${t('sqft')} (${Math.round(p.floor_sqft / SQFT_PER_SQM).toLocaleString('en-US')} ${t('sqm')})`]);
  if (isLand && p.listing_type === 'sale' && p.land_perches) rows.push([t('price_perch'), money(p.price / p.land_perches, cur, true)]);
  rows.push([t('listed'), dateLabel(p.created_at)]);

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 lg:grid-cols-[1fr_340px]">
      <div>
        <Link href={`/search?district=${encodeURIComponent(p.district)}`} className="text-sm font-semibold text-sapphire underline underline-offset-2">{p.district}</Link>
        <Gallery images={p.images} category={p.category} title={p.title} />
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex gap-2">
              {p.featured && <span className="bg-turmeric px-2 py-1 text-xs font-bold">{t('featured')}</span>}
              {p.verified && <span className="bg-palm px-2 py-1 text-xs font-bold text-white">{t('verified')}</span>}
              {ownerVerified && <span className="border border-palm px-2 py-1 text-xs font-bold text-palm">ID-verified owner</span>}
            </div>
            <h1 className="text-3xl font-extrabold leading-tight">{p.title}</h1>
            <p className="mt-1 text-slate">{place}</p>
          </div>
          <p className="font-display text-3xl font-extrabold">{money(p.price, cur, true)}{unit && <span className="ml-2 text-base font-medium text-slate">{unit}</span>}</p>
        </div>

        <h2 className="mb-3 mt-10 text-xl font-bold">{t('details')}</h2>
        <dl className="grid border-t border-line sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 sm:odd:pr-6 sm:even:pl-6">
              <dt className="text-slate">{k}</dt><dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        {p.description && (<>
          <h2 className="mb-3 mt-10 text-xl font-bold">{t('description')}</h2>
          <p className="max-w-prose whitespace-pre-line">{p.description}</p>
        </>)}

        <h2 className="mb-3 mt-10 text-xl font-bold">{t('location')}</h2>
        <iframe title={`Map: ${place}`} loading="lazy" className="h-80 w-full border border-line"
          src={`https://www.google.com/maps?q=${mapQ}&z=15&output=embed`} />
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="border border-line bg-white p-5">
          <h2 className="mb-4 text-xl font-bold">{t('inq_title')}</h2>
          <InquiryForm propertyId={p.id} locale={locale} />
        </div>
        <form action={toggleSave} className="mt-3">
          <input type="hidden" name="property_id" value={p.id} />
          <button className="btn-ghost w-full !py-3" aria-pressed={saved}>{saved ? `✓ ${t('unsave')}` : t('save')}</button>
        </form>
        {live && !isOwner && (
          <div className="mt-3 grid gap-3">
            {user ? (
              <form action={startConversation}><input type="hidden" name="property_id" value={p.id} /><button className="btn w-full !py-3">Message the owner</button></form>
            ) : (
              <Link href={`/login?next=/property/${p.id}`} className="btn w-full !py-3">Sign in to message the owner</Link>
            )}
            {wa && <a href={wa} target="_blank" rel="noreferrer" className="btn-ghost w-full !py-3">Chat on WhatsApp</a>}
            <div className="border border-line bg-white p-5">
              <h2 className="mb-3 text-xl font-bold">Book a viewing</h2>
              {user ? <ViewingForm propertyId={p.id} /> : <Link href={`/login?next=/property/${p.id}`} className="font-semibold text-sapphire underline">Sign in to request a viewing</Link>}
            </div>
            <details className="text-sm">
              <summary className="cursor-pointer font-semibold text-slate underline underline-offset-2">Report this listing</summary>
              {user ? <ReportForm propertyId={p.id} /> : <Link href={`/login?next=/property/${p.id}`} className="mt-2 block font-semibold text-sapphire underline">Sign in to report</Link>}
            </details>
          </div>
        )}
      </aside>
    </div>
  );
}
