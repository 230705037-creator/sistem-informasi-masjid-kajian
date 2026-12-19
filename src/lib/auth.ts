import { cookies } from "next/headers";
import { readDb } from "./db";
import { User } from "./types";

export const SESSION_COOKIE = "simasjid_session";

export async function getSessionUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!userId) return null;

  const db = await readDb();
  const user = db.users.find((u) => u.id === userId && u.is_active);
  return user ?? null;
}
