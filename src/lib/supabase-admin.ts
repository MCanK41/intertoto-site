import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-only client using the service role key, used to upload player
// photos to the "avatars" storage bucket. Never import this from client code.
// Created lazily so that merely importing this module (e.g. from an actions
// file that also exports unrelated actions) doesn't crash pages before a
// photo upload is actually attempted.
let client: SupabaseClient | undefined;

export function getSupabaseAdmin(): SupabaseClient {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
  }
  return client;
}
