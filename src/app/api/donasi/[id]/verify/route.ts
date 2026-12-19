import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  const isAdmin =
    user !== null && (user.role === "admin_masjid" || user.role === "super_admin");
  if (!isAdmin) {
    return NextResponse.json(
      { error: "Akses ditolak. Hanya Admin yang dapat memverifikasi donasi." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await req.json();
  const action = body.action as "approve" | "reject";
  if (action !== "approve" && action !== "reject") {
    return NextResponse.json(
      { error: "Aksi tidak valid. Gunakan 'approve' atau 'reject'." },
      { status: 400 }
    );
  }

  const db = await readDb();
  const target = db.donasi.find((d) => d.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Transaksi donasi tidak ditemukan." },
      { status: 404 }
    );
  }

  target.payment_status = action === "approve" ? "success" : "rejected";
  target.verified_by = user.id;
  target.verified_at = new Date().toISOString();
  target.verification_note = body.note ? String(body.note).trim() : null;

  await writeDb(db);
  return NextResponse.json({ donasi: target });
}
