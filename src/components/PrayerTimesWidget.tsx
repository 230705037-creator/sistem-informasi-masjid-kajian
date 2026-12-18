"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  MapPin,
  Moon,
  Music,
  Pause,
  Play,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";

interface PrayerTimings {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

const CITIES = [
  { label: "Jakarta", city: "Jakarta", country: "Indonesia" },
  { label: "Banda Aceh", city: "Banda Aceh", country: "Indonesia" },
  { label: "Bandung", city: "Bandung", country: "Indonesia" },
  { label: "Surabaya", city: "Surabaya", country: "Indonesia" },
  { label: "Yogyakarta", city: "Yogyakarta", country: "Indonesia" },
];

const PRAYER_LABELS: { key: keyof PrayerTimings; name: string }[] = [
  { key: "Fajr", name: "Subuh" },
  { key: "Dhuhr", name: "Dzuhur" },
  { key: "Asr", name: "Ashar" },
  { key: "Maghrib", name: "Maghrib" },
  { key: "Isha", name: "Isya" },
];

const ISLAMIC_PLAYLIST = [
  {
    id: 1,
    title: "Alunan Azan Mekkah",
    artist: "Muadzin Masjidil Haram",
    src: "https://www.islamcan.com/audio/adhan/azan1.mp3",
  },
  {
    id: 2,
    title: "Murottal Surah Al-Fatihah",
    artist: "Syaikh Mishary Rashid Alafasy",
    src: "https://everyayah.com/data/Alafasy_128kbps/001001.mp3",
  },
  {
    id: 3,
    title: "Alunan Azan Madinah",
    artist: "Muadzin Masjid Nabawi",
    src: "https://www.islamcan.com/audio/adhan/azan2.mp3",
  },
];

export default function PrayerTimesWidget() {
  const [selectedCity, setSelectedCity] = useState(CITIES[0]);
  const [timings, setTimings] = useState<PrayerTimings | null>(null);
  const [nextPrayer, setNextPrayer] = useState<{
    name: string;
    countdown: string;
  } | null>(null);
  const [selectedKey, setSelectedKey] = useState<keyof PrayerTimings | null>(
    null
  );
  const [azanActive, setAzanActive] = useState<
    Record<keyof PrayerTimings, boolean>
  >({
    Fajr: true,
    Dhuhr: false,
    Asr: false,
    Maghrib: true,
    Isha: true,
  });

  // Pemutar Audio Islami
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.7);

  const currentTrack = ISLAMIC_PLAYLIST[trackIndex];

