import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import PropertyCard from '@/components/PropertyCard';
import { getSaved } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { getLocale, getCurrency } from '@/lib/prefs';
import { tr } from '@/lib/dict';
import { hasSupabase } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'Saved properties' };

export default async function Saved() {
  const [locale, cur] = await Promise.all([getLocale(), getCurrency()]);
  if (!hasSupabase) redirect('/login');
  const { user } = await getSession();
  if (!user) redirect('/login?next=/saved');
  const list = await getSaved(user.id);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold">{tr(locale, 'saved')}</h1>
      {list.length === 0 ? (
        <p className="max-w-prose border-l-4 border-turmeric bg-white p-4">Nothing saved yet. Open a property and choose Save to keep it here. <Link href="/search" className="font-semibold underline">Start searching</Link></p>
      ) : (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} locale={locale} cur={cur} />)}</div>
      )}
    </div>
  );
}
