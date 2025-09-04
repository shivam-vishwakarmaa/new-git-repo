import { createClient as createSupabaseClient } from 'npm:@supabase/supabase-js@2';
import { projectId, publicAnonKey } from './info.tsx';

const supabaseUrl = `https://${projectId}.supabase.co`;

export const createClient = () => {
  return createSupabaseClient(supabaseUrl, publicAnonKey);
};