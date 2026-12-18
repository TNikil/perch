'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { submitVerification } from '@/app/actions2';
import { compress } from '@/lib/image';

export default function VerifyForm({ userId }: { userId: string }) {
  const [docType, setDocType] = useState<'nic' | 'passport'>('nic');
  const [doc, setDoc] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (!doc) return setError('Add a photo of your document.');
    setBusy(true);
    try {
      const sb = createClient(), base = `${userId}/${crypto.randomUUID()}`;
      const up = async (f: File, name: string) => {
        const path = `${base}-${name}.jpg`;
        const { error } = await sb.storage.from('id-documents').upload(path, await compress(f, 2000), { contentType: 'image/jpeg' });
        if (error) throw new Error('Upload failed. Check your connection and try again.');
        return path;
      };
      const doc_path = await up(doc, 'doc');
      const selfie_path = selfie ? await up(selfie, 'selfie') : null;
      const res = await submitVerification({ doc_type: docType, doc_path, selfie_path });
      if (!res.ok) throw new Error(res.error);
      setDone(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong.'); } finally { setBusy(false); }
  }

  if (done) return <p role="status" className="border-l-4 border-palm bg-white p-4 font-medium">Submitted. We will review it and your badge will appear once approved.</p>;
  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div><label className="label" htmlFor="doc-type">Document</label>
        <select id="doc-type" value={docType} onChange={(e) => setDocType(e.target.value as 'nic' | 'passport')} className="field">
          <option value="nic">National Identity Card (NIC), front</option><option value="passport">Passport, photo page</option></select></div>
      <div><label className="label" htmlFor="doc">Photo of the document</label>
        <input id="doc" type="file" accept="image/*" capture="environment" required onChange={(e) => setDoc(e.target.files?.[0] ?? null)} className="field" />
        <p className="mt-1 text-sm text-slate">All four corners visible, no glare. We only need the photo, you do not type your ID number anywhere.</p></div>
      <div><label className="label" htmlFor="selfie">Selfie holding the document (optional, speeds up review)</label>
        <input id="selfie" type="file" accept="image/*" capture="user" onChange={(e) => setSelfie(e.target.files?.[0] ?? null)} className="field" /></div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-4" />
        <span>I agree that Perch may store these images to verify my identity. Only Perch admins can see them, they are never shown publicly, and I can ask for them to be deleted.</span>
      </label>
      {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
      <div><button className="btn" disabled={busy || !agree}>{busy ? 'Uploading…' : 'Submit for verification'}</button></div>
    </form>
  );
}
