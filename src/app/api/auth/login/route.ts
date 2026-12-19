import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!email || !password) {
    return NextResponse.json(
      { error: "Email dan kata sandi wajib diisi." },
      { status: 400 }
    );
  }

  const db = await readDb();
  const user = db.users.find(
    (candidate) =>
      candidate.email.toLowerCase() === email && candidate.is_active
  );

  if (!user || !(await verifyPassword(password, user.password_hash))) {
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

  setSessionCookie(res, user.id);

  return res;
}
