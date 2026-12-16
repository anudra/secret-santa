import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key) : null;

export async function ensureSession() {
  if (!supabase)
    throw new Error(
      "Connect your free Supabase project first. See the setup guide in README.",
    );
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new Error(error.message);
  if (data.session) return;
  const result = await supabase.auth.signInAnonymously();
  if (result.error)
    throw new Error(
      `Could not open your browser session: ${result.error.message}. Enable Anonymous Sign-Ins in Supabase Authentication settings.`,
    );
}

export async function rpc(name, args) {
  if (!supabase)
    throw new Error(
      "Connect your free Supabase project first. See the setup guide in README.",
    );
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message);
  return data;
}
