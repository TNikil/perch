import { LKR_PER_USD, PERCHES_PER_ACRE, type Currency } from './constants';

const trim = (x: number) => String(Math.round(x * 100) / 100);

export function money(n: number, cur: Currency = 'LKR', full = false): string {
  if (cur === 'USD') {
    const u = n / LKR_PER_USD;
    if (full || u < 1000) return '$' + Math.round(u).toLocaleString('en-US');
    return '$' + (u >= 1e6 ? trim(u / 1e6) + 'M' : trim(u / 1e3) + 'K');
  }
  if (full) return 'Rs ' + Math.round(n).toLocaleString('en-US');
  if (n >= 1e9) return 'Rs ' + trim(n / 1e9) + ' Bn';
  if (n >= 1e6) return 'Rs ' + trim(n / 1e6) + ' Mn';
  return 'Rs ' + Math.round(n).toLocaleString('en-US');
}

export const perchesToAcres = (p: number) => p / PERCHES_PER_ACRE;
export const trimNum = trim;

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