  useEffect(() => {
    let active = true;
    fetch(
      `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
        selectedCity.city
      )}&country=${encodeURIComponent(selectedCity.country)}&method=20`
    )
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.data?.timings) {
          setTimings(data.data.timings);
        }
      })
      .catch(() => {
        if (active) {
          setTimings({
            Fajr: "04:35",
            Dhuhr: "11:55",
            Asr: "15:15",
            Maghrib: "17:58",
            Isha: "19:10",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [selectedCity]);

  useEffect(() => {
    if (!timings) return;

    const updateCountdown = () => {
      const now = new Date();
      let found: { name: string; diffMs: number } | null = null;

      if (selectedKey) {
        const chosen = PRAYER_LABELS.find((p) => p.key === selectedKey);
        const timeStr = timings[selectedKey]?.split(" ")[0];
        if (chosen && timeStr) {
          const [hh, mm] = timeStr.split(":").map(Number);
          const target = new Date(now);
          target.setHours(hh, mm, 0, 0);
          if (target <= now) {
            target.setDate(target.getDate() + 1);
          }
          found = { name: chosen.name, diffMs: target.getTime() - now.getTime() };
        }
      }

      if (!found) {
        for (const p of PRAYER_LABELS) {
          const timeStr = timings[p.key]?.split(" ")[0];
          if (!timeStr) continue;
          const [hh, mm] = timeStr.split(":").map(Number);
          const target = new Date(now);
          target.setHours(hh, mm, 0, 0);
          const diff = target.getTime() - now.getTime();
          if (diff > 0) {
            found = { name: p.name, diffMs: diff };
            break;
          }
        }
      }

      if (!found) {
        const [hh, mm] = timings.Fajr.split(" ")[0].split(":").map(Number);
        const target = new Date(now);
        target.setDate(target.getDate() + 1);
        target.setHours(hh, mm, 0, 0);
        found = { name: "Subuh", diffMs: target.getTime() - now.getTime() };
      }

      const totalSec = Math.floor(found.diffMs / 1000);
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      setNextPrayer({
        name: found.name,
        countdown: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [timings, selectedKey]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          alert(
            "Pastikan file audio tersedia atau klik ulang untuk mengizinkan pemutaran."
          );
        });
    }
  };

  const handleNextTrack = () => {
    const nextIdx = (trackIndex + 1) % ISLAMIC_PLAYLIST.length;
    setTrackIndex(nextIdx);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load();
        if (isPlaying) {
          audioRef.current.play().catch(() => {});
        }
      }
    }, 100);
  };

  const toggleAzan = (e: React.MouseEvent, key: keyof PrayerTimings) => {
    e.stopPropagation();
    setAzanActive((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="mb-8 animate-fade-in-up">
      <audio
        ref={audioRef}
        src={currentTrack.src}
        onEnded={handleNextTrack}
        preload="none"
      />

      <div
        className="relative overflow-hidden rounded-3xl p-6 md:p-7 border border-[#d4af37]/40 shadow-2xl text-white"
        style={{
          background:
            "radial-gradient(circle at top right, #065f46 0%, #022c22 55%, #011c16 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(#d4af37 1.2px, transparent 1.2px), radial-gradient(#d4af37 1.2px, transparent 1.2px)",
            backgroundSize: "28px 28px",
            backgroundPosition: "0 0, 14px 14px",
          }}
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-[#d4af37]/25">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#d4af37]/15 border border-[#d4af37]/50 flex items-center justify-center text-[#f3e5ab] shadow-inner">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#e5c985] font-semibold">
                  Jadwal Sholat &amp; Pengingat
                </p>
                <h3 className="text-lg md:text-xl font-serif-luxury font-semibold text-white">
                  {nextPrayer ? (
                    <>
                      Menuju {nextPrayer.name}{" "}
                      <span className="text-[#f3e5ab] font-mono ml-2">
                        {nextPrayer.countdown}
                      </span>
                    </>
                  ) : (
                    "Memuat Jadwal Sholat..."
                  )}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-[#d4af37]/30 rounded-xl px-3.5 py-2 w-fit">
              <MapPin className="w-4 h-4 text-[#e5c985]" />
              <select
                value={selectedCity.city}
                onChange={(e) => {
                  const found = CITIES.find((c) => c.city === e.target.value);
                  if (found) setSelectedCity(found);
                }}
                className="bg-transparent text-sm font-medium text-white focus:outline-none cursor-pointer"
              >
                {CITIES.map((c) => (
                  <option
                    key={c.city}
                    value={c.city}
                    className="text-slate-800"
                  >
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Grid 5 Kotak Waktu Sholat */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
            {PRAYER_LABELS.map((p) => {
              const isSelected = selectedKey
                ? selectedKey === p.key
                : nextPrayer?.name === p.name;
              const isBellOn = azanActive[p.key];

              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedKey(p.key)}
                  className={`relative rounded-2xl p-3.5 text-center transition-all duration-300 border cursor-pointer focus:outline-none ${
                    isSelected
                      ? "bg-gradient-to-b from-[#d4af37] to-[#b5952f] text-[#022c22] border-[#f3e5ab] shadow-[0_10px_25px_-5px_rgba(212,175,55,0.45)] -translate-y-1"
                      : "bg-white/5 text-emerald-50 border-white/10 hover:border-[#d4af37]/60 hover:bg-white/10"
                  }`}
                >
                  <span
                    onClick={(e) => toggleAzan(e, p.key)}
                    title={isBellOn ? "Matikan Azan" : "Aktifkan Azan"}
                    className={`absolute top-2 right-2 p-1 rounded-full transition ${
                      isSelected
                        ? "hover:bg-[#022c22]/15 text-[#022c22]"
                        : "hover:bg-white/15 text-[#e5c985]"
                    }`}
                  >
                    {isBellOn ? (
                      <Bell className="w-3.5 h-3.5" />
                    ) : (
                      <BellOff className="w-3.5 h-3.5 opacity-50" />
                    )}
                  </span>

                  <p
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      isSelected ? "text-[#022c22]/80" : "text-[#e5c985]"
                    }`}
                  >
                    {p.name}
                  </p>
                  <p
                    className={`text-xl md:text-2xl font-bold font-mono mt-1 ${
                      isSelected ? "text-[#022c22]" : "text-white"
                    }`}
                  >
                    {timings ? timings[p.key]?.split(" ")[0] : "--:--"}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Pemutar Audio / Lagu Islami */}
          <div className="bg-black/25 backdrop-blur-md border border-[#d4af37]/25 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-[#f3e5ab] shrink-0 ${
                  isPlaying ? "animate-pulse" : ""
                }`}
              >
                <Music className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#f3e5ab] truncate">
                  {currentTrack.title}
                </p>
                <p className="text-xs text-emerald-200/75 truncate">
                  {currentTrack.artist}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#b5952f] to-[#f3e5ab] text-[#022c22] flex items-center justify-center shadow-lg hover:scale-105 transition cursor-pointer"
                title={isPlaying ? "Jeda Audio" : "Putar Audio"}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-[#022c22]" />
                ) : (
                  <Play className="w-4 h-4 fill-[#022c22] ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={handleNextTrack}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#f3e5ab] transition cursor-pointer"
                title="Lagu / Murottal Berikutnya"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <div className="hidden sm:flex items-center gap-2 ml-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="text-[#e5c985] hover:text-white transition cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setIsMuted(false);
                    setVolume(Number(e.target.value));
                  }}
                  className="w-20 accent-[#d4af37] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
