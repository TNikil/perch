import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import ChatThread from '@/components/ChatThread';
import { getSession } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { hasSupabase } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'Conversation' };

export default async function Thread({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasSupabase) redirect('/login');
  const { user } = await getSession();
  if (!user) redirect(`/login?next=/messages/${id}`);
  const sb = await createClient();
  const { data: c } = await sb.from('conversations').select('id, buyer_id, owner_id, property_id, properties(title)').eq('id', id).maybeSingle();
  if (!c) notFound();
  const { data: msgs } = await sb.from('messages').select('id, sender_id, body, created_at').eq('conversation_id', id).order('created_at', { ascending: true }).limit(500);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const title = (c.properties as any)?.title ?? 'Property';
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/messages" className="text-sm font-semibold text-sapphire underline underline-offset-2">All messages</Link>
      <h1 className="mb-1 mt-2 text-2xl font-extrabold">{title}</h1>
      <p className="mb-4 text-sm"><Link href={`/property/${c.property_id}`} className="text-slate underline">View listing</Link></p>
      <ChatThread conversationId={c.id} userId={user.id} role={c.buyer_id === user.id ? 'buyer' : 'owner'} initial={msgs ?? []} />
    </div>
  );
}
