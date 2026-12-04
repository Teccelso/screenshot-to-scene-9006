const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://rvnafdmnvkfuahtdhhui.supabase.co";
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ2bmFmZG1udmtmdWFodGRoaHVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMzY4NjUsImV4cCI6MjExMTkxMjg2NX0.F1DNbhrkdccGOU-xHYjDS-cI2NzDYfdPeLVT2qjhncI";
const SESSION_KEY = "innova-admin-session";

export type InnovaSession = { access_token: string; refresh_token: string; user: { id: string; email: string } };
export const supabaseUrl = SUPABASE_URL;
export const publicKey = SUPABASE_KEY;

export function getAdminSession(): InnovaSession | null {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null") as InnovaSession | null; } catch { return null; }
}
export function saveAdminSession(session: InnovaSession | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}
async function request(path: string, init: RequestInit = {}) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    ...init,
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.msg || body.message || body.error_description || body.error || "Não foi possível concluir a operação.");
  return body;
}
export async function signInAdmin(email: string, password: string): Promise<InnovaSession> {
  const session = await request("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password }) });
  saveAdminSession(session);
  return session;
}
export async function signUpAdmin(email: string, password: string) {
  return request("/auth/v1/signup", { method: "POST", body: JSON.stringify({ email, password }) });
}
export async function adminRequest(path: string, session: InnovaSession, init: RequestInit = {}) {
  return request(path, { ...init, headers: { Authorization: `Bearer ${session.access_token}`, ...(init.headers || {}) } });
}
export async function callClientPortal(action: string, session: InnovaSession, payload: Record<string, unknown> = {}) {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/client-portal`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Falha ao acessar o portal do cliente.");
  return body;
}
export async function loadClientPortal(token: string) {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/client-portal`, {
    method: "POST", headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "view", token }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Este link não é válido ou foi desativado.");
  return body;
}
