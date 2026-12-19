import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function POST(req: NextRequest) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Harap masuk terlebih dahulu." }, { status: 401 });
  }

  const body = await req.json();
  const currentPassword = String(body.current_password ?? "");
  const newPassword = String(body.new_password ?? "");
  if (newPassword.length < 8 || newPassword.length > 128) {
    return NextResponse.json(
      { error: "Kata sandi baru harus terdiri dari 8–128 karakter." },
      { status: 400 }
    );
  }

  const db = await readDb();
  const user = db.users.find(
    (candidate) => candidate.id === sessionUser.id && candidate.is_active
  );
  if (!user || !(await verifyPassword(currentPassword, user.password_hash))) {
    return NextResponse.json(
      { error: "Kata sandi saat ini tidak sesuai." },
      { status: 400 }
    );
  }

  user.password_hash = await hashPassword(newPassword);
  await writeDb(db);
  return NextResponse.json({ message: "Kata sandi berhasil diperbarui." });
}
