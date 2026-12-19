import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const db = await readDb();

  const target = db.donasi.find((d) => d.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Transaksi donasi tidak ditemukan." },
      { status: 404 }
    );
  }

  if (target.payment_status !== "pending" && target.payment_status !== "rejected") {
    return NextResponse.json(
      { error: "Status donasi tidak dapat dikonfirmasi lagi." },
      { status: 400 }
    );
  }

  target.payment_status = "waiting_verification";
  if (body.proof_image_url) {
    target.proof_image_url = String(body.proof_image_url);
  }
  target.verification_note = null;

  await writeDb(db);
  return NextResponse.json({ donasi: target });
}
