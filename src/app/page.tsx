"use client";

import React, { useCallback, useEffect, useState } from "react";
import MediaCMS from "@/components/MediaCMS";
import MasjidMapReal from "@/components/MasjidMapReal";
import PrayerTimesWidget from "@/components/PrayerTimesWidget";
import QuranAndDzikir from "@/components/QuranAndDzikir";
import PanduanIbadah from "@/components/PanduanIbadah";
import UbahLogoMasjid from "@/components/UbahLogoMasjid";
import {
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  HeartHandshake,
  Image as ImageIcon,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  PlusCircle,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User as UserIcon,
  UserPlus,
  XCircle,
} from "lucide-react";

type Role = "user" | "admin_masjid" | "super_admin";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  masjid_id: string | null;
}

interface MasjidItem {
  id: string;
  name: string;
  address: string;
  city: string;
  description: string;
  bank_info: string;
  qris_image_url?: string;
  maps_url?: string;
  latitude?: number | null;
  longitude?: number | null;
  status: "pending" | "verified" | "rejected";
}

interface KajianItem {
  id: string;
  masjid_id: string;
  masjid_name: string;
  masjid_city: string;
  title: string;
  ustadz_name: string;
  theme: string;
  date_time: string;
  location_detail: string;
  materi_file_url: string;
  status: "active" | "cancelled" | "moderated";
}

interface PengumumanItem {
  id: string;
  masjid_id: string;
  masjid_name: string;
  title: string;
  content: string;
  published_at: string;
  status: "published" | "hidden";
}

interface DonasiItem {
  id: string;
  masjid_id: string;
  masjid_name: string;
  donor_name: string;
  amount: number;
  campaign_title: string;
  payment_method: string;
  payment_status: "pending" | "waiting_verification" | "success" | "rejected" | "expired";
  expired_at?: string;
  proof_image_url?: string;
  verification_note?: string | null;
  created_at: string;
}

type TabKey =
  | "kajian"
  | "pengumuman"
  | "donasi"
  | "daftar_masjid"
  | "peta_masjid"
  | "quran_dzikir"
  | "panduan_ibadah"
  | "cms_media"
  | "admin_masjid"
  | "super_admin";

