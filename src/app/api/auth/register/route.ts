import { NextRequest, NextResponse } from "next/server";
import { generateId, readDb, writeDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Nama dan alamat email yang valid wajib diisi." },
      { status: 400 }
    );
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { error: "Kata sandi harus terdiri dari 8–128 karakter." },
      { status: 400 }
    );
  }

  const db = await readDb();
  if (db.users.some((user) => user.email.toLowerCase() === email)) {
    return NextResponse.json(
      { error: "Email sudah terdaftar. Silakan masuk." },
      { status: 409 }
    );
  }

  db.users.push({
    id: generateId("u"),
    name,
    email,
    password_hash: await hashPassword(password),
    role: "user",
    masjid_id: null,
    is_active: true,
    created_at: new Date().toISOString(),
  });
  await writeDb(db);

  return NextResponse.json(
    { message: "Pendaftaran berhasil. Silakan masuk dengan akun Anda." },
    { status: 201 }
  );
}
