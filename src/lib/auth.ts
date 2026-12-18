import { createClient } from './supabase/server';
import { hasSupabase } from './supabase/env';

export async function getSession() {
  if (!hasSupabase) return { user: null, role: null as string | null };
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { user: null, role: null as string | null };
  const { data: p } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return { user, role: (p?.role ?? 'user') as string };
}
