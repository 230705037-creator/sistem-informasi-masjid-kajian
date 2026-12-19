import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateId, readDb, writeDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const db = await readDb();
  const masjidMap = new Map(db.masjid.map((m) => [m.id, m.name]));

  const admins = db.users
    .filter((u) => u.role === "admin_masjid")
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      masjid_id: u.masjid_id,
      masjid_name: u.masjid_id ? masjidMap.get(u.masjid_id) ?? "-" : "-",
      is_active: u.is_active,
      created_at: u.created_at,
    }));

  return NextResponse.json({
    admins,
    moderation_logs: db.moderation_logs.slice(0, 20),
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "super_admin") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { id, is_active } = await req.json();
  const db = await readDb();
  const target = db.users.find((u) => u.id === id && u.role === "admin_masjid");
  if (!target) {
    return NextResponse.json({ error: "Akun admin tidak ditemukan." }, { status: 404 });
  }

  target.is_active = Boolean(is_active);
  db.moderation_logs.unshift({
    id: generateId("mod"),
    admin_id: user.id,
    target_type: "masjid",
    target_id: target.masjid_id ?? target.id,
    action: target.is_active ? "activate_admin" : "deactivate_admin",
    reason: `Akun ${target.email} ${target.is_active ? "diaktifkan" : "dinonaktifkan"}`,
    created_at: new Date().toISOString(),
  });

  await writeDb(db);
  return NextResponse.json({ ok: true, is_active: target.is_active });
}
