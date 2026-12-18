'use client';
import { useActionState } from 'react';
import { reportProperty, type SimpleState } from '@/app/actions2';

const MSG: Record<string, string> = {
  sent: 'Thanks. Our team will review this listing.',
  invalid: 'Choose a reason.',
  login: 'Sign in to report a listing.',
  error: 'We could not send your report. Try again.',
};

export default function ReportForm({ propertyId }: { propertyId: string }) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(reportProperty, null);
  return (
    <form action={action} className="mt-3 grid gap-3">
      <input type="hidden" name="property_id" value={propertyId} />
      <div><label className="label" htmlFor="r-reason">Reason</label>
        <select id="r-reason" name="reason" required defaultValue="" className="field">
          <option value="" disabled>Choose one</option>
          <option value="scam">Looks like a scam</option><option value="duplicate">Duplicate listing</option>
          <option value="wrong_info">Wrong price or details</option><option value="already_sold">Already sold or rented</option><option value="other">Something else</option>
        </select></div>
      <div><label className="label" htmlFor="r-details">Details (optional)</label>
        <textarea id="r-details" name="details" rows={3} maxLength={1000} className="field" /></div>
      <button className="btn-ghost !justify-center" disabled={pending}>Send report</button>
      {state && <p role="status" className={`text-sm font-medium ${state.ok ? 'text-palm' : 'text-red-700'}`}>{MSG[state.code]}</p>}
    </form>
  );
}
