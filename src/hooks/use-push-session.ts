import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export function usePushSession() {
 const [user, setUser] = useState<User | null>(null);
 const [loading, setLoading] = useState(true);
 useEffect(() => {
  let live = true;
  supabase.auth.getSession().then(({ data }) => { if (live) { setUser(data.session?.user || null); setLoading(false); } });
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
   if (live) { setUser(session?.user || null); setLoading(false); }
  });
  return () => { live = false; subscription.unsubscribe(); };
 }, []);
 return { user, loading };
}
