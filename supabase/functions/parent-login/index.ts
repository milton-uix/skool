// parent-login: checks the Student ID + password on the server and returns a real Supabase session.
// Passwords are never stored in the browser and never compared in the browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "*").split(",").map((s) => s.trim()).filter(Boolean);
const corsFor = (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  const any = allowed.includes("*");
  return {
    "Access-Control-Allow-Origin": any ? "*" : allowed.includes(origin) ? origin : allowed[0] ?? "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
};

Deno.serve(async (req: Request) => {
  const cors = corsFor(req);
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let body: { studentId?: unknown; password?: unknown };
  try { body = await req.json(); } catch { return json({ error: "invalid_credentials" }, 401); }
  const studentId = String(body?.studentId ?? "").trim();
  const password = String(body?.password ?? "");
  if (!studentId || !password || studentId.length > 40 || password.length > 100) {
    return json({ error: "invalid_credentials" }, 401);
  }

  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const opts = { auth: { persistSession: false, autoRefreshToken: false } };
  const admin = createClient(url, serviceKey, opts);

  // 1) check the credentials in the database (bcrypt, rate-limited, every attempt logged)
  const { data, error } = await admin.rpc("attempt_login", { p_student_id: studentId, p_password: password });
  if (error) { console.error("attempt_login failed", error.message); return json({ error: "login_failed" }, 500); }
  if (!data?.ok) return json({ error: "invalid_credentials" }, 401);

  // 2) create a session for that parent without any stored password
  const anon = createClient(url, anonKey, opts);
  let session: { access_token: string; refresh_token: string; expires_in: number } | null = null;
  for (const type of ["magiclink", "email"] as const) {
    const { data: link, error: linkErr } = await admin.auth.admin.generateLink({ type: "magiclink", email: data.email });
    const hashed = link?.properties?.hashed_token;
    if (linkErr || !hashed) { console.error("generateLink failed", linkErr?.message); continue; }
    const { data: v, error: e } = await anon.auth.verifyOtp({ token_hash: hashed, type });
    if (!e && v?.session) { session = v.session; break; }
    console.error("verifyOtp", type, e?.message);
  }
  if (!session) return json({ error: "login_failed" }, 500);

  return json({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_in: session.expires_in,
    display_name: data.display_name,
  });
});
