import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateId, readDb, writeDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city")?.toLowerCase() ?? "";
  const masjidId = searchParams.get("masjid_id") ?? "";
  const ustadz = searchParams.get("ustadz")?.toLowerCase() ?? "";
  const theme = searchParams.get("theme")?.toLowerCase() ?? "";
  const q = searchParams.get("q")?.toLowerCase() ?? "";
  const includeAll = searchParams.get("all") === "true";

  const db = await readDb();
  const masjidMap = new Map(db.masjid.map((m) => [m.id, m]));

  const items = db.kajian
    .filter((k) => {
      const m = masjidMap.get(k.masjid_id);
      if (!m) return false;
      if (!includeAll && (m.status !== "verified" || k.status !== "active")) {
        return false;
      }
      if (city && !m.city.toLowerCase().includes(city)) return false;
      if (masjidId && k.masjid_id !== masjidId) return false;
      if (ustadz && !k.ustadz_name.toLowerCase().includes(ustadz)) return false;
      if (theme && !k.theme.toLowerCase().includes(theme)) return false;
      if (
        q &&
        !k.title.toLowerCase().includes(q) &&
        !k.ustadz_name.toLowerCase().includes(q) &&
        !m.name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    })
    .map((k) => ({
      ...k,
      masjid_name: masjidMap.get(k.masjid_id)?.name ?? "",
      masjid_city: masjidMap.get(k.masjid_id)?.city ?? "",
    }));

  return NextResponse.json({ kajian: items });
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
  const id = generateId("k");
  const resolvedMasjidId =
    String(body.masjid_id ?? "").trim() || user.masjid_id || db.masjid[0]?.id || "";
  const newKajian = {
    id,
    masjid_id: resolvedMasjidId,
    title: String(body.title ?? "").trim(),
    ustadz_name: String(body.ustadz_name ?? "").trim(),
    theme: String(body.theme ?? "Umum").trim(),
    date_time: String(body.date_time ?? new Date().toISOString()),
    location_detail: String(body.location_detail ?? "Ruang Utama").trim(),
    poster_url: String(body.poster_url ?? ""),
    materi_file_url: `/api/materi/${id}`,
    status: "active" as const,
    created_at: new Date().toISOString(),
  };

  if (!newKajian.title || !newKajian.ustadz_name) {
    return NextResponse.json(
      { error: "Judul dan nama ustaz wajib diisi." },
      { status: 400 }
    );
  }

  db.kajian.unshift(newKajian);
  await writeDb(db);
  return NextResponse.json({ kajian: newKajian }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Harap login." }, { status: 401 });
  }

  const body = await req.json();
  const db = await readDb();
  const target = db.kajian.find((k) => k.id === body.id);
  if (!target) {
    return NextResponse.json({ error: "Kajian tidak ditemukan." }, { status: 404 });
  }

  if (user.role !== "admin_masjid" && user.role !== "super_admin") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  if (body.status) {
    target.status = body.status;
    if (body.status === "moderated") {
      db.moderation_logs.unshift({
        id: generateId("mod"),
        admin_id: user.id,
        target_type: "kajian",
        target_id: target.id,
        action: "take_down",
        reason: String(body.reason ?? "Melanggar ketentuan"),
        created_at: new Date().toISOString(),
      });
    }
  }

  await writeDb(db);
  return NextResponse.json({ kajian: target });
}
