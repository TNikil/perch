'use client';
import { useActionState } from 'react';
import { sendInquiry, type InquiryState } from '@/app/actions';
import { tr, type Key } from '@/lib/dict';
import type { Locale } from '@/lib/constants';

export default function InquiryForm({ propertyId, locale }: { propertyId: string; locale: Locale }) {
  const t = (k: Key) => tr(locale, k);
  const [state, action, pending] = useActionState<InquiryState, FormData>(sendInquiry, null);
  const msg: Record<string, Key> = { sent: 'inq_sent', invalid: 'inq_invalid', error: 'inq_error', demo: 'inq_demo' };
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="property_id" value={propertyId} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div><label className="label" htmlFor="inq-name">{t('name')}</label><input id="inq-name" name="name" required className="field" autoComplete="name" /></div>
      <div><label className="label" htmlFor="inq-email">{t('email')}</label><input id="inq-email" name="email" type="email" required className="field" autoComplete="email" /></div>
      <div><label className="label" htmlFor="inq-phone">{t('phone')}</label><input id="inq-phone" name="phone" type="tel" className="field" autoComplete="tel" /></div>
      <div><label className="label" htmlFor="inq-msg">{t('message')}</label><textarea id="inq-msg" name="message" required rows={4} className="field" /></div>
      <button className="btn" disabled={pending}>{t('send_inquiry')}</button>
      {state && <p role="status" className={`text-sm font-medium ${state.ok ? 'text-palm' : 'text-red-700'}`}>{t(msg[state.code])}</p>}
    </form>
  );
}
