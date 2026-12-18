import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import AdminNav from '@/components/AdminNav';
import { getSession } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { hasSupabase } from '@/lib/supabase/env';
import { colomboTime } from '@/lib/phase2';
import { adminReport } from '@/app/actions2';

export const metadata: Metadata = { title: 'Admin: reports' };
const REASON: Record<string, string> = { scam: 'Looks like a scam', duplicate: 'Duplicate', wrong_info: 'Wrong details', already_sold: 'Already sold or rented', other: 'Other' };

function Op({ id, op, children, danger }: { id: string; op: string; children: React.ReactNode; danger?: boolean }) {
  return <form action={adminReport}><input type="hidden" name="id" value={id} /><input type="hidden" name="op" value={op} /><button className={`border px-3 py-1.5 text-sm font-semibold ${danger ? 'border-red-700 text-red-700 hover:bg-red-700 hover:text-white' : 'border-ink hover:bg-ink hover:text-white'}`}>{children}</button></form>;
}

export default async function Reports() {
  if (!hasSupabase) redirect('/');
  const { user, role } = await getSession();
  if (!user) redirect('/login?next=/admin/reports');
  if (role !== 'admin') redirect('/admin');
  const sb = await createClient();
  const { data } = await sb.from('reports').select('id, reason, details, status, created_at, property_id, properties(title)').order('created_at', { ascending: false }).limit(100);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows = (data ?? []) as any[];
  const open = rows.filter((r) => r.status === 'open'), closed = rows.filter((r) => r.status !== 'open').slice(0, 20);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Admin</h1>
      <AdminNav active="reports" />
      <h2 className="mb-3 mt-8 text-xl font-bold">Open ({open.length})</h2>
      <div className="divide-y divide-line border-y border-line bg-white">
        {open.length === 0 && <p className="p-4 text-slate">No open reports.</p>}
        {open.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="min-w-0 flex-1">
              <Link href={`/property/${r.property_id}`} className="font-bold hover:text-sapphire">{r.properties?.title ?? 'Listing'}</Link>
              <p className="text-sm text-slate">{REASON[r.reason] ?? r.reason}, {colomboTime(r.created_at)}</p>
              {r.details && <p className="mt-1 max-w-prose">{r.details}</p>}
            </div>
            <div className="flex flex-wrap gap-2"><Op id={r.id} op="remove" danger>Remove listing</Op><Op id={r.id} op="resolve">Resolve</Op><Op id={r.id} op="dismiss">Dismiss</Op></div>
          </div>
        ))}
      </div>
      {closed.length > 0 && (<>
        <h2 className="mb-3 mt-10 text-xl font-bold">Recently closed</h2>
        <ul className="divide-y divide-line border-y border-line bg-white">{closed.map((r) => <li key={r.id} className="p-3 text-sm text-slate">{r.properties?.title ?? 'Listing'}, {REASON[r.reason]}, <span className="capitalize">{r.status}</span></li>)}</ul>
      </>)}
    </div>
  );
}
