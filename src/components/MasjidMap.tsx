"use client";

import React from "react";
import { MapPin, Navigation } from "lucide-react";

interface MasjidMapProps {
  masjid: {
    name: string;
    address: string;
    city: string;
    mapsUrl?: string;
    latitude?: number;
    longitude?: number;
  };
}

export default function MasjidMap({ masjid }: MasjidMapProps) {
  const query = encodeURIComponent(
    `${masjid.name} ${masjid.address} ${masjid.city}`
  );
  const directionUrl =
    masjid.mapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${query}`;

  const embedSrc =
    masjid.latitude && masjid.longitude
      ? `https://maps.google.com/maps?q=${masjid.latitude},${masjid.longitude}&z=15&output=embed`
      : `https://maps.google.com/maps?q=${query}&z=15&output=embed`;

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-[#d4af37]/25 shadow-sm">
      <div className="relative h-64 w-full bg-slate-100">
        <iframe
          title={`Lokasi ${masjid.name}`}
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
              {masjid.name}
            </h4>
            <p className="text-xs text-slate-500">
              {masjid.address}, {masjid.city}
            </p>
          </div>
        </div>

        <a
          href={directionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#c5a059] to-[#e5c985] hover:brightness-110 text-[#022c22] font-semibold text-xs px-5 py-2.5 rounded-xl shrink-0 shadow transition"
        >
          <Navigation className="w-4 h-4" /> Buka Rute Maps
        </a>
      </div>
    </div>
  );
}
