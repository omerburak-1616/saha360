import type { AuthError } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase.ts";
import type { ProfileRow, UserRole } from "../../types/database.ts";

const ROLES: readonly UserRole[] = ["admin", "santiye_sefi", "calisan"];

function isUserRole(value: string): value is UserRole {
  return ROLES.includes(value as UserRole);
}

function isNetworkFailure(error: AuthError): boolean {
  return error.name === "AuthRetryableFetchError" || error.status === 0;
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (!error) {
    return;
  }
  if (import.meta.env.DEV) {
    console.warn("Giriş reddedildi.");
  }
  if (isNetworkFailure(error)) {
    throw new Error("Giriş yapılamadı. Bağlantınızı kontrol edin.");
  }
  throw new Error("E-posta veya parola hatalı.");
}

export async function requestPasswordReset(email: string): Promise<void> {
  const redirectTo = `${window.location.origin}/sifre-yenile`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });
  if (!error) {
    return;
  }
  if (import.meta.env.DEV) {
    console.warn("Parola sıfırlama isteği reddedildi.");
  }
  if (isNetworkFailure(error)) {
    throw new Error("Sıfırlama bağlantısı gönderilemedi. Bağlantınızı kontrol edin.");
  }
  throw new Error("Sıfırlama bağlantısı gönderilemedi.");
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (!error) {
    return;
  }
  if (import.meta.env.DEV) {
    console.warn("Parola güncellenemedi.");
  }
  throw new Error("Parola güncellenemedi.");
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (!error) {
    return;
  }
  if (import.meta.env.DEV) {
    console.warn("Çıkış tamamlanamadı.");
  }
  throw new Error("Çıkış yapılamadı.");
}

let profileRequest: { userId: string; promise: Promise<ProfileRow | null> } | null =
  null;

export function fetchOwnProfile(userId: string): Promise<ProfileRow | null> {
  if (profileRequest?.userId === userId) {
    return profileRequest.promise;
  }
  const promise = readProfile(userId).finally(() => {
    if (profileRequest?.promise === promise) {
      profileRequest = null;
    }
  });
  profileRequest = { userId, promise };
  return promise;
}

async function readProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active, created_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    if (import.meta.env.DEV) {
      console.warn("Profil okunamadı.");
    }
    throw new Error("Kayıt bulunamadı.");
  }
  if (!data || !isUserRole(data.role)) {
    return null;
  }
  return data;
}
