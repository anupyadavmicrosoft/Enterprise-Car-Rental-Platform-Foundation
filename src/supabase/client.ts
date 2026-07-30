import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.config';

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-supabase.co';
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export const supabaseClient = createClient(supabaseUrl, anonKey);

