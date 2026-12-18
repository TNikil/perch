import Link from 'next/link';
import { getLocale, getCurrency } from '@/lib/prefs';
import { getSession } from '@/lib/auth';
import { tr } from '@/lib/dict';
import { getUnread } from '@/lib/phase2';
import { setLocale, setCurrency, signOut } from '@/app/actions';

const LOCALES = [{ code: 'en', label: 'EN' }, { code: 'si', label: 'සිං' }, { code: 'ta', label: 'த' }];

export default async function Header() {
  const [locale, cur, { user, role }] = await Promise.all([getLocale(), getCurrency(), getSession()]);
  const unread = user ? await getUnread(user.id) : 0;
  const t = (k: Parameters<typeof tr>[1]) => tr(locale, k);
  const seg = 'px-2.5 py-1 text-sm font-semibold';
  return (
    <header className="sticky top-0 z-[1100] border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight">
          perch<span className="ml-0.5 inline-block size-2 bg-turmeric" aria-hidden />
        </Link>
        <nav className="order-3 flex w-full gap-5 text-[15px] font-medium md:order-none md:w-auto">
          <Link href="/search?type=sale" className="hover:text-sapphire">{t('nav_buy')}</Link>
          <Link href="/search?type=rent" className="hover:text-sapphire">{t('nav_rent')}</Link>
          <Link href="/search?type=sale&category=land" className="hover:text-sapphire">{t('nav_land')}</Link>
          <Link href="/post" className="hover:text-sapphire">{t('post')}</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex border border-line" role="group" aria-label="Language">
            {LOCALES.map((l) => (
              <form key={l.code} action={setLocale}><input type="hidden" name="locale" value={l.code} />
                <button aria-pressed={locale === l.code} className={`${seg} ${locale === l.code ? 'bg-ink text-white' : 'hover:bg-mist'}`}>{l.label}</button></form>
            ))}
          </div>
          <div className="hidden border border-line sm:flex" role="group" aria-label="Currency">
            {(['LKR', 'USD'] as const).map((c) => (
              <form key={c} action={setCurrency}><input type="hidden" name="currency" value={c} />
                <button aria-pressed={cur === c} className={`${seg} ${cur === c ? 'bg-ink text-white' : 'hover:bg-mist'}`}>{c}</button></form>
            ))}
          </div>
          {user ? (
            <div className="flex items-center gap-4 text-sm font-medium">
              <Link href="/messages" className="hover:text-sapphire">Messages{unread > 0 && <span className="ml-1 bg-turmeric px-1.5 text-xs font-bold text-ink">{unread}</span>}</Link>
              <Link href="/saved" className="hover:text-sapphire">{t('saved')}</Link>
              <Link href="/listings" className="hidden hover:text-sapphire sm:inline">{t('my_listings')}</Link>
              {role === 'admin' && <Link href="/admin" className="hover:text-sapphire">Admin</Link>}
              <form action={signOut}><button className="hover:text-sapphire">{t('sign_out')}</button></form>
            </div>
          ) : (
            <Link href="/login" className="btn-ghost">{t('sign_in')}</Link>
          )}
        </div>
      </div>
    </header>
  );
}
