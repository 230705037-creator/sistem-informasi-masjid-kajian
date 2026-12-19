"use client";

import React, { useRef, useState } from "react";
import {
  Check,
  Copy,
  Image as ImageIcon,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

type Role = "admin_masjid" | "super_admin";

interface MasjidItem {
  id: string;
  name: string;
  qris_image_url?: string;
}

interface MediaCMSProps {
  masjids: MasjidItem[];
  role: Role;
  userMasjidId: string | null;
  onSaved: () => Promise<void>;
}

type MediaCategory =
  | "POSTER_KAJIAN"
  | "GALERI_MASJID"
  | "BANNER_DONASI"
  | "LOGO_MASJID";

interface MediaItem {
  id: number;
  title: string;
  category: MediaCategory;
  fileUrl: string;
  sizeBytes: number;
}

const CATEGORIES: { value: MediaCategory; label: string }[] = [
  { value: "POSTER_KAJIAN", label: "Poster Kajian" },
  { value: "GALERI_MASJID", label: "Galeri Masjid" },
  { value: "BANNER_DONASI", label: "Banner Donasi" },
  { value: "LOGO_MASJID", label: "Logo Masjid" },
];

export default function MediaCMS({
  masjids,
  role,
  userMasjidId,
  onSaved,
}: MediaCMSProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const qrisInputRef = useRef<HTMLInputElement | null>(null);
  const editableMasjids =
    role === "admin_masjid"
      ? masjids.filter((masjid) => masjid.id === userMasjidId)
      : masjids;
  const [selectedMasjidId, setSelectedMasjidId] = useState("");
  const [qrisImageUrl, setQrisImageUrl] = useState("");
  const [savingQris, setSavingQris] = useState(false);
  const [qrisError, setQrisError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<MediaCategory>("POSTER_KAJIAN");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filterCat, setFilterCat] = useState<"ALL" | MediaCategory>("ALL");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);

  const [mediaList, setMediaList] = useState<MediaItem[]>([
    {
      id: 1,
      title: "Poster Kajian Subuh Ahad",
      category: "POSTER_KAJIAN",
      fileUrl:
        "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80",
      sizeBytes: 245000,
    },
    {
      id: 2,
      title: "Suasana Ruang Utama Masjid",
      category: "GALERI_MASJID",
      fileUrl:
        "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=600&q=80",
      sizeBytes: 382000,
    },
  ]);

  const selectedMasjid = editableMasjids.find(
    (masjid) => masjid.id === selectedMasjidId
  );

  React.useEffect(() => {
    if (!editableMasjids.some((masjid) => masjid.id === selectedMasjidId)) {
      setSelectedMasjidId(editableMasjids[0]?.id ?? "");
    }
  }, [editableMasjids, selectedMasjidId]);

  React.useEffect(() => {
    setQrisImageUrl(selectedMasjid?.qris_image_url ?? "");
    setQrisError(null);
  }, [selectedMasjid]);

  const handleQrisFilePick = (file?: File) => {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setQrisError("Pilih gambar PNG, JPG, atau WebP maksimal 2 MB.");
      if (qrisInputRef.current) qrisInputRef.current.value = "";
      return;
    }

    setQrisError(null);
    const reader = new FileReader();
    reader.onload = () => setQrisImageUrl(String(reader.result ?? ""));
    reader.onerror = () => setQrisError("Gagal membaca file gambar QRIS.");
    reader.readAsDataURL(file);
  };

  const handleSaveQris = async () => {
    if (!selectedMasjid) return;
    setSavingQris(true);
    setQrisError(null);
    try {
      const response = await fetch("/api/masjid", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedMasjid.id,
          qris_image_url: qrisImageUrl,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setQrisError(data.error || "Gagal menyimpan gambar QRIS.");
        return;
      }
      await onSaved();
    } catch {
      setQrisError("Terjadi kesalahan saat menyimpan gambar QRIS.");
    } finally {
      setSavingQris(false);
    }
  };

  const handleFilePick = (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Format harus JPG, PNG, atau WEBP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 5 MB");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ""));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !previewUrl) return;

    setUploading(true);
    try {
      const newItem: MediaItem = {
        id: Date.now(),
        title: title || selectedFile.name,
        category,
        fileUrl: previewUrl,
        sizeBytes: selectedFile.size,
      };
      setMediaList((prev) => [newItem, ...prev]);
      setTitle("");
      setSelectedFile(null);
      setPreviewUrl(null);
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = (item: MediaItem) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(item.fileUrl);
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = (id: number) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
  };

  const filteredMedia =
    filterCat === "ALL"
      ? mediaList
      : mediaList.filter((m) => m.category === filterCat);

  return (
    <section className="space-y-6 animate-fade-in-up">
      <div className="bg-white rounded-3xl p-6 border border-[#d4af37]/25 shadow-sm">
        <div className="mb-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#b5952f] font-semibold">
            Pengelolaan Pembayaran
          </p>
          <h2 className="text-2xl font-serif-luxury font-semibold text-[#022c22] mt-1">
            QRIS Masjid
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Pilih masjid untuk melihat, mengganti, atau menghapus QRIS yang ditampilkan kepada donatur.
          </p>
        </div>

        {editableMasjids.length === 0 ? (
          <p className="text-sm text-slate-500">
            Tidak ada masjid yang dapat dikelola untuk akun ini.
          </p>
        ) : (
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6">
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {editableMasjids.map((masjid) => (
                <button
                  key={masjid.id}
                  type="button"
                  onClick={() => setSelectedMasjidId(masjid.id)}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                    selectedMasjidId === masjid.id
                      ? "border-emerald-700 bg-emerald-50"
                      : "border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-800">
                    {masjid.name}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      masjid.qris_image_url
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {masjid.qris_image_url ? "QRIS tersedia" : "Belum ada QRIS"}
                  </span>
                </button>
              ))}
            </div>

            {selectedMasjid && (
              <div className="rounded-2xl border border-slate-200 p-4">
                <h3 className="font-semibold text-[#022c22]">
                  {selectedMasjid.name}
                </h3>
                {qrisImageUrl ? (
                  <div className="mt-3 flex flex-wrap items-start gap-4">
                    <img
                      src={qrisImageUrl}
                      alt={`QRIS ${selectedMasjid.name}`}
                      className="h-48 w-48 rounded-xl border border-slate-200 object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setQrisImageUrl("");
                        if (qrisInputRef.current) qrisInputRef.current.value = "";
                      }}
                      className="text-sm text-red-700 hover:underline"
                    >
                      Hapus QRIS
                    </button>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Belum ada gambar QRIS tersimpan.
                  </p>
                )}
                <label className="mt-4 block text-xs font-semibold text-slate-700">
                  Unggah atau ganti gambar (PNG/JPG/WebP, maks. 2 MB)
                  <input
                    ref={qrisInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(event) =>
                      handleQrisFilePick(event.currentTarget.files?.[0])
                    }
                    className="mt-2 block w-full text-xs text-slate-600"
                  />
                </label>
                {qrisError && (
                  <p role="alert" className="mt-3 text-sm text-red-700">
                    {qrisError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleSaveQris}
                  disabled={savingQris}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {savingQris ? "Menyimpan..." : "Simpan QRIS"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#b5952f] font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> CMS Media Masjid
          </p>
          <h2 className="text-2xl md:text-3xl font-serif-luxury font-semibold text-[#022c22] mt-1">
            Manajemen &amp; Unggah Gambar
          </h2>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* FORM UPLOAD (Kiri) */}
        <form
          onSubmit={handleUpload}
          className="lg:col-span-5 bg-white rounded-3xl p-7 border border-[#d4af37]/25 shadow-sm h-fit"
        >
          <h3 className="text-lg font-semibold text-[#022c22] mb-5">
            Unggah Gambar Baru
          </h3>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFilePick(e.dataTransfer.files[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition mb-5 ${
              isDragging
                ? "border-[#d4af37] bg-[#d4af37]/10"
                : "border-slate-200 hover:border-[#064e3b] bg-slate-50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
            />
            {previewUrl ? (
              <div className="relative">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-xl shadow"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewUrl(null);
                    setSelectedFile(null);
                  }}
                  className="absolute top-2 right-2 bg-[#022c22]/80 text-white p-1.5 rounded-full hover:bg-red-600 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="py-6">
                <UploadCloud className="w-10 h-10 text-[#b5952f] mx-auto mb-3" />
                <p className="text-sm font-medium text-[#022c22]">
                  Tarik &amp; lepas gambar di sini
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  JPG, PNG, WEBP • Maksimal 5 MB
                </p>
              </div>
            )}
          </div>

          {/* Input Judul */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Judul / Keterangan Gambar
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Poster Kajian Ba'da Maghrib"
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#064e3b]"
            />
          </div>

          {/* Input Kategori */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Kategori Penempatan
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MediaCategory)}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#064e3b]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!selectedFile || uploading}
            className="w-full bg-gradient-to-r from-[#064e3b] to-[#022c22] text-[#f3e5ab] font-semibold text-sm py-3 rounded-xl shadow-md hover:brightness-110 transition disabled:opacity-40"
          >
            {uploading ? "Mengunggah..." : "Simpan ke Galeri CMS"}
          </button>
        </form>

        {/* GALERI MEDIA (Kanan) */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap gap-2 mb-5">
            <button
              type="button"
              onClick={() => setFilterCat("ALL")}
              className={`text-xs font-semibold px-4 py-2 rounded-full transition ${
                filterCat === "ALL"
                  ? "bg-[#064e3b] text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-[#d4af37]"
              }`}
            >
              Semua ({mediaList.length})
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setFilterCat(c.value)}
                className={`text-xs font-semibold px-4 py-2 rounded-full transition ${
                  filterCat === c.value
                    ? "bg-[#064e3b] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-[#d4af37]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {filteredMedia.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-[#d4af37]/20 shadow-sm group"
              >
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <img
                    src={item.fileUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 text-[10px] font-semibold bg-[#022c22]/85 text-[#f3e5ab] px-2.5 py-1 rounded-full backdrop-blur-sm">
                    {CATEGORIES.find((c) => c.value === item.category)?.label}
                  </span>
                </div>
                <div className="p-4">
                  <h4 className="text-sm font-semibold text-[#022c22] truncate">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" />{" "}
                    {(item.sizeBytes / 1024).toFixed(0)} KB
                  </p>
                  <div className="flex gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium bg-[#064e3b]/5 hover:bg-[#064e3b]/10 text-[#064e3b] py-2 rounded-lg transition"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />{" "}
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Salin URL
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-3 text-red-600 hover:bg-red-50 rounded-lg transition border border-red-100"
                      title="Hapus gambar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
