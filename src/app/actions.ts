'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { hasSupabase } from '@/lib/supabase/env';
import { getSession } from '@/lib/auth';
import { CATEGORIES, DISTRICTS } from '@/lib/constants';

const YEAR = 60 * 60 * 24 * 365;

/** Sri Lankan mobile to international digits, e.g. 0771234567 -> 94771234567. Returns null if it does not look valid. */
function normalizeWhatsApp(raw: string): string | null {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('0')) d = '94' + d.slice(1);
  return /^\d{11,13}$/.test(d) ? d : null;
}

export async function setLocale(fd: FormData) {
  const v = String(fd.get('locale'));
  (await cookies()).set('locale', v === 'si' || v === 'ta' ? v : 'en', { path: '/', maxAge: YEAR });
  revalidatePath('/', 'layout');
}
export async function setCurrency(fd: FormData) {
  (await cookies()).set('currency', String(fd.get('currency')) === 'USD' ? 'USD' : 'LKR', { path: '/', maxAge: YEAR });
  revalidatePath('/', 'layout');
}
export async function signOut() {
  if (hasSupabase) await (await createClient()).auth.signOut();
  redirect('/');
}

export type InquiryState = { ok: boolean; code: 'sent' | 'invalid' | 'error' | 'demo' } | null;

export async function sendInquiry(_prev: InquiryState, fd: FormData): Promise<InquiryState> {
  if (String(fd.get('website') ?? '')) return { ok: true, code: 'sent' }; // honeypot
  const property_id = String(fd.get('property_id') ?? '');
  const name = String(fd.get('name') ?? '').trim();
  const email = String(fd.get('email') ?? '').trim();
  const phone = String(fd.get('phone') ?? '').trim();
  const message = String(fd.get('message') ?? '').trim();
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || message.length < 10 || message.length > 2000) return { ok: false, code: 'invalid' };
  if (!hasSupabase) return { ok: true, code: 'demo' };
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { error } = await sb.from('inquiries').insert({ property_id, sender_id: user?.id ?? null, name, email, phone: phone || null, message });
  return error ? { ok: false, code: 'error' } : { ok: true, code: 'sent' };
}

export async function toggleSave(fd: FormData) {
  const id = String(fd.get('property_id'));
  if (!hasSupabase) return;
  const { user } = await getSession();
  if (!user) redirect(`/login?next=/property/${id}`);
  const sb = await createClient();
  const { data } = await sb.from('saved_properties').select('property_id').eq('user_id', user.id).eq('property_id', id).maybeSingle();
  if (data) await sb.from('saved_properties').delete().eq('user_id', user.id).eq('property_id', id);
  else await sb.from('saved_properties').insert({ user_id: user.id, property_id: id });
  revalidatePath(`/property/${id}`);
  revalidatePath('/saved');
}

export interface PostInput {
  id: string; listing_type: 'sale' | 'rent'; category: string; rent_term: string | null;
  title: string; description: string; price: number; district: string; city: string; address: string;
  lat: number | null; lng: number | null; bedrooms: number | null; bathrooms: number | null;
  land_perches: number | null; floor_sqft: number | null; contact_whatsapp: string; images: string[];
}

export async function createProperty(i: PostInput): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const { user } = await getSession();
  if (!user) return { ok: false, error: 'Sign in to post a property.' };
  if (i.title.trim().length < 5) return { ok: false, error: 'Add a title of at least 5 characters.' };
  if (!(i.price > 0)) return { ok: false, error: 'Enter a price greater than zero.' };
  if (!DISTRICTS.some((d) => d.id === i.district)) return { ok: false, error: 'Choose a district.' };
  if (!(CATEGORIES as readonly string[]).includes(i.category)) return { ok: false, error: 'Choose a property type.' };
  if (!['sale', 'rent'].includes(i.listing_type)) return { ok: false, error: 'Choose sale or rent.' };
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-images/${user.id}/`;
  const images = i.images.filter((u) => u.startsWith(prefix)).slice(0, 12);
  if (images.length === 0) return { ok: false, error: 'Add at least one photo.' };
  const sb = await createClient();
  const { error } = await sb.from('properties').insert({
    id: i.id, owner_id: user.id, title: i.title.trim(), description: i.description.trim() || null,
    listing_type: i.listing_type, category: i.category, rent_term: i.listing_type === 'rent' ? (i.rent_term === 'short' ? 'short' : 'long') : null,
    price: i.price, district: i.district, city: i.city.trim() || null, address: i.address.trim() || null,
    contact_whatsapp: normalizeWhatsApp(i.contact_whatsapp ?? ''), lat: i.lat, lng: i.lng, bedrooms: i.bedrooms, bathrooms: i.bathrooms, land_perches: i.land_perches, floor_sqft: i.floor_sqft,
  });
  if (error) return { ok: false, error: 'We could not save your listing. Check the fields and try again.' };
  await sb.from('property_images').insert(images.map((url, position) => ({ property_id: i.id, url, position })));
  revalidatePath('/listings');
  return { ok: true, id: i.id };
}

const OPS: Record<string, Record<string, unknown>> = {
  approve: { status: 'approved' }, reject: { status: 'rejected' }, reopen: { status: 'pending' },
  feature: { featured: true }, unfeature: { featured: false }, verify: { verified: true }, unverify: { verified: false },
};

export async function adminAction(fd: FormData) {
  const { user, role } = await getSession();
  if (!user || role !== 'admin') redirect('/admin?error=' + encodeURIComponent('Your session has no admin role. Sign out and in again.'));
  const patch = OPS[String(fd.get('op'))];
  if (!patch) redirect('/admin?error=' + encodeURIComponent('The button did not send an action. Hard refresh and try again.'));
  const sb = await createClient();
  const { data, error } = await sb.from('properties').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', String(fd.get('id'))).select('id');
  if (error || !data?.length) {
    const msg = error?.message ?? 'No rows were updated. Run supabase/phase2.sql in the Supabase SQL Editor.';
    redirect(`/admin?error=${encodeURIComponent(msg)}`);
  }
  revalidatePath('/admin');
  revalidatePath('/');
  revalidatePath('/search');
}
