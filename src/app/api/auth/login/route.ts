import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const db = await readDb();
  const user = db.users.find(
    (u) => u.email === email && u.password_hash === password && u.is_active
  );

  if (!user) {
    return NextResponse.json(
      { error: "Email atau password salah, atau akun nonaktif." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      masjid_id: user.masjid_id,
    },
  });

  res.cookies.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