export default function HomePage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("kajian");
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [masjidLogo, setMasjidLogo] = useState<string | null>(null);

  useEffect(() => {
    const savedLogo = localStorage.getItem("masjid_logo");
    if (savedLogo) setMasjidLogo(savedLogo);
  }, []);

  const handleLogoUpdated = (newUrl: string) => {
    setMasjidLogo(newUrl);
    localStorage.setItem("masjid_logo", newUrl);
    notify("Logo masjid berhasil diperbarui!");
  };

  // Data states
  const [masjidList, setMasjidList] = useState<MasjidItem[]>([]);
  const [allMasjidList, setAllMasjidList] = useState<MasjidItem[]>([]);
  const [kajianList, setKajianList] = useState<KajianItem[]>([]);
  const [pengumumanList, setPengumumanList] = useState<PengumumanItem[]>([]);
  const [donasiList, setDonasiList] = useState<DonasiItem[]>([]);

  // Filters
  const [filterQ, setFilterQ] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterTheme, setFilterTheme] = useState("");

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerPasswordConfirm, setRegisterPasswordConfirm] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Donasi form
  const [donasiMasjidId, setDonasiMasjidId] = useState("");
  const [donasiName, setDonasiName] = useState("");
  const [donasiAmount, setDonasiAmount] = useState("50000");
  const [donasiCampaign, setDonasiCampaign] = useState("Infaq Operasional Masjid");
  const [donasiMethod, setDonasiMethod] = useState("QRIS");
  const [activeDonation, setActiveDonation] = useState<DonasiItem | null>(null);
  const [proofImageUrl, setProofImageUrl] = useState("");
  const [paymentBankInfo, setPaymentBankInfo] = useState("");
  const [paymentQrisImageUrl, setPaymentQrisImageUrl] = useState("");

  // Onboarding masjid form
  const [regName, setRegName] = useState("");
  const [regCity, setRegCity] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regBank, setRegBank] = useState("");
  const [regMapsUrl, setRegMapsUrl] = useState("");
  const [regLatitude, setRegLatitude] = useState("");
  const [regLongitude, setRegLongitude] = useState("");
  const [regDesc, setRegDesc] = useState("");
  const [regAdminName, setRegAdminName] = useState("");
  const [regAdminEmail, setRegAdminEmail] = useState("");
  const [regAdminPassword, setRegAdminPassword] = useState("");

  // Admin Masjid form
  const [kajianTitle, setKajianTitle] = useState("");
  const [kajianUstadz, setKajianUstadz] = useState("");
  const [kajianTheme, setKajianTheme] = useState("Tafsir");
  const [kajianDate, setKajianDate] = useState("2026-12-25T18:30");
  const [kajianLoc, setKajianLoc] = useState("Ruang Utama");

  const [pengTitle, setPengTitle] = useState("");
  const [pengContent, setPengContent] = useState("");

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadData = useCallback(async () => {
    const [meRes, mRes, mAllRes, kRes, pRes, dRes] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/masjid"),
      fetch("/api/masjid?all=true"),
      fetch(
        `/api/kajian?q=${encodeURIComponent(filterQ)}&city=${encodeURIComponent(
          filterCity
        )}&theme=${encodeURIComponent(filterTheme)}&all=true`
      ),
      fetch("/api/pengumuman"),
      fetch("/api/donasi"),
    ]);

    const meData = await meRes.json();
    const mData = await mRes.json();
    const mAllData = await mAllRes.json();
    const kData = await kRes.json();
    const pData = await pRes.json();
    const dData = await dRes.json();

    setUser(meData.user);
    setMasjidList(mData.masjid ?? []);
    setAllMasjidList(mAllData.masjid ?? []);
    setKajianList(kData.kajian ?? []);
    setPengumumanList(pData.pengumuman ?? []);
    setDonasiList(dData.donasi ?? []);

    if (!donasiMasjidId && mData.masjid?.length > 0) {
      setDonasiMasjidId(mData.masjid[0].id);
    }
  }, [filterQ, filterCity, filterTheme, donasiMasjidId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const adminMasjid =
    user?.role === "admin_masjid" && user.masjid_id
      ? allMasjidList.find((masjid) => masjid.id === user.masjid_id)
      : undefined;

  useEffect(() => {
    if (!adminMasjid) return;
    setPaymentBankInfo(adminMasjid.bank_info ?? "");
    setPaymentQrisImageUrl(adminMasjid.qris_image_url ?? "");
  }, [adminMasjid]);

  const handleLogin = async (email: string, password: string) => {
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal login.");
        return;
      }
      setUser(data.user);
      setAuthMode(null);
      notify(`Berhasil masuk sebagai ${data.user.name} (${data.user.role})`);
      if (data.user.role === "admin_masjid") setActiveTab("admin_masjid");
      if (data.user.role === "super_admin") setActiveTab("super_admin");
      loadData();
    } catch {
      notify("Tidak dapat menghubungi server. Coba lagi beberapa saat.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registerPassword !== registerPasswordConfirm) {
      notify("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Pendaftaran gagal.");
        return;
      }

      setLoginEmail(registerEmail.trim());
      setLoginPassword("");
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");
      setRegisterPasswordConfirm("");
      setAuthMode("login");
      notify("Akun berhasil dibuat. Silakan masuk.");
    } catch {
      notify("Tidak dapat menghubungi server. Coba lagi beberapa saat.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminMasjid) return;

    const res = await fetch("/api/masjid", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: adminMasjid.id,
        bank_info: paymentBankInfo,
        qris_image_url: paymentQrisImageUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Gagal menyimpan pengaturan pembayaran.");
      return;
    }
    notify("Pengaturan rekening dan QRIS berhasil disimpan.");
    loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setActiveTab("kajian");
    notify("Anda telah keluar.");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      notify("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setPasswordSubmitting(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal mengubah kata sandi.");
        return;
      }

      setShowPasswordDialog(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      notify("Kata sandi berhasil diperbarui.");
    } catch {
      notify("Tidak dapat menghubungi server. Coba lagi beberapa saat.");
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/donasi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        masjid_id: donasiMasjidId,
        donor_name: donasiName,
        amount: Number(donasiAmount),
        campaign_title: donasiCampaign,
        payment_method: donasiMethod,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Gagal memproses donasi.");
      return;
    }
    setDonasiName("");
    setActiveDonation(data.donasi);
    setProofImageUrl("");
    notify("Donasi dibuat (pending). Silakan selesaikan pembayaran & konfirmasi.");
    loadData();
  };

  const handleConfirmDonation = async (id: string) => {
    const res = await fetch(`/api/donasi/${id}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proof_image_url: proofImageUrl }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Gagal mengkonfirmasi pembayaran.");
      return;
    }
    setActiveDonation(data.donasi);
    notify("Bukti pembayaran dikirim! Menunggu verifikasi Admin.");
    loadData();
  };

  const handleVerifyDonation = async (
    id: string,
    action: "approve" | "reject"
  ) => {
    const note =
      action === "reject"
        ? window.prompt("Alasan penolakan (opsional):") ?? ""
        : "";
    const res = await fetch(`/api/donasi/${id}/verify`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, note }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Gagal memverifikasi donasi.");
      return;
    }
    notify(
      action === "approve"
        ? "Donasi diverifikasi lunas (success)."
        : "Donasi ditolak."
    );
    loadData();
  };

  const handleRegisterMasjid = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/masjid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: regName,
        city: regCity,
        address: regAddress,
        bank_info: regBank,
        maps_url: regMapsUrl,
        latitude: regLatitude ? Number(regLatitude) : null,
        longitude: regLongitude ? Number(regLongitude) : null,
        description: regDesc,
        admin_name: regAdminName,
        admin_email: regAdminEmail,
        admin_password: regAdminPassword,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Gagal mendaftarkan masjid.");
      return;
    }
    setRegName("");
    setRegCity("");
    setRegAddress("");
    setRegBank("");
    setRegDesc("");
    setRegAdminName("");
    setRegAdminEmail("");
    setRegAdminPassword("");
    notify("Pendaftaran masjid dikirim! Menunggu verifikasi Super Admin.");
    loadData();
  };

  const handleCreateKajian = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/kajian", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: kajianTitle,
        ustadz_name: kajianUstadz,
        theme: kajianTheme,
        date_time: kajianDate,
        location_detail: kajianLoc,
      }),
    });
    if (!res.ok) {
      const d = await res.json();
      notify(d.error || "Gagal membuat kajian.");
      return;
    }
    setKajianTitle("");
    setKajianUstadz("");
    notify("Jadwal kajian berhasil dipublikasikan.");
    loadData();
  };

  const handleCreatePengumuman = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/pengumuman", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: pengTitle, content: pengContent }),
    });
    if (!res.ok) {
      const d = await res.json();
      notify(d.error || "Gagal membuat pengumuman.");
      return;
    }
    setPengTitle("");
    setPengContent("");
    notify("Pengumuman berhasil dipublikasikan.");
    loadData();
  };

  const handleVerifyMasjid = async (id: string, status: "verified" | "rejected") => {
    await fetch("/api/masjid", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    notify(`Status masjid diperbarui menjadi ${status}.`);
    loadData();
  };

  const handleModerateKajian = async (id: string, status: "moderated" | "active") => {
    await fetch("/api/kajian", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, reason: "Moderasi oleh Super Admin" }),
    });
    notify(`Status kajian diperbarui menjadi ${status}.`);
    loadData();
  };

  const activePublicKajian = kajianList.filter((k) => k.status === "active");
  const canViewStats =
    user !== null && (user.role === "admin_masjid" || user.role === "super_admin");
  const totalDonasiTerkumpul = donasiList
    .filter((d) => d.payment_status === "success")
    .reduce((acc, d) => acc + d.amount, 0);
  const activeDonationMasjid = activeDonation
    ? masjidList.find((masjid) => masjid.id === activeDonation.masjid_id)
    : undefined;

  const handleShareKajian = (k: KajianItem) => {
    const text = `Kajian: ${k.title}\nPemateri: ${k.ustadz_name}\nMasjid: ${k.masjid_name} (${k.masjid_city})\nWaktu: ${new Date(k.date_time).toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" })}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      notify("Info kajian berhasil disalin ke clipboard!");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9f7]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-[#022c22]/95 backdrop-blur-md text-white shadow-lg border-b border-[#d4af37]/20">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="animate-logo-pulse w-10 h-10 rounded-xl bg-gradient-to-tr from-[#b5952f] to-[#f3e5ab] flex items-center justify-center text-[#022c22] shadow-lg overflow-hidden">
              {masjidLogo ? (
                <img
                  src={masjidLogo}
                  alt="Logo Masjid"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div>
              <h1 className="font-serif-luxury text-xl font-semibold tracking-wide text-[#f3e5ab]">
                SiMasjid <span className="text-white">&amp;</span> Kajian
              </h1>
              <p className="text-[10px] uppercase tracking-[0.18em] text-emerald-200/80">
                Portal Masjid &amp; Kajian Terverifikasi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 bg-emerald-900/60 px-3 py-1.5 rounded-lg text-sm">
                <UserIcon className="w-4 h-4 text-emerald-300" />
                <span>
                  {user.name}{" "}
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-700 text-emerald-100 ml-1">
                    {user.role}
                  </span>
                </span>
                <button
                  onClick={() => setShowPasswordDialog(true)}
                  className="ml-1 text-emerald-200 hover:text-white text-xs"
                >
                  Ubah Kata Sandi
                </button>
                <button
                  onClick={handleLogout}
                  className="ml-2 text-emerald-200 hover:text-white flex items-center gap-1 text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" /> Keluar
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAuthMode("login")}
                  className="bg-white text-emerald-800 hover:bg-emerald-50 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition"
                >
                  <LogIn className="w-4 h-4" /> Masuk
                </button>
                <button
                  onClick={() => setAuthMode("register")}
                  className="bg-amber-400 text-emerald-950 hover:bg-amber-300 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition"
                >
                  <UserPlus className="w-4 h-4" /> Daftar
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="bg-emerald-900/50 border-t border-emerald-700/60">
          <div className="max-w-6xl mx-auto px-4 flex flex-wrap gap-1 py-2">
            <TabButton
              active={activeTab === "kajian"}
              onClick={() => setActiveTab("kajian")}
              icon={<Calendar className="w-4 h-4" />}
              label="Jadwal Kajian"
            />
            <TabButton
              active={activeTab === "pengumuman"}
              onClick={() => setActiveTab("pengumuman")}
              icon={<Megaphone className="w-4 h-4" />}
              label="Pengumuman"
            />
            <TabButton
              active={activeTab === "donasi"}
              onClick={() => setActiveTab("donasi")}
              icon={<HeartHandshake className="w-4 h-4" />}
              label="Donasi Online"
            />
            {canViewStats && (
              <TabButton
                active={activeTab === "daftar_masjid"}
                onClick={() => setActiveTab("daftar_masjid")}
                icon={<PlusCircle className="w-4 h-4" />}
                label="Daftarkan Masjid"
              />
            )}
            <TabButton
              active={activeTab === "peta_masjid"}
              onClick={() => setActiveTab("peta_masjid")}
              icon={<MapPin className="w-4 h-4" />}
              label="Peta Masjid"
            />
            <TabButton
              active={activeTab === "quran_dzikir"}
              onClick={() => setActiveTab("quran_dzikir")}
              icon={<BookOpen className="w-4 h-4" />}
              label="Al-Qur'an & Dzikir"
            />
            <TabButton
              active={activeTab === "panduan_ibadah"}
              onClick={() => setActiveTab("panduan_ibadah")}
              icon={<BookOpen className="w-4 h-4" />}
              label="Panduan Ibadah"
            />
            {canViewStats && (
              <TabButton
                active={activeTab === "cms_media"}
                onClick={() => setActiveTab("cms_media")}
                icon={<ImageIcon className="w-4 h-4" />}
                label="CMS Media"
              />
            )}
            {canViewStats && (
              <TabButton
                active={activeTab === "admin_masjid"}
                onClick={() => setActiveTab("admin_masjid")}
                icon={<Building2 className="w-4 h-4" />}
                label="Dashboard Admin Masjid"
              />
            )}
            {user?.role === "super_admin" && (
              <TabButton
                active={activeTab === "super_admin"}
                onClick={() => setActiveTab("super_admin")}
                icon={<ShieldCheck className="w-4 h-4" />}
                label="Dashboard Super Admin"
              />
            )}
          </div>
        </nav>
      </header>

      {/* Floating Toast Notification */}
      {feedback && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-emerald-950 text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-700/60 flex items-center gap-3 animate-fade-in-up">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-sm font-medium">{feedback}</p>
        </div>
      )}

      {/* Main Content */}
      {/* Hero Banner */}
      <section className="bg-emerald-animated relative overflow-hidden text-white border-b border-[#d4af37]/20">
        {/* Marquee Pengumuman Berjalan */}
        <div className="bg-[#d4af37]/15 border-b border-[#d4af37]/30 overflow-hidden py-2 relative z-10">
          <p className="animate-marquee text-xs font-medium text-[#f3e5ab] tracking-wide">
            ✦ Kajian Rutin Ba&apos;da Maghrib setiap Sabtu di Masjid Al-Ikhlas &nbsp;&nbsp;•&nbsp;&nbsp; Laporan Donasi Bulan Ini Telah Diperbarui &nbsp;&nbsp;•&nbsp;&nbsp; Mari Makmurkan Masjid dengan Ilmu &amp; Amal Jariyah ✦
          </p>
        </div>
        <div className="absolute inset-0 bg-islamic-pattern opacity-40 pointer-events-none" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#d4af37]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-14 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div
              className={
                canViewStats
                  ? "lg:col-span-7 space-y-4"
                  : "lg:col-span-12 text-center max-w-3xl mx-auto space-y-4"
              }
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-[#d4af37]/30 text-[#e5c985] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                Pusat Ilmu, Silaturahmi &amp; Transparansi Umat
              </div>
              <h2 className="font-serif-luxury text-3xl md:text-5xl font-semibold tracking-tight leading-tight">
                Temukan Kajian Berkah di{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] to-[#d4af37]">
                  Masjid Pilihan
                </span>{" "}
                Anda
              </h2>
              <p
                className={`text-sm md:text-base text-emerald-100/85 leading-relaxed font-light ${
                  canViewStats ? "max-w-xl" : "max-w-2xl mx-auto"
                }`}
              >
                Akses jadwal kajian terverifikasi, unduh materi eksklusif dari para asatidz, dan salurkan donasi masjid dengan laporan yang amanah.
              </p>
              <div
                className={`flex flex-wrap gap-3 pt-1 ${
                  canViewStats ? "" : "justify-center"
                }`}
              >
                <button
                  onClick={() => setActiveTab("kajian")}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#c5a059] to-[#e5c985] hover:brightness-110 text-[#022c22] font-bold text-sm transition shadow-lg flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" /> Jelajahi Kajian
                </button>
                <button
                  onClick={() => setActiveTab("donasi")}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition flex items-center gap-2"
                >
                  <HeartHandshake className="w-4 h-4 text-[#e5c985]" /> Salurkan Donasi
                </button>
              </div>
            </div>

            {canViewStats && (
              <div className="lg:col-span-5 grid grid-cols-3 lg:grid-cols-1 gap-3">
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold">{masjidList.length}</p>
                  <p className="text-xs text-emerald-200/80">Masjid Terverifikasi</p>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <p className="text-2xl font-extrabold">{activePublicKajian.length}</p>
                  <p className="text-xs text-emerald-200/80">Kajian Aktif</p>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <p className="text-lg md:text-xl font-extrabold">
                    Rp {totalDonasiTerkumpul.toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-emerald-200/80">Donasi Terkumpul</p>
                </div>
              </div>
            </div>
            )}
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto w-full px-4 py-8 flex-1">
        <PrayerTimesWidget />
        {/* TAB 1: JADWAL KAJIAN */}
        {activeTab === "kajian" && (
          <section className="space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Cari judul, ustaz, atau masjid..."
                  value={filterQ}
                  onChange={(e) => setFilterQ(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Filter kota (mis. Jakarta, Bandung)"
                value={filterCity}
                onChange={(e) => setFilterCity(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <select
                value={filterTheme}
                onChange={(e) => setFilterTheme(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">Semua Tema</option>
                <option value="Tafsir">Tafsir</option>
                <option value="Fiqih">Fiqih</option>
                <option value="Sirah">Sirah</option>
                <option value="Akhlak">Akhlak</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 mr-1">Tema Cepat:</span>
              {["", "Tafsir", "Fiqih", "Sirah", "Akhlak"].map((theme) => (
                <button
                  key={theme || "all"}
                  type="button"
                  onClick={() => setFilterTheme(theme)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    filterTheme === theme
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-emerald-400 hover:text-emerald-700"
                  }`}
                >
                  {theme || "Semua Tema"}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activePublicKajian.map((k) => (
                <div
                  key={k.id}
                  className="group bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col justify-between gap-4 animate-fade-in-up"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                        {k.theme}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {k.masjid_city}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                      {k.title}
                    </h3>
                    <p className="text-sm text-emerald-700 font-semibold mt-1">
                      {k.ustadz_name}
                    </p>
                    <div className="mt-3.5 text-xs text-slate-600 space-y-1.5 bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="flex items-start gap-2">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                        <span>
                          <strong className="text-slate-700">{k.masjid_name}</strong> ({k.location_detail})
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {new Date(k.date_time).toLocaleString("id-ID", {
                            dateStyle: "full",
                            timeStyle: "short",
                          })}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={k.materi_file_url}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 rounded-xl transition"
                    >
                      <Download className="w-3.5 h-3.5" /> Unduh Materi
                    </a>
                    <div className="flex items-center gap-2">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${k.masjid_name} ${k.masjid_city}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064e3b] hover:text-[#b5952f] bg-[#d4af37]/10 hover:bg-[#d4af37]/20 px-3 py-2 rounded-xl transition"
                      >
                        <MapPin className="w-3.5 h-3.5" /> Google Maps
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `*Info Kajian*\nJudul: ${k.title}\nPemateri: ${k.ustadz_name}\nMasjid: ${k.masjid_name} (${k.masjid_city})\nWaktu: ${new Date(k.date_time).toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" })}\nLokasi: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${k.masjid_name} ${k.masjid_city}`)}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl transition"
                      >
                        WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => handleShareKajian(k)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Bagikan
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {activePublicKajian.length === 0 && (
                <p className="text-sm text-slate-500 col-span-2 text-center py-8">
                  Tidak ada jadwal kajian yang sesuai filter.
                </p>
              )}
            </div>
          </section>
        )}

        {/* TAB 2: PENGUMUMAN */}
        {activeTab === "pengumuman" && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold">Pengumuman Resmi Masjid</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pengumumanList.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
                >
                  <p className="text-xs font-semibold text-emerald-700 mb-1">
                    {p.masjid_name}
                  </p>
                  <h3 className="font-bold text-slate-900">{p.title}</h3>
                  <p className="text-sm text-slate-600 mt-2">{p.content}</p>
                  <p className="text-xs text-slate-400 mt-3">
                    Diterbitkan:{" "}
                    {new Date(p.published_at).toLocaleDateString("id-ID")}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: DONASI ONLINE */}
        {activeTab === "donasi" && (
          <section
            className={
              canViewStats
                ? "grid grid-cols-1 lg:grid-cols-2 gap-6"
                : "max-w-2xl mx-auto"
            }
          >
            <form
              onSubmit={handleDonate}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-emerald-700" /> Salurkan Donasi
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pilih Masjid Terverifikasi
                </label>
                <select
                  value={donasiMasjidId}
                  onChange={(e) => setDonasiMasjidId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  required
                >
                  {masjidList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Donatur (kosongkan untuk Hamba Allah)
                </label>
                <input
                  type="text"
                  value={donasiName}
                  onChange={(e) => setDonasiName(e.target.value)}
                  placeholder="Hamba Allah"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Program / Keperluan
                </label>
                <input
                  type="text"
                  value={donasiCampaign}
                  onChange={(e) => setDonasiCampaign(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Pilih Nominal Cepat
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[25000, 50000, 100000, 500000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDonasiAmount(String(amt))}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition ${
                        donasiAmount === String(amt)
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400"
                      }`}
                    >
                      Rp {(amt / 1000).toLocaleString("id-ID")}rb
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={donasiAmount}
                    onChange={(e) => setDonasiAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Metode Pembayaran
                  </label>
                  <select
                    value={donasiMethod}
                    onChange={(e) => setDonasiMethod(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="QRIS">QRIS</option>
                    <option value="Transfer Bank">Transfer Bank</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-sm transition"
              >
                Buat Transaksi Donasi
              </button>

              {activeDonation && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-950">
                      Status Pembayaran Anda
                    </span>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                        activeDonation.payment_status === "success"
                          ? "bg-emerald-100 text-emerald-800"
                          : activeDonation.payment_status === "waiting_verification"
                            ? "bg-blue-100 text-blue-800"
                            : activeDonation.payment_status === "rejected" ||
                                activeDonation.payment_status === "expired"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {activeDonation.payment_status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    Nominal:{" "}
                    <strong className="text-emerald-800">
                      Rp {activeDonation.amount.toLocaleString("id-ID")}
                    </strong>{" "}
                    • Metode: <strong>{activeDonation.payment_method}</strong>
                  </p>

                  {(activeDonation.payment_status === "pending" ||
                    activeDonation.payment_status === "rejected") && (
                    <div className="rounded-lg border border-emerald-200 bg-white p-3 space-y-2">
                      {activeDonation.payment_method === "QRIS" ? (
                        activeDonationMasjid?.qris_image_url ? (
                          <div className="text-center space-y-2">
                            <p className="text-xs font-semibold text-slate-700">
                              Pindai QRIS {activeDonationMasjid.name}
                            </p>
                            <img
                              src={activeDonationMasjid.qris_image_url}
                              alt={`Kode QRIS ${activeDonationMasjid.name}`}
                              className="mx-auto w-56 max-w-full rounded-lg border border-slate-200"
                            />
                            <p className="text-xs text-slate-500">
                              Masukkan nominal donasi sesuai jumlah di atas jika diminta.
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-amber-800">
                            QRIS belum tersedia untuk masjid ini. Silakan pilih Transfer Bank
                            atau hubungi pengurus masjid.
                          </p>
                        )
                      ) : (
                        <div>
                          <p className="text-xs font-semibold text-slate-700">
                            Transfer ke rekening masjid
                          </p>
                          <p className="mt-1 text-sm font-medium text-emerald-900">
                            {activeDonationMasjid?.bank_info ||
                              "Informasi rekening belum diatur. Silakan hubungi pengurus masjid."}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Cantumkan nama/program donasi pada berita transfer jika tersedia.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {(activeDonation.payment_status === "pending" ||
                    activeDonation.payment_status === "rejected") && (
                    <div className="space-y-2.5 pt-1">
                      {activeDonation.payment_status === "rejected" && (
                        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2">
                          Pembayaran ditolak
                          {activeDonation.verification_note
                            ? `: ${activeDonation.verification_note}`
                            : "."}{" "}
                          Silakan unggah ulang bukti transfer.
                        </p>
                      )}
                      {activeDonation.expired_at && (
                        <p className="text-xs text-slate-500">
                          Batas waktu:{" "}
                          {new Date(activeDonation.expired_at).toLocaleString("id-ID")}
                        </p>
                      )}
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Upload Bukti Transfer (JPG/PNG)
                        </label>
                        <input
                          type="file"
                          accept="image/png,image/jpeg"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              setProofImageUrl(String(reader.result ?? ""));
                            };
                            reader.readAsDataURL(file);
                          }}
                          className="w-full text-xs text-slate-600"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleConfirmDonation(activeDonation.id)}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-emerald-950 font-semibold py-2 rounded-lg text-xs transition"
                      >
                        Konfirmasi Sudah Bayar
                      </button>
                    </div>
                  )}

                  {activeDonation.payment_status === "waiting_verification" && (
                    <p className="text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-lg p-2.5">
                      Bukti pembayaran sudah diterima. Menunggu verifikasi Admin Masjid.
                    </p>
                  )}

                  {activeDonation.payment_status === "success" && (
                    <div className="space-y-2">
                      <p className="text-xs text-emerald-800 bg-emerald-100/80 border border-emerald-200 rounded-lg p-2.5 font-medium">
                        Pembayaran Terverifikasi / Lunas. Jazakumullahu khairan!
                      </p>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-semibold py-2 rounded-lg text-xs transition"
                      >
                        Unduh / Cetak E-Receipt
                      </button>
                    </div>
                  )}
                </div>
              )}
            </form>

            {canViewStats && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold mb-4">Transparansi Donasi Terbaru</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {donasiList.map((d) => (
                    <div
                      key={d.id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{d.donor_name}</p>
                        <p className="text-xs text-slate-600">
                          {d.masjid_name} • {d.campaign_title}
                        </p>
                        <p className="text-xs text-slate-400">{d.payment_method}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-bold text-emerald-700">
                          Rp {d.amount.toLocaleString("id-ID")}
                        </p>
                        <span
                          className={`inline-block text-[11px] px-2 py-0.5 rounded font-semibold ${
                            d.payment_status === "success"
                              ? "bg-emerald-100 text-emerald-800"
                              : d.payment_status === "waiting_verification"
                                ? "bg-blue-100 text-blue-800"
                                : d.payment_status === "rejected" ||
                                    d.payment_status === "expired"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {d.payment_status}
                        </span>
                        {d.payment_status === "waiting_verification" && (
                          <div className="flex flex-wrap justify-end gap-1.5 pt-1">
                            {d.proof_image_url && (
                              <a
                                href={d.proof_image_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium"
                              >
                                Lihat Bukti
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleVerifyDonation(d.id, "approve")}
                              className="text-[11px] px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                            >
                              Verifikasi / Lunas
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVerifyDonation(d.id, "reject")}
                              className="text-[11px] px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-medium"
                            >
                              Tolak
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB 4: DAFTARKAN MASJID */}
        {activeTab === "daftar_masjid" && canViewStats && (
          <section className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold mb-1">Onboarding Pendaftaran Masjid</h2>
            <p className="text-xs text-slate-500 mb-4">
              Pengajuan akan berstatus <strong>pending</strong> hingga diverifikasi oleh Super Admin.
            </p>
            <form onSubmit={handleRegisterMasjid} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Nama Masjid"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Kota / Kabupaten"
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <input
                type="text"
                placeholder="Alamat Lengkap"
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <input
                type="text"
                placeholder="Info Rekening Donasi (Bank & No. Rekening)"
                value={regBank}
                onChange={(e) => setRegBank(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <textarea
                placeholder="Deskripsi singkat masjid"
                value={regDesc}
                onChange={(e) => setRegDesc(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                rows={2}
              />
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <input
                  type="url"
                  placeholder="Link Google Maps (contoh: https://maps.app.goo.gl/...)"
                  value={regMapsUrl}
                  onChange={(e) => setRegMapsUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="any"
                    placeholder="Latitude (opsional, misal: -6.2088)"
                    value={regLatitude}
                    onChange={(e) => setRegLatitude(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    step="any"
                    placeholder="Longitude (opsional, misal: 106.8456)"
                    value={regLongitude}
                    onChange={(e) => setRegLongitude(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Tempel link Google Maps masjid atau isi koordinat Latitude &amp; Longitude.
                </p>
                {regLatitude && regLongitude && (
                  <div className="w-full h-44 rounded-xl overflow-hidden border border-amber-500/30">
                    <iframe
                      title="Preview Peta Masjid"
                      src={`https://maps.google.com/maps?q=${regLatitude},${regLongitude}&z=15&output=embed`}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}
                {regMapsUrl && (
                  <a
                    href={regMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-medium text-amber-400 hover:bg-emerald-800"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Cek di Google Maps</span>
                  </a>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  placeholder="Nama Pengurus / Admin"
                  value={regAdminName}
                  onChange={(e) => setRegAdminName(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="email"
                  placeholder="Email Admin Masjid"
                  value={regAdminEmail}
                  onChange={(e) => setRegAdminEmail(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="password"
                  placeholder="Kata sandi Admin (minimal 8 karakter)"
                  autoComplete="new-password"
                  value={regAdminPassword}
                  onChange={(e) => setRegAdminPassword(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm md:col-span-2"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-sm"
              >
                Ajukan Pendaftaran Masjid
              </button>
            </form>
          </section>
        )}

        {/* TAB 5: DASHBOARD ADMIN MASJID */}
        {activeTab === "admin_masjid" && canViewStats && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-2 max-w-md">
              <UbahLogoMasjid
                currentLogoUrl={masjidLogo || undefined}
                masjidName={user.name}
                onSaved={handleLogoUpdated}
              />
            </div>
            {user?.role === "admin_masjid" && adminMasjid && (
              <form
                onSubmit={handleSavePaymentSettings}
                className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3"
              >
                <h2 className="text-lg font-bold">Pengaturan Pembayaran Donasi</h2>
                <p className="text-xs text-slate-500">
                  Informasi ini ditampilkan kepada donatur untuk {adminMasjid.name}.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bank dan nomor rekening
                  </label>
                  <textarea
                    value={paymentBankInfo}
                    onChange={(e) => setPaymentBankInfo(e.target.value)}
                    placeholder="Contoh: BSI 1234567890 a.n. DKM Masjid"
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Gambar kode QRIS resmi (PNG/JPG/WebP, maks. 2 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      if (!file) return;
                      if (
                        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
                        file.size > 2 * 1024 * 1024
                      ) {
                        notify("Pilih gambar PNG, JPG, atau WebP maksimal 2 MB.");
                        e.currentTarget.value = "";
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () =>
                        setPaymentQrisImageUrl(String(reader.result ?? ""));
                      reader.onerror = () =>
                        notify("Gagal membaca file gambar QRIS.");
                      reader.readAsDataURL(file);
                    }}
                    className="w-full text-xs text-slate-600"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Unggah gambar QRIS resmi masjid. Jangan gunakan gambar QR buatan atau milik pihak lain.
                  </p>
                  {paymentQrisImageUrl && (
                    <div className="mt-3 flex items-start gap-3">
                      <img
                        src={paymentQrisImageUrl}
                        alt="Pratinjau QRIS masjid"
                        className="w-40 rounded-lg border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => setPaymentQrisImageUrl("")}
                        className="text-xs text-red-700 hover:underline"
                      >
                        Hapus QRIS
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-2 rounded-lg text-sm"
                >
                  Simpan Pengaturan Pembayaran
                </button>
              </form>
            )}
            <form
              onSubmit={handleCreateKajian}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700" /> Buat Jadwal Kajian
              </h2>
              <input
                type="text"
                placeholder="Judul Kajian"
                value={kajianTitle}
                onChange={(e) => setKajianTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <input
                type="text"
                placeholder="Nama Ustaz / Pemateri"
                value={kajianUstadz}
                onChange={(e) => setKajianUstadz(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Pilih Nominal Cepat
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[25000, 50000, 100000, 500000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDonasiAmount(String(amt))}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition ${
                        donasiAmount === String(amt)
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400"
                      }`}
                    >
                      Rp {(amt / 1000).toLocaleString("id-ID")}rb
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Tema (Tafsir/Fiqih/Sirah)"
                  value={kajianTheme}
                  onChange={(e) => setKajianTheme(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  type="datetime-local"
                  value={kajianDate}
                  onChange={(e) => setKajianDate(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Detail Lokasi (mis. Ruang Utama)"
                value={kajianLoc}
                onChange={(e) => setKajianLoc(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 rounded-lg text-sm"
              >
                Publikasikan Kajian
              </button>
            </form>

            <form
              onSubmit={handleCreatePengumuman}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-emerald-700" /> Buat Pengumuman Masjid
              </h2>
              <input
                type="text"
                placeholder="Judul Pengumuman"
                value={pengTitle}
                onChange={(e) => setPengTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <textarea
                placeholder="Isi pengumuman untuk jamaah..."
                value={pengContent}
                onChange={(e) => setPengContent(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <button
                type="submit"
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 rounded-lg text-sm"
              >
                Terbitkan Pengumuman
              </button>
            </form>
          </section>
        )}

        {/* TAB 6: DASHBOARD SUPER ADMIN */}
        {activeTab === "super_admin" && user?.role === "super_admin" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">Total Masjid</p>
                <p className="text-2xl font-bold">{allMasjidList.length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">Total Kajian</p>
                <p className="text-2xl font-bold">{kajianList.length}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">Total Donasi Tercatat</p>
                <p className="text-2xl font-bold text-emerald-700">
                  Rp{" "}
                  {donasiList
                    .reduce((acc, d) => acc + d.amount, 0)
                    .toLocaleString("id-ID")}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold mb-4">Verifikasi Pendaftaran Masjid</h3>
              <div className="space-y-3">
                {allMasjidList.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {m.name}{" "}
                        <span className="text-xs font-normal text-slate-500">
                          ({m.city})
                        </span>
                      </p>
                      <p className="text-xs text-slate-600">{m.address}</p>
                      <p className="text-xs text-slate-500">Rekening: {m.bank_info}</p>
                      {m.latitude && m.longitude && (
                        <div className="mt-2 w-full h-44 rounded-xl overflow-hidden border border-amber-500/30">
                          <iframe
                            title={`Peta ${m.name}`}
                            src={`https://maps.google.com/maps?q=${m.latitude},${m.longitude}&z=15&output=embed`}
                            className="w-full h-full border-0"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                          />
                        </div>
                      )}
                      {m.maps_url && (
                        <a
                          href={m.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-900 px-3 py-1.5 text-xs font-medium text-amber-400 hover:bg-emerald-800"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Buka di Google Maps</span>
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          m.status === "verified"
                            ? "bg-emerald-100 text-emerald-800"
                            : m.status === "pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {m.status}
                      </span>
                      {m.status !== "verified" && (
                        <button
                          onClick={() => handleVerifyMasjid(m.id, "verified")}
                          className="text-xs bg-emerald-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Setujui
                        </button>
                      )}
                      {m.status !== "rejected" && (
                        <button
                          onClick={() => handleVerifyMasjid(m.id, "rejected")}
                          className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Tolak
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold mb-4">Moderasi Konten Kajian</h3>
              <div className="space-y-2">
                {kajianList.map((k) => (
                  <div
                    key={k.id}
                    className="p-3 rounded-lg border border-slate-200 flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-semibold">{k.title}</p>
                      <p className="text-xs text-slate-500">
                        {k.masjid_name} • {k.ustadz_name} • Status: {k.status}
                      </p>
                    </div>
                    {k.status === "active" ? (
                      <button
                        onClick={() => handleModerateKajian(k.id, "moderated")}
                        className="text-xs bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded-lg font-semibold"
                      >
                        Take Down
                      </button>
                    ) : (
                      <button
                        onClick={() => handleModerateKajian(k.id, "active")}
                        className="text-xs bg-emerald-100 text-emerald-700 hover:bg-emerald-200 px-3 py-1.5 rounded-lg font-semibold"
                      >
                        Pulihkan
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        {/* TAB: PETA MASJID */}
        {activeTab === "peta_masjid" && <MasjidMapReal />}

        {/* TAB: AL-QUR'AN & DZIKIR */}
        {activeTab === "quran_dzikir" && <QuranAndDzikir />}

        {/* TAB: PANDUAN IBADAH */}
        {activeTab === "panduan_ibadah" && <PanduanIbadah />}

        {/* TAB: CMS MEDIA */}
        {activeTab === "cms_media" && canViewStats && user && (
          <MediaCMS
            masjids={allMasjidList}
            role={user.role === "admin_masjid" ? "admin_masjid" : "super_admin"}
            userMasjidId={user.masjid_id}
            onSaved={loadData}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-emerald-950 text-emerald-100/80 border-t border-emerald-800/60 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-amber-400" />
            <span className="font-bold text-white text-sm">SiMasjid &amp; Kajian</span>
            <span className="text-emerald-300/60">•</span>
            <span>Platform Dakwah &amp; Transparansi Masjid</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => setActiveTab("kajian")} className="hover:text-white transition">
              Jadwal Kajian
            </button>
            <button onClick={() => setActiveTab("pengumuman")} className="hover:text-white transition">
              Pengumuman
            </button>
            <button onClick={() => setActiveTab("donasi")} className="hover:text-white transition">
              Donasi Online
            </button>
            {canViewStats && (
              <button onClick={() => setActiveTab("daftar_masjid")} className="hover:text-white transition">
                Daftarkan Masjid
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Authentication Modal */}
      {authMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {authMode === "login" ? "Masuk ke SiMasjid" : "Daftar Akun Jamaah"}
              </h2>
              <button
                onClick={() => setAuthMode(null)}
                className="text-slate-400 hover:text-slate-700 text-sm"
              >
                Tutup
              </button>
            </div>
            <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                aria-pressed={authMode === "login"}
                className={`rounded-md py-2 text-sm font-semibold ${
                  authMode === "login"
                    ? "bg-white text-emerald-800 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                aria-pressed={authMode === "register"}
                className={`rounded-md py-2 text-sm font-semibold ${
                  authMode === "register"
                    ? "bg-white text-emerald-800 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Daftar
              </button>
            </div>
            {authMode === "login" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLogin(loginEmail, loginPassword);
                }}
                className="space-y-3"
              >
                <input
                  type="email"
                  placeholder="Email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="password"
                  placeholder="Kata sandi"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-50"
                >
                  {authSubmitting ? "Memproses..." : "Masuk"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <input
                  type="text"
                  placeholder="Nama lengkap"
                  autoComplete="name"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  maxLength={100}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  autoComplete="email"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="password"
                  placeholder="Kata sandi (minimal 8 karakter)"
                  autoComplete="new-password"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="password"
                  placeholder="Ulangi kata sandi"
                  autoComplete="new-password"
                  value={registerPasswordConfirm}
                  onChange={(e) => setRegisterPasswordConfirm(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
                <p className="text-xs text-slate-500">
                  Pendaftaran umum hanya membuat akun Jamaah. Hak Admin tidak dapat dipilih.
                </p>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-50"
                >
                  {authSubmitting ? "Memproses..." : "Daftar"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      {showPasswordDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Ubah Kata Sandi</h2>
              <button
                type="button"
                onClick={() => setShowPasswordDialog(false)}
                className="text-slate-400 hover:text-slate-700 text-sm"
              >
                Tutup
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-3">
              <input
                type="password"
                placeholder="Kata sandi saat ini"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <input
                type="password"
                placeholder="Kata sandi baru (minimal 8 karakter)"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                maxLength={128}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <input
                type="password"
                placeholder="Ulangi kata sandi baru"
                autoComplete="new-password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                minLength={8}
                maxLength={128}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <button
                type="submit"
                disabled={passwordSubmitting}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-50"
              >
                {passwordSubmitting ? "Menyimpan..." : "Simpan Kata Sandi"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
        active
          ? "bg-white text-emerald-900 shadow-sm"
          : "text-emerald-100 hover:bg-emerald-800"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
