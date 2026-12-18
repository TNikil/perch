import { createClient } from './supabase/server';
import { hasSupabase } from './supabase/env';

export interface Conversation {
  id: string; property_id: string; buyer_id: string; owner_id: string;
  last_message_at: string; buyer_read_at: string; owner_read_at: string; title: string; district: string;
}
const later = (a: string, b: string) => new Date(a).getTime() > new Date(b).getTime();
export const isUnread = (c: Conversation, uid: string) =>
  c.buyer_id === uid ? later(c.last_message_at, c.buyer_read_at) : later(c.last_message_at, c.owner_read_at);

export async function getConversations(uid: string): Promise<Conversation[]> {
  const sb = await createClient();
  const { data } = await sb.from('conversations').select('*, properties(title, district)')
    .or(`buyer_id.eq.${uid},owner_id.eq.${uid}`).order('last_message_at', { ascending: false });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => ({ ...r, title: r.properties?.title ?? 'Property', district: r.properties?.district ?? '' }));
}

export async function getUnread(uid: string): Promise<number> {
  if (!hasSupabase) return 0;
  return (await getConversations(uid)).filter((c) => isUnread(c, uid)).length;
}

export async function isOwnerVerified(ownerId: string | null): Promise<boolean> {
  if (!hasSupabase || !ownerId) return false;
  const sb = await createClient();
  const { data } = await sb.from('public_profiles').select('verified').eq('id', ownerId).maybeSingle();
  return Boolean(data?.verified);
}

export const colomboTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Colombo' });
