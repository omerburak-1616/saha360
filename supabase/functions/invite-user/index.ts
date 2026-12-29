import { createClient } from "npm:@supabase/supabase-js@2";

const STAFF_ROLES = new Set(["santiye_sefi", "calisan"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

type InviteBody = {
  email?: unknown;
  fullName?: unknown;
  role?: unknown;
  siteId?: unknown;
  redirectTo?: unknown;
};

function json(status: number, body: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function bearerToken(header: string): string {
  if (!header.toLowerCase().startsWith("bearer ")) {
    return "";
  }
  return header.slice(7).trim();
}

function redirectAllowed(value: string, originHeader: string | null): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    if (parsed.pathname !== "/sifre-yenile") {
      return false;
    }
    if (originHeader) {
      const origin = new URL(originHeader);
      if (parsed.origin !== origin.origin) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json(405, { error: "Davet gönderilemedi." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json(500, { error: "Davet gönderilemedi." });
  }

  const jwt = bearerToken(request.headers.get("Authorization") ?? "");
  if (!jwt) {
    return json(401, { error: "Bu işlem için yetkiniz yok." });
  }

  let body: InviteBody;
  try {
    body = (await request.json()) as InviteBody;
  } catch {
    return json(400, { error: "Bilgiler beklenen aralıkta değil." });
  }

  const email = asString(body.email).toLowerCase();
  const fullName = asString(body.fullName);
  const role = asString(body.role);
  const siteId = asString(body.siteId);
  const redirectTo = asString(body.redirectTo);
  if (
    email.length < 3 ||
    email.length > 320 ||
    !EMAIL_PATTERN.test(email) ||
    fullName.length < 1 ||
    fullName.length > 120 ||
    !STAFF_ROLES.has(role) ||
    !UUID_PATTERN.test(siteId) ||
    !redirectAllowed(redirectTo, request.headers.get("Origin"))
  ) {
    return json(400, { error: "Bilgiler beklenen aralıkta değil." });
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
  const {
    data: { user: caller },
    error: callerError,
  } = await callerClient.auth.getUser(jwt);
  if (callerError || !caller) {
    return json(401, { error: "Bu işlem için yetkiniz yok." });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", caller.id)
    .maybeSingle();
  if (profileError || !profile || profile.is_active !== true) {
    return json(403, { error: "Bu işlem için yetkiniz yok." });
  }

  if (profile.role === "santiye_sefi") {
    if (role !== "calisan") {
      return json(403, { error: "Bu işlem için yetkiniz yok." });
    }
    const { data: membership, error: memberError } = await admin
      .from("site_members")
      .select("site_id")
      .eq("site_id", siteId)
      .eq("user_id", caller.id)
      .maybeSingle();
    if (memberError || !membership) {
      return json(403, { error: "Bu işlem için yetkiniz yok." });
    }
  } else if (profile.role !== "admin") {
    return json(403, { error: "Bu işlem için yetkiniz yok." });
  }

  const { data: site, error: siteError } = await admin
    .from("sites")
    .select("id")
    .eq("id", siteId)
    .maybeSingle();
  if (siteError || !site) {
    return json(404, { error: "Kayıt bulunamadı." });
  }

  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    data: {
      full_name: fullName,
      invited_role: role,
      site_id: siteId,
      invited_by: caller.id,
    },
    redirectTo,
  });
  if (!inviteError) {
    return json(200, { ok: "1" });
  }
  const message = inviteError.message.toLowerCase();
  if (message.includes("already") || message.includes("registered") || message.includes("exists")) {
    return json(409, { error: "Bu e-posta zaten kayıtlı." });
  }
  return json(400, { error: "Davet gönderilemedi." });
});
