import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import PropertyCard from '@/components/PropertyCard';
import { getMine } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { getLocale, getCurrency } from '@/lib/prefs';
import { tr } from '@/lib/dict';
import { hasSupabase } from '@/lib/supabase/env';

export const metadata: Metadata = { title: 'My listings' };

export default async function MyListings() {
  const [locale, cur] = await Promise.all([getLocale(), getCurrency()]);
  if (!hasSupabase) redirect('/login');
  const { user } = await getSession();
  if (!user) redirect('/login?next=/listings');
  const list = await getMine(user.id);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-baseline justify-between"><h1 className="text-3xl font-extrabold">{tr(locale, 'my_listings')}</h1>
        <Link href="/post" className="btn">{tr(locale, 'post')}</Link></div>
      <div className="mb-6 flex gap-5 text-sm font-semibold"><Link href="/viewings" className="text-sapphire underline underline-offset-2">Viewings</Link><Link href="/verify" className="text-sapphire underline underline-offset-2">Get verified</Link></div>
      {list.length === 0 ? <p className="max-w-prose border-l-4 border-turmeric bg-white p-4">You have not posted anything yet.</p> : (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} locale={locale} cur={cur} status />)}</div>
      )}
    </div>
  );
}
