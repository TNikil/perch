import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/noto-sans-sinhala';
import '@fontsource-variable/noto-sans-tamil';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getLocale } from '@/lib/prefs';
import { hasSupabase } from '@/lib/supabase/env';

export const metadata: Metadata = {
  title: { default: 'Perch: property in Sri Lanka', template: '%s | Perch' },
  description: 'Buy, rent and sell homes, land and commercial property across all 25 districts of Sri Lanka.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1D3FA6' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col">
        {!hasSupabase && (
          <div className="bg-turmeric px-4 py-1.5 text-center text-sm font-medium text-ink">
            Showing sample listings. Add your Supabase keys to go live.
          </div>
        )}
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
