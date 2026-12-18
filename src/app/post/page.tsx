import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import PostForm from '@/components/PostForm';
import { getSession } from '@/lib/auth';
import { hasSupabase } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'Post a property' };

export default async function Post() {
  if (!hasSupabase) return (
    <div className="mx-auto max-w-2xl px-4 py-16"><h1 className="mb-4 text-3xl font-extrabold">Post a property</h1>
      <p className="border-l-4 border-turmeric bg-white p-4">Posting turns on once Supabase is connected. See the README.</p></div>
  );
  const { user } = await getSession();
  if (!user) redirect('/login?next=/post');
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">Post a property</h1>
      <p className="mb-8 mt-2 text-slate">Free to list. We review every listing before it goes live.</p>
      <PostForm userId={user.id} />
    </div>
  );
}
