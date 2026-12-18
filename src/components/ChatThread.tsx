'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface Msg { id: string; sender_id: string; body: string; created_at: string }

export default function ChatThread({ conversationId, userId, role, initial }: { conversationId: string; userId: string; role: 'buyer' | 'owner'; initial: Msg[] }) {
  const sb = useMemo(() => createClient(), []);
  const [msgs, setMsgs] = useState<Msg[]>(initial);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const readCol = role === 'buyer' ? 'buyer_read_at' : 'owner_read_at';

  const markRead = useCallback(() => {
    sb.from('conversations').update({ [readCol]: new Date().toISOString() }).eq('id', conversationId).then(() => {});
  }, [sb, readCol, conversationId]);

  useEffect(() => {
    markRead();
    const ch = sb.channel(`chat-${conversationId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        const m = payload.new as Msg;
        setMsgs((cur) => (cur.some((x) => x.id === m.id) ? cur : [...cur, m]));
        if (m.sender_id !== userId) markRead();
      })
      .subscribe();
    return () => { sb.removeChannel(ch); };
  }, [sb, conversationId, userId, markRead]);

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true); setErr('');
    const { data, error } = await sb.from('messages').insert({ conversation_id: conversationId, sender_id: userId, body }).select('id, sender_id, body, created_at').single();
    setBusy(false);
    if (error || !data) return setErr('Message not sent. Check your connection and try again.');
    setText('');
    setMsgs((cur) => (cur.some((x) => x.id === data.id) ? cur : [...cur, data as Msg]));
  }

  return (
    <div className="flex h-[calc(100vh-17rem)] min-h-[420px] flex-col border border-line bg-white">
      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {msgs.length === 0 && <p className="text-slate">No messages yet. Say hello.</p>}
        {msgs.map((m) => {
          const mine = m.sender_id === userId;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-3 py-2 ${mine ? 'bg-sapphire text-white' : 'border border-line bg-paper'}`}>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`mt-1 text-[11px] ${mine ? 'text-white/70' : 'text-slate'}`}>
                  {new Date(m.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Colombo' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="border-t border-line p-3">
        {err && <p role="alert" className="mb-2 text-sm font-medium text-red-700">{err}</p>}
        <div className="flex gap-2">
          <label htmlFor="chat-text" className="sr-only">Message</label>
          <textarea id="chat-text" value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={2000} className="field flex-1"
            placeholder="Write a message" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
          <button className="btn self-end" disabled={busy || !text.trim()}>Send</button>
        </div>
      </form>
    </div>
  );
}
