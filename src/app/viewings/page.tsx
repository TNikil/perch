import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getSession } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { hasSupabase } from '@/lib/supabase/env';
import { colomboTime } from '@/lib/phase2';
import { updateViewing } from '@/app/actions2';

export const metadata: Metadata = { title: 'Viewings' };

function Op({ id, op, children }: { id: string; op: string; children: React.ReactNode }) {
  return <form action={updateViewing}><input type="hidden" name="id" value={id} /><input type="hidden" name="op" value={op} /><button className="border border-ink px-3 py-1.5 text-sm font-semibold hover:bg-ink hover:text-white">{children}</button></form>;
}
const chip = (s: string) => `inline-block border px-2 py-0.5 text-xs font-semibold capitalize ${s === 'confirmed' ? 'border-palm text-palm' : s === 'requested' ? 'border-turmeric' : 'border-line text-slate'}`;

export default async function Viewings() {
  if (!hasSupabase) redirect('/login');
  const { user } = await getSession();
  if (!user) redirect('/login?next=/viewings');
  const sb = await createClient();
  const { data } = await sb.from('viewings').select('id, property_id, requester_id, preferred_at, note, status, properties(title, owner_id)').order('preferred_at', { ascending: true }).limit(200);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const all = (data ?? []) as any[];
  const incoming = all.filter((v) => v.properties?.owner_id === user.id);
  const mine = all.filter((v) => v.requester_id === user.id);

  const Row = ({ v, owner }: { v: (typeof all)[number]; owner: boolean }) => (
    <li className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <Link href={`/property/${v.property_id}`} className="font-bold hover:text-sapphire">{v.properties?.title ?? 'Property'}</Link>
        <p className="text-sm text-slate">{colomboTime(v.preferred_at)}{v.note ? `, "${v.note}"` : ''}</p>
        <p className="mt-1"><span className={chip(v.status)}>{v.status}</span></p>
      </div>
      <div className="flex gap-2">
        {owner && v.status === 'requested' && <><Op id={v.id} op="confirm">Confirm</Op><Op id={v.id} op="decline">Decline</Op></>}
        {owner && v.status === 'confirmed' && <Op id={v.id} op="decline">Cancel</Op>}
        {!owner && (v.status === 'requested' || v.status === 'confirmed') && <Op id={v.id} op="cancel">Cancel request</Op>}
      </div>
    </li>
  );
  const box = 'divide-y divide-line border-y border-line bg-white';
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-extrabold">Viewings</h1>
      <h2 className="mb-3 text-xl font-bold">Requests for my listings</h2>
      {incoming.length === 0 ? <p className="mb-10 text-slate">None yet.</p> : <ul className={`mb-10 ${box}`}>{incoming.map((v) => <Row key={v.id} v={v} owner />)}</ul>}
      <h2 className="mb-3 text-xl font-bold">My requests</h2>
      {mine.length === 0 ? <p className="text-slate">You have not requested a viewing. Open a property to book one.</p> : <ul className={box}>{mine.map((v) => <Row key={v.id} v={v} owner={false} />)}</ul>}
    </div>
  );
}
