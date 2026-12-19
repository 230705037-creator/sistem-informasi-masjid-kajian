import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await readDb();
  const kajian = db.kajian.find((k) => k.id === id);
  if (!kajian) {
    return NextResponse.json({ error: "Materi tidak ditemukan." }, { status: 404 });
  }
  const masjid = db.masjid.find((m) => m.id === kajian.masjid_id);

  const content = [
    `RINGKASAN MATERI KAJIAN`,
    `========================`,
    `Judul   : ${kajian.title}`,
    `Pemateri: ${kajian.ustadz_name}`,
    `Tema    : ${kajian.theme}`,
    `Masjid  : ${masjid?.name ?? "-"} (${masjid?.city ?? "-"})`,
    `Waktu   : ${kajian.date_time}`,
    ``,
    `Catatan:`,
    `Materi ini disediakan oleh DKM ${masjid?.name ?? ""} melalui Sistem Informasi Masjid & Kajian.`,
  ].join("\n");

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="materi-${kajian.id}.txt"`,
    },
  });
}
