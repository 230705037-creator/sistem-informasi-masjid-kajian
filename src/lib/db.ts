import fs from "fs";
import path from "path";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { Database } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const versions = new WeakMap<Database, number>();
let sqlClient: NeonQueryFunction<false, false> | undefined;
let dbInitialization: Promise<void> | null = null;

const SEED_DATA: Database = {
  users: [
    {
      id: "u-super",
      name: "Super Admin Sistem",
      email: "super@simasjid.id",
      password_hash: "demo123",
      role: "super_admin",
      masjid_id: null,
      is_active: true,
      created_at: "2026-01-01T08:00:00.000Z",
    },
    {
      id: "u-admin-1",
      name: "Pengurus Masjid Al-Ikhlas",
      email: "admin.alikhlas@simasjid.id",
      password_hash: "demo123",
      role: "admin_masjid",
      masjid_id: "m-1",
      is_active: true,
      created_at: "2026-01-05T08:00:00.000Z",
    },
    {
      id: "u-admin-2",
      name: "Pengurus Masjid Raya Bandung",
      email: "admin.bandung@simasjid.id",
      password_hash: "demo123",
      role: "admin_masjid",
      masjid_id: "m-2",
      is_active: true,
      created_at: "2026-01-10T08:00:00.000Z",
    },
    {
      id: "u-jamaah-1",
      name: "Ahmad Jamaah",
      email: "jamaah@simasjid.id",
      password_hash: "demo123",
      role: "user",
      masjid_id: null,
      is_active: true,
      created_at: "2026-01-15T08:00:00.000Z",
    },
  ],
  masjid: [
    {
      id: "m-1",
      name: "Masjid Al-Ikhlas",
      address: "Jl. Melati No. 12, Kebayoran Baru",
      city: "Jakarta Selatan",
      description:
        "Masjid ramah keluarga dengan kajian rutin ba'da Maghrib dan Subuh serta program santunan yatim.",
      logo_url: "",
      bank_info: "BSI 7123456789 a.n. DKM Masjid Al-Ikhlas",
      status: "verified",
      verified_by: "u-super",
      created_at: "2026-01-05T08:00:00.000Z",
    },
    {
      id: "m-2",
      name: "Masjid Raya Bandung",
      address: "Jl. Dalem Kaum No. 14",
      city: "Bandung",
      description:
        "Pusat kegiatan dakwah, kajian tematik akhir pekan, dan pemberdayaan ekonomi umat di Kota Bandung.",
      logo_url: "",
      bank_info: "Bank Muamalat 3010098765 a.n. DKM Masjid Raya Bandung",
      status: "verified",
      verified_by: "u-super",
      created_at: "2026-01-10T08:00:00.000Z",
    },
    {
      id: "m-3",
      name: "Masjid Nurul Huda",
      address: "Jl. Kaliurang KM 7",
      city: "Yogyakarta",
      description: "Masjid kampus dan masyarakat sekitar dengan kajian fiqih muamalah.",
      logo_url: "",
      bank_info: "BSI 7098765432 a.n. DKM Nurul Huda",
      status: "pending",
      verified_by: null,
      created_at: "2026-02-01T08:00:00.000Z",
    },
  ],
  kajian: [
    {
      id: "k-1",
      masjid_id: "m-1",
      title: "Tafsir Surah Al-Kahfi: Menjaga Iman di Akhir Zaman",
      ustadz_name: "Ust. Dr. Adi Hidayat",
      theme: "Tafsir",
      date_time: "2026-12-20T18:30:00",
      location_detail: "Ruang Utama Lt. 1",
      poster_url: "",
      materi_file_url: "/api/materi/k-1",
      status: "active",
      created_at: "2026-02-10T08:00:00.000Z",
    },
    {
      id: "k-2",
      masjid_id: "m-1",
      title: "Fiqih Muamalah Kontemporer: Transaksi Digital & QRIS",
      ustadz_name: "Ust. Erwandi Tarmizi",
      theme: "Fiqih",
      date_time: "2026-12-22T09:00:00",
      location_detail: "Aula Serbaguna",
      poster_url: "",
      materi_file_url: "/api/materi/k-2",
      status: "active",
      created_at: "2026-02-12T08:00:00.000Z",
    },
    {
      id: "k-3",
      masjid_id: "m-2",
      title: "Sirah Nabawiyah: Membangun Masyarakat Madani",
      ustadz_name: "Ust. Salim A. Fillah",
      theme: "Sirah",
      date_time: "2026-12-21T19:30:00",
      location_detail: "Pelataran Utama Masjid Raya",
      poster_url: "",
      materi_file_url: "/api/materi/k-3",
      status: "active",
      created_at: "2026-02-14T08:00:00.000Z",
    },
  ],
  pengumuman: [
    {
      id: "p-1",
      masjid_id: "m-1",
      title: "Penerimaan Zakat Fitrah & Infaq Ramadhan",
      content:
        "DKM Masjid Al-Ikhlas membuka layanan penerimaan zakat, infaq, dan sedekah setiap hari pukul 08.00 - 21.00 WIB atau melalui fitur Donasi Online.",
      published_at: "2026-02-15T09:00:00.000Z",
      status: "published",
    },
    {
      id: "p-2",
      masjid_id: "m-2",
      title: "Jadwal Imam & Khatib Jumat Pekan Ini",
      content:
        "Khatib Jumat pekan ini adalah Ust. Rahmat Baequni dengan tema 'Ukhuwah Islamiyah'. Mohon hadir lebih awal.",
      published_at: "2026-02-16T07:30:00.000Z",
      status: "published",
    },
  ],
  donasi: [
    {
      id: "d-1",
      masjid_id: "m-1",
      user_id: "u-jamaah-1",
      donor_name: "Ahmad Jamaah",
      amount: 250000,
      campaign_title: "Operasional & Kajian Rutin",
      payment_method: "QRIS",
      payment_status: "success",
      receipt_url: "#receipt-d-1",
      created_at: "2026-02-15T10:00:00.000Z",
    },
    {
      id: "d-2",
      masjid_id: "m-2",
      user_id: null,
      donor_name: "Hamba Allah",
      amount: 500000,
      campaign_title: "Renovasi Tempat Wudhu",
      payment_method: "Virtual Account BSI",
      payment_status: "success",
      receipt_url: "#receipt-d-2",
      created_at: "2026-02-16T14:20:00.000Z",
    },
  ],
  moderation_logs: [],
};

