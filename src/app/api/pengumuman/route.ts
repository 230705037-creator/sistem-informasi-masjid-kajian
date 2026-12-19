import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateId, readDb, writeDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const masjidId = searchParams.get("masjid_id") ?? "";
  const includeAll = searchParams.get("all") === "true";

  const db = await readDb();
  const masjidMap = new Map(db.masjid.map((m) => [m.id, m]));

  const items = db.pengumuman
    .filter((p) => {
      if (!includeAll && p.status !== "published") return false;
      if (masjidId && p.masjid_id !== masjidId) return false;
      return true;
    })
    .map((p) => ({
      ...p,
      masjid_name: masjidMap.get(p.masjid_id)?.name ?? "",
    }));

  return NextResponse.json({ pengumuman: items });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  const isAdmin =
    user !== null && (user.role === "admin_masjid" || user.role === "super_admin");
  if (!isAdmin) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  const db = await readDb();
  const resolvedMasjidId =
    String(body.masjid_id ?? "").trim() || user.masjid_id || db.masjid[0]?.id || "";
  const item = {
    id: generateId("p"),
    masjid_id: resolvedMasjidId,
    title: String(body.title ?? "").trim(),
    content: String(body.content ?? "").trim(),
    published_at: new Date().toISOString(),
    status: "published" as const,
  };

  if (!item.title || !item.content) {
    return NextResponse.json({ error: "Judul dan isi wajib diisi." }, { status: 400 });
  }

  db.pengumuman.unshift(item);
  await writeDb(db);
  return NextResponse.json({ pengumuman: item }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role === "user") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  const db = await readDb();
  const target = db.pengumuman.find((p) => p.id === body.id);
  if (!target) {
    return NextResponse.json({ error: "Pengumuman tidak ditemukan." }, { status: 404 });
  }

  if (user.role !== "admin_masjid" && user.role !== "super_admin") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  if (body.status) {
    target.status = body.status;
  }

  await writeDb(db);
  return NextResponse.json({ pengumuman: target });
}
