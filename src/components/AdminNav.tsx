import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function AdminNav({ active }: { active: 'listings' | 'reports' | 'verification' }) {
  const sb = await createClient();
  const [rep, ver] = await Promise.all([
    sb.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'open'),
    sb.from('verification_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);
  const tabs = [
    { id: 'listings', href: '/admin', label: 'Listings', n: 0 },
    { id: 'reports', href: '/admin/reports', label: 'Reports', n: rep.count ?? 0 },
    { id: 'verification', href: '/admin/verification', label: 'Verification', n: ver.count ?? 0 },
  ];
  return (
    <nav className="mt-4 flex gap-2" aria-label="Admin sections">
      {tabs.map((t) => (
        <Link key={t.id} href={t.href} className={`px-4 py-2 text-sm font-semibold ${active === t.id ? 'bg-ink text-white' : 'border border-line bg-white hover:bg-mist'}`}>
          {t.label}{t.n > 0 && <span className="ml-2 bg-turmeric px-1.5 text-xs font-bold text-ink">{t.n}</span>}
        </Link>
      ))}
    </nav>
  );
}
