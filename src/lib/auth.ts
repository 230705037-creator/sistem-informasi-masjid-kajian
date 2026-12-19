import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { readDb } from "./db";
import { User } from "./types";

export const SESSION_COOKIE = "simasjid_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET ?? process.env.DATABASE_URL;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET or DATABASE_URL must be configured.");
  }
  return "local-development-session-secret";
}

function sign(payload: string): Buffer {
  return createHmac("sha256", getSessionSecret()).update(payload).digest();
}

export function setSessionCookie(
  response: NextResponse,
  userId: string
): void {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `${userId}.${expiresAt}`;
  const signature = sign(payload).toString("hex");
  response.cookies.set(SESSION_COOKIE, `${payload}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

function getSessionUserId(token: string | undefined): string | null {
  if (!token) return null;
  const [userId, expiry, signature, extra] = token.split(".");
  if (
    !userId ||
    !expiry ||
    !signature ||
    extra !== undefined ||
    !/^[0-9a-f]{64}$/i.test(signature)
  ) {
    return null;
  }

  const expiresAt = Number(expiry);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now() / 1000) {
    return null;
  }

  const expected = sign(`${userId}.${expiry}`);
  const supplied = Buffer.from(signature, "hex");
  return timingSafeEqual(expected, supplied) ? userId : null;
}

export async function getSessionUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const userId = getSessionUserId(cookieStore.get(SESSION_COOKIE)?.value);
  if (!userId) return null;

  const db = await readDb();
  const user = db.users.find((u) => u.id === userId && u.is_active);
  return user ?? null;
}
