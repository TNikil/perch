import { getLocale } from '@/lib/prefs';
import { tr } from '@/lib/dict';

export default async function Footer() {
  const locale = await getLocale();
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-3 px-4 py-8 text-sm text-slate">
        <span className="font-display text-lg font-extrabold text-ink">perch</span>
        <span>{tr(locale, 'footer_note')}</span>
      </div>
    </footer>
  );
}
