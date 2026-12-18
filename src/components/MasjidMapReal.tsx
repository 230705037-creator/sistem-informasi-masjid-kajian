"use client";

import React, { useState } from "react";
import { MapPin, Navigation } from "lucide-react";

export const REAL_MASJID_LIST = [
  {
    id: 1,
    name: "Masjid Raya Baiturrahman",
    address: "Jl. Moh. Jam No. 1, Kp. Baru, Kec. Baiturrahman",
    city: "Kota Banda Aceh, Aceh 23127",
    latitude: 5.55363,
    longitude: 95.3173,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Masjid+Raya+Baiturrahman+Banda+Aceh",
  },
  {
    id: 2,
    name: "Masjid Agung Al-Azhar",
    address: "Jl. Sisingamangaraja No. 1, Kebayoran Baru",
    city: "Jakarta Selatan, DKI Jakarta 12110",
    latitude: -6.23472,
    longitude: 106.79917,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=-6.23472,106.79917",
  },
];

export default function MasjidMapReal() {
  const [selected, setSelected] = useState(REAL_MASJID_LIST[0]);

  const query = encodeURIComponent(
    `${selected.name}, ${selected.address}, ${selected.city}`
  );
  const embedSrc = `https://maps.google.com/maps?q=${selected.latitude},${selected.longitude}&z=16&output=embed`;
  const routeUrl =
    selected.mapsUrl ||
    `https://www.google.com/maps/dir/?api=1&destination=${query}`;

  return (
    <section className="max-w-4xl mx-auto space-y-5 animate-fade-in-up">
      <div>
        <h2 className="text-2xl font-serif-luxury font-semibold text-[#022c22]">
          Peta Lokasi Masjid Terverifikasi
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Pilih masjid untuk melihat titik lokasi Google Maps dan membuka rute navigasi.
        </p>
      </div>

      {/* Pilih Masjid */}
      <div className="flex flex-wrap gap-2">
        {REAL_MASJID_LIST.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelected(m)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition border ${
              selected.id === m.id
                ? "bg-[#064e3b] text-[#f3e5ab] border-[#064e3b] shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:border-[#d4af37]"
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      {/* Peta Real Google Maps */}
      <div className="bg-white rounded-3xl overflow-hidden border border-[#d4af37]/30 shadow-md">
        <div className="h-80 w-full bg-slate-100">
          <iframe
            title={`Peta ${selected.name}`}
            src={embedSrc}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-5 h-5 text-[#b5952f] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-[#022c22] text-sm">
                {selected.name}
              </h4>
              <p className="text-xs text-slate-500">
                {selected.address}, {selected.city}
              </p>
            </div>
          </div>

          <a
            href={routeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#c5a059] to-[#e5c985] hover:brightness-110 text-[#022c22] font-semibold text-xs px-5 py-2.5 rounded-xl shrink-0 shadow transition"
          >
            <Navigation className="w-4 h-4" /> Buka Rute Real
          </a>
        </div>
      </div>
    </section>
  );
}
