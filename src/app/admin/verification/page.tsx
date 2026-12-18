import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import AdminNav from '@/components/AdminNav';
import { getSession } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { hasSupabase } from '@/lib/supabase/env';
import { colomboTime } from '@/lib/phase2';
import { adminReview } from '@/app/actions2';

export const metadata: Metadata = { title: 'Admin: verification' };

export default async function Verification() {
  if (!hasSupabase) redirect('/');
  const { user, role } = await getSession();
  if (!user) redirect('/login?next=/admin/verification');
  if (role !== 'admin') redirect('/admin');
  const sb = await createClient();
  const { data } = await sb.from('verification_requests').select('id, user_id, doc_type, doc_path, selfie_path, created_at').eq('status', 'pending').order('created_at').limit(50);
  const rows = await Promise.all((data ?? []).map(async (r) => ({
    ...r,
    docUrl: (await sb.storage.from('id-documents').createSignedUrl(r.doc_path, 300)).data?.signedUrl,
    selfieUrl: r.selfie_path ? (await sb.storage.from('id-documents').createSignedUrl(r.selfie_path, 300)).data?.signedUrl : undefined,
  })));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Admin</h1>
      <AdminNav active="verification" />
      <p className="mb-4 mt-6 max-w-prose text-sm text-slate">Links open the private ID photo and expire after 5 minutes. Do not download, forward or screenshot these images.</p>
      <div className="divide-y divide-line border-y border-line bg-white">
        {rows.length === 0 && <p className="p-4 text-slate">No requests waiting.</p>}
        {rows.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="font-bold">{r.doc_type === 'nic' ? 'National ID card' : 'Passport'}</p>
              <p className="text-sm text-slate">Submitted {colomboTime(r.created_at)}</p>
              <p className="mt-1 flex gap-4 text-sm font-semibold">
                {r.docUrl && <a href={r.docUrl} target="_blank" rel="noreferrer" className="text-sapphire underline">Open document</a>}
                {r.selfieUrl && <a href={r.selfieUrl} target="_blank" rel="noreferrer" className="text-sapphire underline">Open selfie</a>}
              </p>
            </div>
            <div className="flex gap-2">
              <form action={adminReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="approve" />
                <button className="border border-ink px-3 py-1.5 text-sm font-semibold hover:bg-ink hover:text-white">Approve</button></form>
              <form action={adminReview}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="op" value="reject" />
                <button className="border border-red-700 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-700 hover:text-white">Reject</button></form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
