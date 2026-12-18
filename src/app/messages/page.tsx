import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getSession } from '@/lib/auth';
import { hasSupabase } from '@/lib/supabase/env';
import { getConversations, isUnread, colomboTime } from '@/lib/phase2';

export const metadata: Metadata = { title: 'Messages' };

export default async function Messages() {
  if (!hasSupabase) redirect('/login');
  const { user } = await getSession();
  if (!user) redirect('/login?next=/messages');
  const list = await getConversations(user.id);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold">Messages</h1>
      {list.length === 0 ? (
        <p className="border-l-4 border-turmeric bg-white p-4">No conversations yet. Open a property and choose Message owner to start one.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line bg-white">
          {list.map((c) => {
            const unread = isUnread(c, user.id);
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-mist">
                  <div className="min-w-0">
                    <p className={`truncate ${unread ? 'font-extrabold' : 'font-semibold'}`}>{c.title}</p>
                    <p className="text-sm text-slate">{c.district}, you are the {c.buyer_id === user.id ? 'enquirer' : 'owner'}, {colomboTime(c.last_message_at)}</p>
                  </div>
                  {unread && <span className="bg-turmeric px-2 py-0.5 text-xs font-bold">New</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