function getSqlClient(): NeonQueryFunction<false, false> | undefined {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return undefined;
  if (!sqlClient) sqlClient = neon(connectionString);
  return sqlClient;
}

async function ensurePostgresTable() {
  const sql = getSqlClient();
  if (!sql) {
    throw new Error("DATABASE_URL is required to use the PostgreSQL database.");
  }

  if (!dbInitialization) {
    dbInitialization = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS app_state (
          id TEXT PRIMARY KEY,
          version BIGINT NOT NULL,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        INSERT INTO app_state (id, version, data)
        VALUES ('primary', 1, ${JSON.stringify(SEED_DATA)}::jsonb)
        ON CONFLICT (id) DO NOTHING
      `;
    })();
  }

  try {
    await dbInitialization;
  } catch (error) {
    dbInitialization = null;
    throw error;
  }
}

function readLocalDb(): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2), "utf-8");
    return structuredClone(SEED_DATA);
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw) as Database;
}

function writeLocalDb(db: Database): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export async function readDb(): Promise<Database> {
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL must be configured in production.");
    }
    return readLocalDb();
  }

  const sql = getSqlClient();
  if (!sql) {
    throw new Error("DATABASE_URL is required to use the PostgreSQL database.");
  }
  await ensurePostgresTable();
  const rows = await sql`SELECT version, data FROM app_state WHERE id = 'primary'`;
  const row = rows[0] as { version: number | string; data: Database | string } | undefined;
  if (!row) {
    throw new Error("PostgreSQL app_state row is missing after initialization.");
  }

  const db =
    typeof row.data === "string"
      ? (JSON.parse(row.data) as Database)
      : (row.data as Database);
  versions.set(db, Number(row.version));
  return db;
}

export async function writeDb(db: Database): Promise<void> {
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL must be configured in production.");
    }
    writeLocalDb(db);
    return;
  }

  const sql = getSqlClient();
  if (!sql) {
    throw new Error("DATABASE_URL is required to use the PostgreSQL database.");
  }
  await ensurePostgresTable();
  const expectedVersion = versions.get(db);
  if (expectedVersion === undefined) {
    throw new Error("Cannot persist a database snapshot without its version.");
  }

  const rows = await sql`
    UPDATE app_state
    SET data = ${JSON.stringify(db)}::jsonb,
        version = version + 1,
        updated_at = NOW()
    WHERE id = 'primary' AND version = ${expectedVersion}
    RETURNING version
  `;
  if (rows.length === 0) {
    throw new Error("Database changed during this request; please retry.");
  }
  versions.set(db, Number(rows[0].version));
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
