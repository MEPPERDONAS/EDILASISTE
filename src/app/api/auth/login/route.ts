import { NextResponse } from "next/server";
import { getUserById } from "@/lib/db";
import {
  createSessionValue,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const userId = String(form.get("userId") ?? "");
  const user = getUserById(userId);
  if (!user) {
    return NextResponse.redirect(new URL("/login?error=1", request.url), 303);
  }
  const response = NextResponse.redirect(new URL("/app", request.url), 303);
  response.cookies.set(SESSION_COOKIE, createSessionValue(user.id), sessionCookieOptions);
  return response;
}
