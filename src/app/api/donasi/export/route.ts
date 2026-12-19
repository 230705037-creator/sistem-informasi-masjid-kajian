import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin_masjid" || !user.masjid_id) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const db = await readDb();
  const rows = db.donasi.filter((d) => d.masjid_id === user.masjid_id);

  const header = "ID,Nama Donatur,Program,Nominal,Metode,Status,Tanggal\n";
  const csvRows = rows
    .map((d) =>
      [
        d.id,
        `"${d.donor_name.replace(/"/g, '""')}"`,
        `"${d.campaign_title.replace(/"/g, '""')}"`,
        d.amount,
        d.payment_method,
        d.payment_status,
        d.created_at,
      ].join(",")
    )
    .join("\n");

  return new NextResponse(header + csvRows, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-donasi-${user.masjid_id}.csv"`,
    },
  });
}
