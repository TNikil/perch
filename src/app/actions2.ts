'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/auth';
import { colomboTime } from '@/lib/phase2';

export type SimpleState = { ok: boolean; code: 'sent' | 'invalid' | 'login' | 'error' } | null;
type SB = Awaited<ReturnType<typeof createClient>>;

async function ensureConversation(sb: SB, propertyId: string, buyerId: string, ownerId: string): Promise<string | null> {
  const { data: existing } = await sb.from('conversations').select('id').eq('property_id', propertyId).eq('buyer_id', buyerId).maybeSingle();
  if (existing) return existing.id;
  const { data: created } = await sb.from('conversations').insert({ property_id: propertyId, buyer_id: buyerId, owner_id: ownerId }).select('id').single();
  return created?.id ?? null;
}

export async function startConversation(fd: FormData) {
  const pid = String(fd.get('property_id') ?? '');
  const { user } = await getSession();
  if (!user) redirect(`/login?next=/property/${pid}`);
  const sb = await createClient();
  const { data: prop } = await sb.from('properties').select('owner_id').eq('id', pid).maybeSingle();
  if (!prop || prop.owner_id === user.id) redirect(`/property/${pid}`);
  const id = await ensureConversation(sb, pid, user.id, prop.owner_id);
  redirect(id ? `/messages/${id}` : `/property/${pid}`);
}

export async function requestViewing(_p: SimpleState, fd: FormData): Promise<SimpleState> {
  const pid = String(fd.get('property_id') ?? '');
  const when = String(fd.get('preferred_at') ?? '');
  const note = String(fd.get('note') ?? '').trim().slice(0, 500);
  const { user } = await getSession();
  if (!user) return { ok: false, code: 'login' };
  // The form uses Sri Lanka time (UTC+05:30)
  const t = new Date(`${when.length === 16 ? `${when}:00` : when}+05:30`).getTime();
  if (!Number.isFinite(t) || t < Date.now() || t > Date.now() + 60 * 864e5) return { ok: false, code: 'invalid' };
  const sb = await createClient();
  const { error } = await sb.from('viewings').insert({ property_id: pid, requester_id: user.id, preferred_at: new Date(t).toISOString(), note: note || null });
  if (error) return { ok: false, code: 'error' };
  // Tell the owner through chat so it shows up as an unread message
  const { data: prop } = await sb.from('properties').select('owner_id').eq('id', pid).maybeSingle();
  if (prop) {
    const cid = await ensureConversation(sb, pid, user.id, prop.owner_id);
    if (cid) await sb.from('messages').insert({ conversation_id: cid, sender_id: user.id, body: `Viewing request for ${colomboTime(new Date(t).toISOString())} (Sri Lanka time).${note ? ` ${note}` : ''}` });
  }
  revalidatePath('/viewings');
  return { ok: true, code: 'sent' };
}

export async function updateViewing(fd: FormData) {
  const id = String(fd.get('id') ?? ''), op = String(fd.get('op') ?? '');
  const { user } = await getSession();
  if (!user) return;
  const sb = await createClient();
  const { data: v } = await sb.from('viewings').select('id, property_id, requester_id, preferred_at, properties(owner_id)').eq('id', id).maybeSingle();
  if (!v) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ownerId = (v.properties as any)?.owner_id as string | undefined;
  const isOwner = ownerId === user.id, isRequester = v.requester_id === user.id;
  const status = op === 'confirm' && isOwner ? 'confirmed' : op === 'decline' && isOwner ? 'declined' : op === 'cancel' && isRequester ? 'cancelled' : null;
  if (!status) return;
  const { error } = await sb.from('viewings').update({ status }).eq('id', id);
  if (!error && ownerId) {
    const cid = await ensureConversation(sb, v.property_id, v.requester_id, ownerId);
    if (cid) await sb.from('messages').insert({ conversation_id: cid, sender_id: user.id, body: `Viewing on ${colomboTime(v.preferred_at)} was ${status}.` });
  }
  revalidatePath('/viewings');
}

export async function reportProperty(_p: SimpleState, fd: FormData): Promise<SimpleState> {
  const pid = String(fd.get('property_id') ?? '');
  const reason = String(fd.get('reason') ?? '');
  const details = String(fd.get('details') ?? '').trim().slice(0, 1000);
  if (!['scam', 'duplicate', 'wrong_info', 'already_sold', 'other'].includes(reason)) return { ok: false, code: 'invalid' };
  const { user } = await getSession();
  if (!user) return { ok: false, code: 'login' };
  const sb = await createClient();
  const { error } = await sb.from('reports').insert({ property_id: pid, reporter_id: user.id, reason, details: details || null });
  return error ? { ok: false, code: 'error' } : { ok: true, code: 'sent' };
}

export async function submitVerification(i: { doc_type: string; doc_path: string; selfie_path: string | null }): Promise<{ ok: true } | { ok: false; error: string }> {
  const { user } = await getSession();
  if (!user) return { ok: false, error: 'Sign in first.' };
  if (!['nic', 'passport'].includes(i.doc_type)) return { ok: false, error: 'Choose a document type.' };
  if (!i.doc_path.startsWith(`${user.id}/`) || (i.selfie_path && !i.selfie_path.startsWith(`${user.id}/`))) return { ok: false, error: 'Invalid upload.' };
  const sb = await createClient();
  const { data: open } = await sb.from('verification_requests').select('id').eq('user_id', user.id).eq('status', 'pending').maybeSingle();
  if (open) return { ok: false, error: 'You already have a request waiting for review.' };
  const { error } = await sb.from('verification_requests').insert({ user_id: user.id, doc_type: i.doc_type, doc_path: i.doc_path, selfie_path: i.selfie_path });
  if (error) return { ok: false, error: 'We could not save your request. Try again.' };
  revalidatePath('/verify');
  return { ok: true };
}

export async function adminReview(fd: FormData) {
  const { user, role } = await getSession();
  if (!user || role !== 'admin') return;
  const id = String(fd.get('id') ?? ''), op = String(fd.get('op') ?? '');
  if (op !== 'approve' && op !== 'reject') return;
  const sb = await createClient();
  const { data: r } = await sb.from('verification_requests').select('user_id').eq('id', id).maybeSingle();
  if (!r) return;
  await sb.from('verification_requests').update({ status: op === 'approve' ? 'approved' : 'rejected', reviewed_at: new Date().toISOString() }).eq('id', id);
  if (op === 'approve') await sb.from('profiles').update({ verified: true }).eq('id', r.user_id);
  revalidatePath('/admin/verification');
}

export async function adminReport(fd: FormData) {
  const { user, role } = await getSession();
  if (!user || role !== 'admin') return;
  const id = String(fd.get('id') ?? ''), op = String(fd.get('op') ?? '');
  const sb = await createClient();
  const { data: r } = await sb.from('reports').select('property_id').eq('id', id).maybeSingle();
  if (!r) return;
  if (op === 'remove') await sb.from('properties').update({ status: 'rejected', updated_at: new Date().toISOString() }).eq('id', r.property_id);
  if (op === 'resolve' || op === 'remove') await sb.from('reports').update({ status: 'resolved' }).eq('id', id);
  if (op === 'dismiss') await sb.from('reports').update({ status: 'dismissed' }).eq('id', id);
  revalidatePath('/admin/reports');
  revalidatePath('/');
}
