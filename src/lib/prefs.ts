import { cookies } from 'next/headers';
import type { Currency, Locale } from './constants';

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get('locale')?.value;
  return v === 'si' || v === 'ta' ? v : 'en';
}
export async function getCurrency(): Promise<Currency> {
  return (await cookies()).get('currency')?.value === 'USD' ? 'USD' : 'LKR';
}
