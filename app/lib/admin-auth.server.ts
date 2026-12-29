import { createCookie, redirect } from "react-router";
import type { Env } from "~/lib/env";

export type AdminMode = "password" | "demo-open" | "locked";

export function getAdminMode(env: Env): AdminMode {
  if (env.ADMIN_PASSWORD) return "password";
  return process.env.NODE_ENV === "production" ? "locked" : "demo-open";
}

function cookieFor(env: Env) {
  return createCookie("cs_admin", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
    secrets: [env.SESSION_SECRET || env.ADMIN_PASSWORD || "clutchscale-dev-session-secret"],
  });
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

export async function isAdminAuthenticated(request: Request, env: Env): Promise<boolean> {
  const mode = getAdminMode(env);
  if (mode === "demo-open") return true;
  if (mode === "locked") return false;
  return (await cookieFor(env).parse(request.headers.get("Cookie"))) === "ok";
}

export async function requireAdmin(request: Request, env: Env): Promise<void> {
  if (!(await isAdminAuthenticated(request, env))) throw redirect("/admin/login");
}

export async function loginAdmin(env: Env, password: string): Promise<Headers | null> {
  if (!env.ADMIN_PASSWORD || !timingSafeEqual(password, env.ADMIN_PASSWORD)) return null;
  const headers = new Headers();
  headers.append("Set-Cookie", await cookieFor(env).serialize("ok"));
  return headers;
}

export async function logoutAdmin(env: Env): Promise<Headers> {
  const headers = new Headers();
  headers.append("Set-Cookie", await cookieFor(env).serialize("", { maxAge: 0 }));
  return headers;
}
