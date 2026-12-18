import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getSession } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { hasSupabase } from '@/lib/supabase/env';
import { normalize } from '@/lib/data';
import { money, dateLabel } from '@/lib/format';
import { adminAction } from '@/app/actions';
import AdminNav from '@/components/AdminNav';

export const metadata: Metadata = { title: 'Admin' };
const STATUSES = ['pending', 'approved', 'rejected'] as const;

function Op({ id, op, children, danger }: { id: string; op: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <form action={adminAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={op} />
      <button className={`border px-3 py-1.5 text-sm font-semibold ${danger ? 'border-red-700 text-red-700 hover:bg-red-700 hover:text-white' : 'border-ink hover:bg-ink hover:text-white'}`}>{children}</button>
    </form>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string; error?: string }> }) {
  if (!hasSupabase) redirect('/');
  const { user, role } = await getSession();
  if (!user) redirect('/login?next=/admin');
  if (role !== 'admin') return <div className="mx-auto max-w-xl px-4 py-16"><h1 className="mb-3 text-3xl font-extrabold">Admin only</h1><p>This account does not have admin access. Ask the site owner to grant it.</p></div>;

  const sp = await searchParams;
  const wanted = sp.status ?? '';
  const status = (STATUSES as readonly string[]).includes(wanted) ? wanted : 'pending';
  const sb = await createClient();
  const counts = await Promise.all(STATUSES.map(async (s) => (await sb.from('properties').select('*', { count: 'exact', head: true }).eq('status', s)).count ?? 0));
  const { data } = await sb.from('properties').select('*, property_images(url, position)').eq('status', status).order('created_at', { ascending: false }).limit(100);
  const list = (data ?? []).map(normalize);
  const { data: inq } = await sb.from('inquiries').select('id, name, email, phone, message, created_at, properties(title)').order('created_at', { ascending: false }).limit(25);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Admin</h1>
      <AdminNav active="listings" />
      {sp.error && <p role="alert" className="mt-4 border-l-4 border-red-700 bg-white p-3 text-sm font-medium text-red-700">Could not update: {sp.error}</p>}
      <nav className="mt-6 flex gap-6 border-b border-line" aria-label="Listing status">
        {STATUSES.map((s, i) => (
          <Link key={s} href={`/admin?status=${s}`} className={`-mb-px border-b-4 pb-2 font-display text-lg font-bold capitalize ${status === s ? 'border-turmeric' : 'border-transparent text-slate hover:text-ink'}`}>{s} ({counts[i]})</Link>
        ))}
      </nav>

      <div className="mt-4 divide-y divide-line border-y border-line bg-white">
        {list.length === 0 && <p className="p-4 text-slate">Nothing here.</p>}
        {list.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="min-w-0 flex-1">
              <Link href={`/property/${p.id}`} className="font-bold hover:text-sapphire">{p.title}</Link>
              <p className="text-sm text-slate">{[p.city, p.district].filter(Boolean).join(', ')}, {p.listing_type === 'rent' ? 'rent' : 'sale'}, {money(p.price, 'LKR', true)}, {p.images.length} photos, {dateLabel(p.created_at)}</p>
              <p className="mt-1 text-xs font-semibold">{p.featured && 'Featured '}{p.verified && 'Verified'}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {status !== 'approved' && <Op id={p.id} op="approve">Approve</Op>}
              {status !== 'rejected' && <Op id={p.id} op="reject" danger>Reject</Op>}
              {status !== 'pending' && <Op id={p.id} op="reopen">Move to pending</Op>}
              {p.featured ? <Op id={p.id} op="unfeature">Unfeature</Op> : <Op id={p.id} op="feature">Feature</Op>}
              {p.verified ? <Op id={p.id} op="unverify">Remove verified</Op> : <Op id={p.id} op="verify">Mark verified</Op>}
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-3 mt-12 text-2xl font-bold">Latest inquiries</h2>
      <div className="divide-y divide-line border-y border-line bg-white">
        {(inq ?? []).length === 0 && <p className="p-4 text-slate">No inquiries yet.</p>}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {(inq ?? []).map((q: any) => (
          <div key={q.id} className="p-4">
            <p className="font-semibold">{q.name} <span className="font-normal text-slate">{q.email}{q.phone ? `, ${q.phone}` : ''}</span></p>
            <p className="text-sm text-slate">About {q.properties?.title ?? 'a property'}, {dateLabel(q.created_at)}</p>
            <p className="mt-1 max-w-prose">{q.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
