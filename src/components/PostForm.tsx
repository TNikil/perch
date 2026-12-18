'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { createProperty } from '@/app/actions';
import { CATEGORIES, DISTRICTS, COLOMBO, districtById } from '@/lib/constants';
import MapPicker from './MapPickerLoader';

async function compress(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Could not process a photo.'))), 'image/jpeg', 0.82));
}

export default function PostForm({ userId }: { userId: string }) {
  const [listing, setListing] = useState<'sale' | 'rent'>('sale');
  const [category, setCategory] = useState('house');
  const [district, setDistrict] = useState('Colombo');
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  const d = districtById(district);
  const center: [number, number] = d ? [d.lat, d.lng] : [COLOMBO.lat, COLOMBO.lng];
  const building = ['house', 'apartment'].includes(category);
  const hasFloor = !['land', 'agricultural'].includes(category);

  function useMyLocation() {
    navigator.geolocation?.getCurrentPosition((p) => setPin({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }), () => setError('Location is blocked. Click the map to place the pin instead.'));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError('');
    const fd = new FormData(e.currentTarget);
    if (files.length === 0) return setError('Add at least one photo.');
    setBusy(true);
    try {
      const id = crypto.randomUUID(), sb = createClient(), urls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const path = `${userId}/${id}/${i}.jpg`;
        const { error: up } = await sb.storage.from('property-images').upload(path, await compress(files[i]), { contentType: 'image/jpeg' });
        if (up) throw new Error('A photo failed to upload. Check your connection and try again.');
        urls.push(sb.storage.from('property-images').getPublicUrl(path).data.publicUrl);
      }
      const s = (k: string) => String(fd.get(k) ?? '');
      const n = (k: string) => (s(k).trim() === '' ? null : Number(s(k)));
      const res = await createProperty({
        id, listing_type: listing, category, rent_term: listing === 'rent' ? s('rent_term') || 'long' : null,
        title: s('title'), description: s('description'), price: n('price') ?? 0, district, city: s('city'), address: s('address'),
        lat: pin?.lat ?? null, lng: pin?.lng ?? null, bedrooms: n('bedrooms'), bathrooms: n('bathrooms'),
        land_perches: n('land_perches'), floor_sqft: n('floor_sqft'), images: urls,
      });
      if (!res.ok) throw new Error(res.error);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally { setBusy(false); }
  }

  if (done) return (
    <div className="border-l-4 border-palm bg-white p-6">
      <h2 className="text-2xl font-bold">Listing submitted</h2>
      <p className="mt-2 max-w-prose">We review every listing before it goes live. You can follow its status under My listings.</p>
      <div className="mt-4 flex gap-3"><Link href="/listings" className="btn">My listings</Link><button onClick={() => location.reload()} className="btn-ghost">Post another</button></div>
    </div>
  );

  const seg = (on: boolean) => `px-5 py-2.5 font-semibold ${on ? 'bg-ink text-white' : 'bg-white hover:bg-mist'}`;
  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <div className="flex w-fit border border-ink" role="group" aria-label="Listing type">
        <button type="button" aria-pressed={listing === 'sale'} onClick={() => setListing('sale')} className={seg(listing === 'sale')}>For sale</button>
        <button type="button" aria-pressed={listing === 'rent'} onClick={() => setListing('rent')} className={seg(listing === 'rent')}>For rent</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div><label className="label" htmlFor="category">Property type</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="field">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
          </select></div>
        {listing === 'rent' && (
          <div><label className="label" htmlFor="rent_term">Rental term</label>
            <select id="rent_term" name="rent_term" className="field"><option value="long">Long-term (per month)</option><option value="short">Short-term (per night)</option></select></div>
        )}
      </div>

      <div><label className="label" htmlFor="title">Title</label>
        <input id="title" name="title" required minLength={5} maxLength={120} className="field" placeholder="Three-bedroom house near the junction" /></div>
      <div><label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={5} className="field" /></div>
      <div className="grid gap-4 md:grid-cols-3">
        <div><label className="label" htmlFor="price">{listing === 'rent' ? 'Rent in Rs' : 'Price in Rs'}</label>
          <input id="price" name="price" type="number" min={1} step="any" required className="field" /></div>
        <div><label className="label" htmlFor="district">District</label>
          <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} className="field">
            {DISTRICTS.map((x) => <option key={x.id}>{x.id}</option>)}
          </select></div>
        <div><label className="label" htmlFor="city">Town</label><input id="city" name="city" className="field" /></div>
      </div>
      <div><label className="label" htmlFor="address">Street address (shown only to people you reply to)</label>
        <input id="address" name="address" className="field" /></div>

      <div className="grid gap-4 md:grid-cols-4">
        {building && <>
          <div><label className="label" htmlFor="bedrooms">Bedrooms</label><input id="bedrooms" name="bedrooms" type="number" min={0} className="field" /></div>
          <div><label className="label" htmlFor="bathrooms">Bathrooms</label><input id="bathrooms" name="bathrooms" type="number" min={0} className="field" /></div>
        </>}
        <div><label className="label" htmlFor="land_perches">Land size (perches)</label><input id="land_perches" name="land_perches" type="number" min={0} step="any" className="field" /></div>
        {hasFloor && <div><label className="label" htmlFor="floor_sqft">Floor area (sq ft)</label><input id="floor_sqft" name="floor_sqft" type="number" min={0} step="any" className="field" /></div>}
      </div>

      <div>
        <div className="mb-1 flex items-baseline justify-between"><span className="label !mb-0">Pin the location</span>
          <button type="button" onClick={useMyLocation} className="text-sm font-semibold text-sapphire underline">Use my location</button></div>
        <MapPicker center={center} pin={pin} onPick={setPin} />
        <p className="mt-1 text-sm text-slate">{pin ? `Pinned at ${pin.lat}, ${pin.lng}` : 'Click the map to drop a pin. Listings without a pin will not show on the map view.'}</p>
      </div>

      <div>
        <label className="label" htmlFor="photos">Photos (up to 10, the first is the cover)</label>
        <input id="photos" type="file" accept="image/*" multiple className="field"
          onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 10))} />
        {previews.length > 0 && <div className="mt-3 grid grid-cols-4 gap-2 md:grid-cols-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {previews.map((u) => <img key={u} src={u} alt="" className="aspect-square w-full object-cover" />)}</div>}
        <p className="mt-1 text-sm text-slate">Photos are resized to 1600 px before upload.</p>
      </div>

      {error && <p role="alert" className="border-l-4 border-red-700 bg-white p-3 text-sm font-medium text-red-700">{error}</p>}
      <div><button className="btn" disabled={busy}>{busy ? 'Uploading…' : 'Submit for review'}</button></div>
    </form>
  );
}
