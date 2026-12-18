export type UserRole = "user" | "admin_masjid" | "super_admin";
export type MasjidStatus = "pending" | "verified" | "rejected";
export type KajianStatus = "active" | "cancelled" | "moderated";
export type PengumumanStatus = "published" | "hidden";
export type PaymentStatus =
  | "pending"
  | "waiting_verification"
  | "success"
  | "rejected"
  | "expired";
export type TargetType = "kajian" | "pengumuman" | "masjid";

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  masjid_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Masjid {
  id: string;
  name: string;
  address: string;
  city: string;
  description: string;
  logo_url: string;
  bank_info: string;
  qris_image_url?: string;
  status: MasjidStatus;
  verified_by: string | null;
  maps_url?: string;
  latitude?: number | null;
  longitude?: number | null;
  created_at: string;
}

export interface Kajian {
  id: string;
  masjid_id: string;
  title: string;
  ustadz_name: string;
  theme: string;
  date_time: string;
  location_detail: string;
  poster_url: string;
  materi_file_url: string;
  status: KajianStatus;
  created_at: string;
}

export interface Pengumuman {
  id: string;
  masjid_id: string;
  title: string;
  content: string;
  published_at: string;
  status: PengumumanStatus;
}

export interface Donasi {
  id: string;
  masjid_id: string;
  user_id: string | null;
  donor_name: string;
  amount: number;
  campaign_title: string;
  payment_method: string;
  payment_status: PaymentStatus;
  receipt_url: string;
  expired_at?: string;
  proof_image_url?: string;
  verified_by?: string | null;
  verified_at?: string | null;
  verification_note?: string | null;
  created_at: string;
}

export interface ModerationLog {
  id: string;
  admin_id: string;
  target_type: TargetType;
  target_id: string;
  action: string;
  reason: string;
  created_at: string;
}

export interface Database {
  users: User[];
  masjid: Masjid[];
  kajian: Kajian[];
  pengumuman: Pengumuman[];
  donasi: Donasi[];
  moderation_logs: ModerationLog[];
}
