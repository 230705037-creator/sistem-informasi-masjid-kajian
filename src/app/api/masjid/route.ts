import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateId, readDb, writeDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "true";
  const db = await readDb();

  const masjid = includeAll
    ? db.masjid
    : db.masjid.filter((m) => m.status === "verified");

  return NextResponse.json({ masjid });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin_masjid" && user.role !== "super_admin")) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  const db = await readDb();
  const adminEmail = String(body.admin_email ?? "").trim().toLowerCase();
  const adminPassword = String(body.admin_password ?? "");

  const masjidId = generateId("m");
  const newMasjid = {
    id: masjidId,
    name: String(body.name ?? "").trim(),
    address: String(body.address ?? "").trim(),
    city: String(body.city ?? "").trim(),
    description: String(body.description ?? "").trim(),
    logo_url: "",
    bank_info: String(body.bank_info ?? "").trim(),
    status: "pending" as const,
    verified_by: null,
    maps_url: body.maps_url ? String(body.maps_url).trim() : "",
    latitude: body.latitude !== undefined && body.latitude !== "" ? Number(body.latitude) : null,
    longitude: body.longitude !== undefined && body.longitude !== "" ? Number(body.longitude) : null,
    created_at: new Date().toISOString(),
  };

  if (!newMasjid.name || !newMasjid.city || !adminEmail) {
    return NextResponse.json(
      { error: "Nama masjid, kota, dan email admin wajib diisi." },
      { status: 400 }
    );
  }
  if (adminPassword.length < 8 || adminPassword.length > 128) {
    return NextResponse.json(
      { error: "Kata sandi admin harus terdiri dari 8–128 karakter." },
      { status: 400 }
    );
  }
  if (db.users.some((existingUser) => existingUser.email.toLowerCase() === adminEmail)) {
    return NextResponse.json(
      { error: "Email admin sudah terdaftar." },
      { status: 409 }
    );
  }

  const newAdmin = {
    id: generateId("u"),
    name: String(body.admin_name ?? `Admin ${newMasjid.name}`).trim(),
    email: adminEmail,
    password_hash: await hashPassword(adminPassword),
    role: "admin_masjid" as const,
    masjid_id: masjidId,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  db.masjid.unshift(newMasjid);
  db.users.push(newAdmin);
  await writeDb(db);

  return NextResponse.json({ masjid: newMasjid }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Harap login." }, { status: 401 });
  }

  const body = await req.json();
  const db = await readDb();
  const target = db.masjid.find((m) => m.id === body.id);
  if (!target) {
    return NextResponse.json({ error: "Masjid tidak ditemukan." }, { status: 404 });
  }

  if (user.role !== "super_admin" && user.role !== "admin_masjid") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }
  if (user.role === "admin_masjid" && user.masjid_id !== target.id) {
    return NextResponse.json(
      { error: "Admin hanya dapat mengubah pengaturan masjidnya sendiri." },
      { status: 403 }
    );
  }

  if (body.qris_image_url !== undefined) {
    const qrisImageUrl = String(body.qris_image_url);
    if (
      qrisImageUrl.length > 3_000_000 ||
      (qrisImageUrl !== "" &&
        !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(
          qrisImageUrl
        ))
    ) {
      return NextResponse.json(
        { error: "QRIS harus berupa gambar PNG, JPG, atau WebP maksimal 2 MB." },
        { status: 400 }
      );
    }
    target.qris_image_url = qrisImageUrl;
  }

  if (body.status) {
    if (user.role !== "super_admin") {
      return NextResponse.json(
        { error: "Hanya Super Admin yang dapat menyetujui atau menolak pendaftaran masjid." },
        { status: 403 }
      );
    }
    target.status = body.status;
    target.verified_by = user.id;
    db.moderation_logs.unshift({
      id: generateId("mod"),
      admin_id: user.id,
      target_type: "masjid",
      target_id: target.id,
      action: body.status,
      reason: String(body.reason ?? "Verifikasi pendaftaran masjid"),
      created_at: new Date().toISOString(),
    });
  }
  if (body.description !== undefined) target.description = String(body.description);
  if (body.bank_info !== undefined) target.bank_info = String(body.bank_info);
  if (body.address !== undefined) target.address = String(body.address);
  if (body.maps_url !== undefined) target.maps_url = String(body.maps_url).trim();
  if (body.latitude !== undefined) {
    target.latitude = body.latitude !== "" && body.latitude !== null ? Number(body.latitude) : null;
  }
  if (body.longitude !== undefined) {
    target.longitude = body.longitude !== "" && body.longitude !== null ? Number(body.longitude) : null;
  }

  await writeDb(db);
  return NextResponse.json({ masjid: target });
}
