import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUserById } from "@/lib/db";
import type { User } from "@/lib/types";

export const SESSION_COOKIE = "edilasiste_session";
const SECRET = process.env.AUTH_SECRET ?? "edilasiste-demo-secret-2026";

function sign(payload: string) {
  return createHmac("sha256", SECRET).update(payload).digest("hex");
}

export function createSessionValue(userId: string) {
  return `${userId}.${sign(userId)}`;
}

export function verifySessionValue(value: string | undefined): string | null {
  if (!value) return null;
  const separator = value.lastIndexOf(".");
  if (separator <= 0) return null;
  const userId = value.slice(0, separator);
  const signature = value.slice(separator + 1);
  const expected = sign(userId);
  if (signature.length !== expected.length) return null;
  try {
    const a = Buffer.from(signature, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return null;
    return timingSafeEqual(a, b) ? userId : null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<User | null> {
  const store = await cookies();
  const userId = verifySessionValue(store.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  return getUserById(userId);
}

export async function requireSession(): Promise<User> {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
  // La demo puede correr en http://localhost o en una red local. En un
  // despliegue con HTTPS, active AUTH_COOKIE_SECURE=true.
  secure: process.env.AUTH_COOKIE_SECURE === "true",
};
