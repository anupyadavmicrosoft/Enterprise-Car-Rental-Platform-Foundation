import { env } from '../config/env.config';

/**
 * Enterprise Supabase Browser Client Stub / Wrapper
 */
export class SupabaseBrowserClient {
  private supabaseUrl: string;
  private anonKey: string;

  constructor() {
    this.supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-supabase.co';
    this.anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';
  }

  public get auth() {
    return {
      getSession: async () => ({ data: { session: null }, error: null }),
      signInWithPassword: async () => ({ data: null, error: null }),
      signUp: async () => ({ data: null, error: null }),
      signOut: async () => ({ error: null }),
    };
  }

  public get storage() {
    return {
      from: (bucket: string) => ({
        getPublicUrl: (path: string) => ({
          data: { publicUrl: `${this.supabaseUrl}/storage/v1/object/public/${bucket}/${path}` },
        }),
      }),
    };
  }
}

export const supabaseClient = new SupabaseBrowserClient();
