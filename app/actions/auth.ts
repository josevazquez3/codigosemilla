"use server";

import { cookies } from "next/headers";
import { ensureAuditReady, startAuditSession } from "@/lib/audit-sessions";
import { authenticateUser } from "@/lib/panel-data";
import { encodeSession, SESSION_COOKIE } from "@/lib/session";

export async function loginAction(input: {
  email: string;
  password: string;
  name?: string;
}) {
  const email = String(input.email || "").trim().toLowerCase();
  const password = String(input.password || "");
  const name = String(input.name || "").trim();

  if (!email || !password) {
    return { error: "Completá email y contraseña para ingresar." };
  }

  const result = await authenticateUser({ email, password, name });
  if ("error" in result) {
    return { error: result.error };
  }

  let auditSessionId: number | undefined;
  try {
    await ensureAuditReady();
    auditSessionId = await startAuditSession(result.user.id);
  } catch {
    auditSessionId = undefined;
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, encodeSession({
    id: result.user.id,
    auditSessionId,
    name: result.user.name,
    email: result.user.email,
    role: result.user.role,
  }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });

  return { ok: true as const };
}
