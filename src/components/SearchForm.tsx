'use client';
import { useState } from 'react';
import { DISTRICTS, CATEGORIES, dname, type Locale } from '@/lib/constants';
import { tr, type Key } from '@/lib/dict';

type Init = { type?: string; category?: string; district?: string; min?: string; max?: string; beds?: string; q?: string; lat?: string; lng?: string; radius?: string };
type Tab = 'all' | 'sale' | 'rent' | 'land';

export default function SearchForm({ locale, initial, variant }: { locale: Locale; initial: Init; variant: 'hero' | 'side' }) {
  const t = (k: Key) => tr(locale, k);
  const hero = variant === 'hero';
  const start: Tab = initial.type === 'rent' ? 'rent' : initial.category === 'land' ? 'land' : initial.type === 'sale' || hero ? 'sale' : 'all';
  const [tab, setTab] = useState<Tab>(start);
  const [near, setNear] = useState<{ lat: string; lng: string } | null>(initial.lat && initial.lng ? { lat: initial.lat, lng: initial.lng } : null);
  const [denied, setDenied] = useState(false);

  function locate() {
    setDenied(false);
    if (!navigator.geolocation) return setDenied(true);
    navigator.geolocation.getCurrentPosition(
      (p) => setNear({ lat: p.coords.latitude.toFixed(4), lng: p.coords.longitude.toFixed(4) }),
      () => setDenied(true), { timeout: 8000 });
  }

  const tabs: { id: Tab; label: string }[] = [
    ...(hero ? [] : [{ id: 'all' as Tab, label: t('all') }]),
    { id: 'sale', label: t('nav_buy') }, { id: 'rent', label: t('nav_rent') }, { id: 'land', label: t('nav_land') },
  ];
  const wrap = hero ? 'grid gap-3 md:grid-cols-12' : 'grid gap-3';
  const SPAN: Record<number, string> = { 2: 'md:col-span-2', 3: 'md:col-span-3', 4: 'md:col-span-4', 5: 'md:col-span-5', 6: 'md:col-span-6' };
  const span = (n: number) => (hero ? SPAN[n] : '');

  return (
    <form action="/search" className={hero ? 'bg-white p-4 text-ink shadow-[0_8px_0_0_rgba(16,27,45,0.12)] md:p-6' : 'border border-line bg-white p-4'}>
      <div role="group" className="mb-4 flex gap-6 border-b border-line">
        {tabs.map((x) => (
          <button type="button" key={x.id} aria-pressed={tab === x.id} onClick={() => setTab(x.id)}
            className={`-mb-px border-b-4 pb-2 font-display text-lg font-bold ${tab === x.id ? 'border-turmeric' : 'border-transparent text-slate hover:text-ink'}`}>
            {x.label}
          </button>
        ))}
      </div>
      {tab === 'sale' || tab === 'land' ? <input type="hidden" name="type" value="sale" /> : tab === 'rent' ? <input type="hidden" name="type" value="rent" /> : null}
      {tab === 'land' && <input type="hidden" name="category" value="land" />}
      {near && (<>
        <input type="hidden" name="lat" value={near.lat} /><input type="hidden" name="lng" value={near.lng} />
      </>)}

      <div className={wrap}>
        <div className={span(tab === 'land' ? 6 : 5)}>
          <label className="label" htmlFor={`q-${variant}`}>{t('keyword')}</label>
          <input id={`q-${variant}`} name="q" defaultValue={initial.q} className="field" placeholder="Nugegoda, Galle, Kandy…" />
        </div>
        <div className={span(tab === 'land' ? 6 : 4)}>
          <label className="label" htmlFor={`d-${variant}`}>{t('district')}</label>
          <select id={`d-${variant}`} name="district" defaultValue={initial.district ?? ''} className="field">
            <option value="">{t('any_district')}</option>
            {DISTRICTS.map((d) => <option key={d.id} value={d.id}>{dname(d, locale)}</option>)}
          </select>
        </div>
        {tab !== 'land' && (
          <div className={span(3)}>
            <label className="label" htmlFor={`c-${variant}`}>{t('prop_type')}</label>
            <select id={`c-${variant}`} name="category" defaultValue={initial.category && initial.category !== 'land' ? initial.category : ''} className="field">
              <option value="">{t('any_type')}</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t(`cat_${c}` as Key)}</option>)}
            </select>
          </div>
        )}
        <div className={span(3)}>
          <label className="label" htmlFor={`min-${variant}`}>{t('min_price')}</label>
          <input id={`min-${variant}`} name="min" inputMode="numeric" defaultValue={initial.min} className="field" placeholder="0" />
        </div>
        <div className={span(3)}>
          <label className="label" htmlFor={`max-${variant}`}>{t('max_price')}</label>
          <input id={`max-${variant}`} name="max" inputMode="numeric" defaultValue={initial.max} className="field" placeholder="Any" />
        </div>
        <div className={span(2)}>
          <label className="label" htmlFor={`b-${variant}`}>{t('bedrooms')}</label>
          <select id={`b-${variant}`} name="beds" defaultValue={initial.beds ?? ''} className="field">
            <option value="">{t('any')}</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </div>
        <div className={`${span(4)} flex items-end`}>
          <button className="btn w-full">{t('search')}</button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {near ? (
          <>
            <span className="font-medium">{t('near_me_on')}</span>
            <label className="flex items-center gap-2">{t('radius')}
              <select name="radius" defaultValue={initial.radius ?? '10'} className="field !w-auto !py-1">
                {[2, 5, 10, 25, 50].map((r) => <option key={r} value={r}>{r} km</option>)}
              </select>
            </label>
            <button type="button" onClick={() => setNear(null)} className="font-semibold underline">{t('clear')}</button>
          </>
        ) : (
          <button type="button" onClick={locate} className="font-semibold text-sapphire underline underline-offset-2">{t('near_me')}</button>
        )}
        {denied && <span className="text-slate">{t('loc_denied')}</span>}
      </div>
    </form>
  );
}
