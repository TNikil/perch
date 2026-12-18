'use client';
import { useActionState } from 'react';
import { requestViewing, type SimpleState } from '@/app/actions2';

const MSG: Record<string, string> = {
  sent: 'Request sent. The owner will confirm in Messages.',
  invalid: 'Pick a date and time in the next 60 days.',
  login: 'Sign in to request a viewing.',
  error: 'We could not send your request. Try again.',
};

export default function ViewingForm({ propertyId }: { propertyId: string }) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(requestViewing, null);
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="property_id" value={propertyId} />
      <div><label className="label" htmlFor="v-when">Preferred date and time (Sri Lanka time)</label>
        <input id="v-when" name="preferred_at" type="datetime-local" required className="field" /></div>
      <div><label className="label" htmlFor="v-note">Note (optional)</label>
        <textarea id="v-note" name="note" rows={2} maxLength={500} className="field" /></div>
      <button className="btn" disabled={pending}>Request a viewing</button>
      {state && <p role="status" className={`text-sm font-medium ${state.ok ? 'text-palm' : 'text-red-700'}`}>{MSG[state.code]}</p>}
    </form>
  );
}
