import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import LoginForm from '@/components/LoginForm';
import { getSession } from '@/lib/auth';
import { hasSupabase } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'Sign in' };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const raw = (await searchParams).next ?? '/';
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
  const { user } = await getSession();
  if (user) redirect(next);
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-3xl font-extrabold">Sign in to Perch</h1>
      {hasSupabase ? <LoginForm next={next} /> : <p className="border-l-4 border-turmeric bg-white p-4">Sign-in turns on once Supabase is connected. See the README.</p>}
    </div>
  );
}
