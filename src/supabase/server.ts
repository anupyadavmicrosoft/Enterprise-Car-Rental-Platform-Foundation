import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.config';

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-supabase.co';
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-service-key';

export const supabaseServer = createClient(supabaseUrl, serviceKey);

