import { NextResponse } from "next/server";
import { getUserById } from "@/lib/db";
import {
  authenticateAnyelasol,
  createSessionValue,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";

const DEMO_LOGIN_IDS = new Set(["u-ana", "u-jorge", "u-diana", "u-revisor"]);

export async function POST(request: Request) {
  const form = await request.formData();
  const username = form.get("username");
  const password = form.get("password");
  let user = null;

  if (username !== null || password !== null) {
    if (
      typeof username === "string" &&
      username.trim().toUpperCase() === "ANYELASOL" &&
      !process.env.ANYELASOL_PASSWORD
    ) {
      return NextResponse.redirect(new URL("/login?error=config", request.url), 303);
    }
    if (typeof username === "string" && typeof password === "string") {
      user = await authenticateAnyelasol(username, password);
    }
  } else {
    const userId = String(form.get("userId") ?? "");
    if (DEMO_LOGIN_IDS.has(userId)) user = getUserById(userId);
  }

  if (!user) {
    return NextResponse.redirect(new URL("/login?error=1", request.url), 303);
  }
  const response = NextResponse.redirect(new URL("/app", request.url), 303);
  response.cookies.set(SESSION_COOKIE, createSessionValue(user.id), sessionCookieOptions);
  return response;
}
