import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateId, readDb, writeDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const masjidId = searchParams.get("masjid_id") ?? "";
  const user = await getSessionUser();

  const isAdmin =
    user !== null && (user.role === "admin_masjid" || user.role === "super_admin");
  if (!isAdmin) {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya Admin Masjid atau Super Admin yang dapat melihat daftar donasi." },
      { status: 403 }
    );
  }

  const db = await readDb();
  const masjidMap = new Map(db.masjid.map((m) => [m.id, m]));

  const items = db.donasi
    .filter((d) => {
      if (masjidId && d.masjid_id !== masjidId) return false;
      return true;
    })
    .map((d) => ({
      ...d,
      masjid_name: masjidMap.get(d.masjid_id)?.name ?? "",
    }));

  return NextResponse.json({ donasi: items });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  const body = await req.json();
  const db = await readDb();

  const amount = Number(body.amount);
  if (!body.masjid_id || !amount || amount < 1000) {
    return NextResponse.json(
      { error: "Pilih masjid dan masukkan nominal minimal Rp 1.000." },
      { status: 400 }
    );
  }

  const id = generateId("d");
  const now = new Date();
  const expiredAt = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
  const item = {
    id,
    masjid_id: String(body.masjid_id),
    user_id: user ? user.id : null,
    donor_name: String(body.donor_name || (user ? user.name : "Hamba Allah")).trim(),
    amount,
    campaign_title: String(body.campaign_title || "Infaq Operasional Masjid").trim(),
    payment_method: String(body.payment_method || "QRIS").trim(),
    payment_status: "pending" as const,
    receipt_url: `#receipt-${id}`,
    expired_at: expiredAt,
    created_at: now.toISOString(),
  };

  db.donasi.unshift(item);
  await writeDb(db);
  return NextResponse.json({ donasi: item }, { status: 201 });
}
