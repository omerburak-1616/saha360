import { createClient } from "@supabase/supabase-js";
import type { Database } from "../types/database.ts";

function requiredEnv(
  name: "VITE_SUPABASE_URL" | "VITE_SUPABASE_ANON_KEY",
): string {
  const value = import.meta.env[name];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(
      "Supabase bağlantısı kurulamadı. VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY değerleri .env dosyasında dolu olmalıdır.",
    );
  }
  return value.trim();
}

function supabaseUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" && parsed.hostname.endsWith(".supabase.co")) {
      return value;
    }
  } catch {
    // Adres okunamadı. Hata metni adresi ve anahtarı yazmaz.
  }
  throw new Error(
    "Supabase bağlantısı kurulamadı. VITE_SUPABASE_URL geçerli bir Supabase adresi olmalıdır.",
  );
}

function anonKey(value: string): string {
  if (value.length < 20 || /\s/.test(value)) {
    throw new Error(
      "Supabase bağlantısı kurulamadı. VITE_SUPABASE_ANON_KEY geçerli görünmüyor.",
    );
  }
  return value;
}

const url = supabaseUrl(requiredEnv("VITE_SUPABASE_URL"));
const key = anonKey(requiredEnv("VITE_SUPABASE_ANON_KEY"));

export const supabase = createClient<Database>(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
