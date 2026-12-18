import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import VerifyForm from '@/components/VerifyForm';
import { getSession } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { hasSupabase } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'Get verified' };

export default async function Verify() {
  if (!hasSupabase) redirect('/login');
  const { user } = await getSession();
  if (!user) redirect('/login?next=/verify');
  const sb = await createClient();
  const [{ data: prof }, { data: reqs }] = await Promise.all([
    sb.from('profiles').select('verified').eq('id', user.id).maybeSingle(),
    sb.from('verification_requests').select('status, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1),
  ]);
  const last = reqs?.[0]?.status as string | undefined;
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Get verified</h1>
      <p className="mb-6 mt-2 text-slate">Verified owners get an ID-verified badge on every listing, which makes buyers more willing to reply.</p>
      {prof?.verified ? <p className="border-l-4 border-palm bg-white p-4 font-medium">You are verified. The badge shows on your listings.</p>
        : last === 'pending' ? <p className="border-l-4 border-turmeric bg-white p-4 font-medium">Your request is waiting for review.</p>
        : <>
            {last === 'rejected' && <p className="mb-4 border-l-4 border-red-700 bg-white p-4 text-sm font-medium text-red-700">Your last request was not approved. Check the photo is sharp and complete, then try again.</p>}
            <VerifyForm userId={user.id} />
          </>}
    </div>
  );
}
