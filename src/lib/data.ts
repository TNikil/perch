import { createClient } from './supabase/server';
import { hasSupabase } from './supabase/env';
import { DEMO } from './demo';
import { DISTRICTS } from './constants';
import { haversineKm } from './format';
import type { Filters, Property } from './types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SELECT = '*, property_images(url, position)';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalize(row: any): Property {
  const imgs = ((row.property_images ?? []) as { url: string; position: number }[])
    .slice().sort((a, b) => a.position - b.position).map((i) => i.url);
  const { property_images: _drop, ...rest } = row;
  void _drop;
  const n = (v: unknown) => (v == null ? null : Number(v));
  return { ...rest, price: Number(rest.price), land_perches: n(rest.land_perches), floor_sqft: n(rest.floor_sqft), images: imgs } as Property;
}

function sortList(list: Property[], sort: Filters['sort']) {
  const by = sort === 'price_asc' ? (a: Property, b: Property) => a.price - b.price
    : sort === 'price_desc' ? (a: Property, b: Property) => b.price - a.price
    : (a: Property, b: Property) => Number(b.featured) - Number(a.featured) || b.created_at.localeCompare(a.created_at);
  return list.sort(by);
}

function matchDemo(p: Property, f: Filters) {
  if (f.type && p.listing_type !== f.type) return false;
  if (f.category && p.category !== f.category) return false;
  if (f.district && p.district !== f.district) return false;
  if (f.min != null && p.price < f.min) return false;
  if (f.max != null && p.price > f.max) return false;
  if (f.beds != null && (p.bedrooms ?? 0) < f.beds) return false;
  if (f.q) {
    const q = f.q.toLowerCase();
    if (!`${p.title} ${p.city ?? ''} ${p.district}`.toLowerCase().includes(q)) return false;
  }
  return true;
}

export async function getProperties(f: Filters): Promise<Property[]> {
  let list: Property[];
  if (!hasSupabase) {
    list = DEMO.filter((p) => matchDemo(p, f));
  } else {
    const sb = await createClient();
    let q = sb.from('properties').select(SELECT).eq('status', 'approved');
    if (f.type) q = q.eq('listing_type', f.type);
    if (f.category) q = q.eq('category', f.category);
    if (f.district) q = q.eq('district', f.district);
    if (f.min != null) q = q.gte('price', f.min);
    if (f.max != null) q = q.lte('price', f.max);
    if (f.beds != null) q = q.gte('bedrooms', f.beds);
    if (f.q) {
      const s = f.q.replace(/[%,()]/g, ' ').trim();
      if (s) q = q.or(`title.ilike.%${s}%,city.ilike.%${s}%`);
    }
    if (f.lat != null && f.lng != null && f.radius) {
      const dLat = f.radius / 111, dLng = f.radius / (111 * Math.cos((f.lat * Math.PI) / 180));
      q = q.gte('lat', f.lat - dLat).lte('lat', f.lat + dLat).gte('lng', f.lng - dLng).lte('lng', f.lng + dLng);
    }
    if (f.sort === 'price_asc') q = q.order('price', { ascending: true });
    else if (f.sort === 'price_desc') q = q.order('price', { ascending: false });
    else q = q.order('featured', { ascending: false }).order('created_at', { ascending: false });
    const { data } = await q.limit(60);
    list = (data ?? []).map(normalize);
  }
  if (f.lat != null && f.lng != null && f.radius) {
    const c = { lat: f.lat, lng: f.lng };
    list = list.filter((p) => p.lat != null && p.lng != null && haversineKm(c, { lat: p.lat, lng: p.lng }) <= f.radius!);
  }
  return hasSupabase ? list : sortList(list, f.sort);
}

export async function getFeatured(): Promise<Property[]> {
  const all = await getProperties({});
  const feat = all.filter((p) => p.featured);
  return (feat.length ? feat : all).slice(0, 6);
}

export async function getProperty(id: string): Promise<Property | null> {
  if (!hasSupabase) return DEMO.find((p) => p.id === id) ?? null;
  if (!UUID.test(id)) return null;
  const sb = await createClient();
  const { data } = await sb.from('properties').select(SELECT).eq('id', id).maybeSingle();
  return data ? normalize(data) : null;
}

export async function getDistrictCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = Object.fromEntries(DISTRICTS.map((d) => [d.id, 0]));
  if (!hasSupabase) { DEMO.forEach((p) => (counts[p.district] = (counts[p.district] ?? 0) + 1)); return counts; }
  const sb = await createClient();
  const { data } = await sb.from('properties').select('district').eq('status', 'approved');
  (data ?? []).forEach((r: { district: string }) => (counts[r.district] = (counts[r.district] ?? 0) + 1));
  return counts;
}

export async function getSavedIds(userId: string | undefined): Promise<Set<string>> {
  if (!hasSupabase || !userId) return new Set();
  const sb = await createClient();
  const { data } = await sb.from('saved_properties').select('property_id').eq('user_id', userId);
  return new Set((data ?? []).map((r: { property_id: string }) => r.property_id));
}

export async function getSaved(userId: string): Promise<Property[]> {
  const sb = await createClient();
  const { data } = await sb.from('saved_properties').select(`created_at, properties(${SELECT})`)
    .eq('user_id', userId).order('created_at', { ascending: false });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => r.properties).filter(Boolean).map(normalize);
}

export async function getMine(userId: string): Promise<Property[]> {
  const sb = await createClient();
  const { data } = await sb.from('properties').select(SELECT).eq('owner_id', userId).order('created_at', { ascending: false });
  return (data ?? []).map(normalize);
}
