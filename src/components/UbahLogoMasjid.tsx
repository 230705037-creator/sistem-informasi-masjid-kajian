"use client";

import React, { useRef, useState } from "react";
import { Camera, CheckCircle2, Sparkles } from "lucide-react";

interface UbahLogoMasjidProps {
  currentLogoUrl?: string;
  masjidName?: string;
  onSaved?: (newLogoUrl: string) => void;
}

export default function UbahLogoMasjid({
  currentLogoUrl,
  masjidName = "Masjid Al-Ikhlas",
  onSaved,
}: UbahLogoMasjidProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | undefined>(currentLogoUrl);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const handleSelect = (file?: File) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran logo maksimal 2 MB");
      return;
    }
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setSavedMsg("");
  };

  const handleSave = async () => {
    if (!selectedFile || !preview) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      onSaved?.(preview);
      setSavedMsg("Logo berhasil diperbarui");
      setSelectedFile(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-7 border border-[#d4af37]/25 shadow-sm">
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#b5952f] font-semibold flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5" /> Identitas Masjid
      </p>
      <h3 className="text-xl font-serif-luxury font-semibold text-[#022c22] mt-1 mb-6">
        Ubah Logo Masjid
      </h3>

      <div className="flex flex-col items-center">
        <div
          onClick={() => inputRef.current?.click()}
          className="relative w-28 h-28 rounded-2xl border-2 border-[#d4af37]/50 bg-[#064e3b]/5 overflow-hidden cursor-pointer group shadow-md"
        >
          {preview ? (
            <img
              src={preview}
              alt="Logo Masjid"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#064e3b] font-serif-luxury text-3xl font-bold">
              {masjidName.charAt(0)}
            </div>
          )}
          <div className="absolute inset-0 bg-[#022c22]/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-[#f3e5ab]">
            <Camera className="w-6 h-6" />
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => handleSelect(e.target.files?.[0])}
        />

        <p className="text-xs text-slate-400 mt-3 text-center">
          Klik logo untuk memilih file baru (JPG, PNG, WEBP, SVG • Maks 2 MB)
        </p>

        <button
          type="button"
          onClick={handleSave}
          disabled={!selectedFile || saving}
          className="mt-5 w-full bg-gradient-to-r from-[#064e3b] to-[#022c22] text-[#f3e5ab] text-sm font-semibold py-2.5 rounded-xl shadow hover:brightness-110 transition disabled:opacity-40"
        >
          {saving ? "Menyimpan..." : "Simpan Logo Baru"}
        </button>

        {savedMsg && (
          <p className="mt-3 text-xs font-medium text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {savedMsg}
          </p>
        )}
      </div>
    </div>
  );
}
