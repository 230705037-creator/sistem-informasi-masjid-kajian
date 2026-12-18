"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Heart,
  Moon,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Sun,
  Volume2,
} from "lucide-react";

interface SurahSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  arti: string;
}

interface AyatItem {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
}

interface SurahDetail extends SurahSummary {
  audioFull?: Record<string, string>;
  ayat: AyatItem[];
}

const DZIKIR_PAGI = [
  {
    id: "p1",
    title: "Dzikir Pagi — Perlindungan & Keberkahan",
    arab: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    latin:
      "Ashbahnaa wa ashbahal mulku lillaah, walhamdulillah, laa ilaaha illallaahu wahdahu laa syariikalah, lahul mulku walahul hamdu wa huwa ‘alaa kulli syai-in qadiir.",
    arti: "Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada tuhan selain Allah Yang Maha Esa, tidak ada sekutu bagi-Nya...",
    target: 1,
  },
  {
    id: "p2",
    title: "Tasbih & Tahmid",
    arab: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    latin: "Subhaanallaahi wa bihamdih.",
    arti: "Maha Suci Allah dan segala puji bagi-Nya.",
    target: 33,
  },
  {
    id: "p3",
    title: "Sayyidul Istighfar",
    arab: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ...",
    latin:
      "Allaahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa anaa ‘abduka...",
    arti: "Ya Allah, Engkau adalah Rabbku, tidak ada tuhan yang berhak disembah selain Engkau. Engkau telah menciptakanku dan aku adalah hamba-Mu...",
    target: 1,
  },
];

const DZIKIR_PETANG = [
  {
    id: "e1",
    title: "Dzikir Petang — Memasuki Waktu Sore",
    arab: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
    latin:
      "Amsainaa wa amsal mulku lillaah, walhamdulillah, laa ilaaha illallaahu wahdahu laa syariikalah.",
    arti: "Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada tuhan selain Allah Yang Maha Esa...",
    target: 1,
  },
  {
    id: "e2",
    title: "Perlindungan dari Keburukan",
    arab: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    latin: "A‘uudzu bikalimaatillaahit-taammaati min syarri maa khalaq.",
    arti: "Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang diciptakan-Nya.",
    target: 3,
  },
];

const DOA_HARIAN = [
  {
    id: "d1",
    title: "Doa Memohon Ilmu yang Bermanfaat",
    arab: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    latin:
      "Allaahumma innii as-aluka ‘ilman naafi‘an, wa rizqan thayyiban, wa ‘amalan mutaqabbalan.",
    arti: "Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.",
  },
  {
    id: "d2",
    title: "Doa Masuk Masjid",
    arab: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    latin: "Allaahummaftah lii abwaaba rahmatik.",
    arti: "Ya Allah, bukakanlah bagiku pintu-pintu rahmat-Mu.",
  },
  {
    id: "d3",
    title: "Doa Keluar Masjid",
    arab: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
    latin: "Allaahumma innii as-aluka min fadhlika.",
    arti: "Ya Allah, sesungguhnya aku memohon kepada-Mu karunia-Mu.",
  },
];

export default function QuranAndDzikir() {
  const [activeTab, setActiveTab] = useState<
    "quran" | "pagi" | "petang" | "doa"
  >("quran");

  const [surahList, setSurahList] = useState<SurahSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSurah, setSelectedSurah] = useState<SurahDetail | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [counts, setCounts] = useState<Record<string, number>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const itemAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (itemAudioRef.current) {
      itemAudioRef.current.pause();
      itemAudioRef.current.currentTime = 0;
    }
    setSpeakingId(null);
  };

  const playArabAudio = (item: {
    id: string;
    arab: string;
    latin?: string;
    arti?: string;
    audioUrl?: string;
  }) => {
    if (speakingId === item.id) {
      stopSpeaking();
      return;
    }
    stopSpeaking();

    if (item.audioUrl) {
      const audio = new Audio(item.audioUrl);
      itemAudioRef.current = audio;
      setSpeakingId(item.id);
      audio.onended = () => setSpeakingId(null);
      audio.onerror = () => setSpeakingId(null);
      audio.play().catch(() => setSpeakingId(null));
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith("id"));

      const textToSpeak = arabicVoice
        ? item.arab
        : item.latin || item.arti || item.arab;

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      if (arabicVoice) {
        utterance.voice = arabicVoice;
        utterance.lang = arabicVoice.lang;
      } else if (idVoice) {
        utterance.voice = idVoice;
        utterance.lang = idVoice.lang;
      } else {
        utterance.lang = "id-ID";
      }
      utterance.rate = 0.85;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(item.id);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Browser Anda tidak mendukung fitur suara.");
    }
  };

  useEffect(() => {
    fetch("https://equran.id/api/v2/surat")
      .then((res) => res.json())
      .then((json) => {
        if (json?.data) setSurahList(json.data);
      })
      .catch((err) => console.error("Gagal memuat daftar surah:", err));
  }, []);

  const openSurah = async (nomor: number) => {
    setLoadingSurah(true);
    setIsPlayingAudio(false);
    try {
      const res = await fetch(`https://equran.id/api/v2/surat/${nomor}`);
      const json = await res.json();
      if (json?.data) setSelectedSurah(json.data);
    } catch (err) {
      console.error("Gagal memuat isi surah:", err);
    } finally {
      setLoadingSurah(false);
    }
  };

  const toggleMurottal = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => {});
    }
  };

  const incrementDzikir = (id: string, target: number) => {
    setCounts((prev) => {
      const current = prev[id] || 0;
      if (current >= target) return prev;
      return { ...prev, [id]: current + 1 };
    });
  };

  const resetDzikir = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const filteredSurah = surahList.filter(
    (s) =>
      s.namaLatin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.arti.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentDzikirList = activeTab === "pagi" ? DZIKIR_PAGI : DZIKIR_PETANG;

  return (
    <section className="animate-fade-in-up">
      {/* Header Bernuansa Deep Emerald & Garis Emas Tipis */}
      <div className="bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#042f2e] rounded-t-3xl p-6 md:p-8 border-b-2 border-[#d4af37]/60 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#e5c985] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Ruang Ibadah Harian
            </p>
            <h2 className="text-2xl md:text-3xl font-serif-luxury font-semibold mt-1">
              Al-Qur&apos;an Digital &amp; Doa Harian
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "quran", label: "Al-Qur'an", icon: BookOpen },
                { id: "pagi", label: "Dzikir Pagi", icon: Sun },
                { id: "petang", label: "Dzikir Petang", icon: Moon },
                { id: "doa", label: "Doa Harian", icon: Heart },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsPlayingAudio(false);
                    stopSpeaking();
                  }}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl border transition cursor-pointer ${
                    active
                      ? "bg-[#d4af37] text-[#022c22] border-[#f3e5ab] shadow-md"
                      : "bg-white/10 text-emerald-100 border-white/15 hover:border-[#d4af37]/60"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Konten Utama */}
      <div className="bg-white rounded-b-3xl p-6 md:p-8 border-x border-b border-[#d4af37]/25 shadow-sm">
        {/* TAB 1: AL-QUR'AN DIGITAL */}
        {activeTab === "quran" && (
          <div>
            {!selectedSurah ? (
              <>
                <div className="relative max-w-md mb-6">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama surah atau arti..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#064e3b]"
                  />
                </div>

                {loadingSurah ? (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    Memuat surah...
                  </p>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[520px] overflow-y-auto pr-1">
                    {filteredSurah.map((surah) => (
                      <button
                        key={surah.nomor}
                        type="button"
                        onClick={() => openSurah(surah.nomor)}
                        className="text-left p-4 rounded-2xl border border-slate-100 hover:border-[#d4af37]/70 hover:bg-[#064e3b]/[0.02] transition flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-[#064e3b]/10 text-[#064e3b] font-bold text-xs flex items-center justify-center shrink-0">
                            {surah.nomor}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-[#022c22] truncate">
                              {surah.namaLatin}
                            </h3>
                            <p className="text-xs text-slate-500 truncate">
                              {surah.arti} • {surah.jumlahAyat} ayat
                            </p>
                          </div>
                        </div>
                        <span className="text-lg font-serif-luxury text-[#064e3b] shrink-0">
                          {surah.nama}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div>
                <audio
                  ref={audioRef}
                  src={
                    selectedSurah.audioFull?.["05"] ||
                    selectedSurah.audioFull?.["01"]
                  }
                  onEnded={() => setIsPlayingAudio(false)}
                />
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      audioRef.current?.pause();
                      setIsPlayingAudio(false);
                      setSelectedSurah(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064e3b] hover:text-[#b5952f] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Kembali ke Daftar Surah
                  </button>

                  <div className="text-center">
                    <h3 className="text-lg font-bold text-[#022c22]">
                      {selectedSurah.namaLatin} ({selectedSurah.nama})
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedSurah.arti} • {selectedSurah.jumlahAyat} Ayat
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={toggleMurottal}
                    className="inline-flex items-center gap-2 text-xs font-semibold bg-[#064e3b] hover:bg-[#022c22] text-[#f3e5ab] px-4 py-2 rounded-xl transition cursor-pointer"
                  >
                    {isPlayingAudio ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" /> Hentikan
                        Audio
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" /> Putar Murottal
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-6 max-h-[540px] overflow-y-auto pr-2">
                  {selectedSurah.ayat.map((a) => (
                    <div
                      key={a.nomorAyat}
                      className="pb-5 border-b border-slate-100 last:border-0"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <span className="w-8 h-8 rounded-full bg-[#d4af37]/15 text-[#8a6d1c] text-xs font-bold flex items-center justify-center shrink-0">
                          {a.nomorAyat}
                        </span>
                        <p
                          dir="rtl"
                          className="text-2xl md:text-3xl leading-[2.1] text-right text-[#022c22] font-serif"
                        >
                          {a.teksArab}
                        </p>
                      </div>
                      <p className="text-xs italic text-[#064e3b] mb-1.5 pl-12">
                        {a.teksLatin}
                      </p>
                      <p className="text-sm text-slate-600 pl-12">
                        {a.teksIndonesia}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2 & 3: DZIKIR PAGI & PETANG */}
        {(activeTab === "pagi" || activeTab === "petang") && (
          <div className="space-y-5">
            {currentDzikirList.map((item) => {
              const currentCount = counts[item.id] || 0;
              const done = currentCount >= item.target;
              return (
                <div
                  key={item.id}
                  className={`p-6 rounded-2xl border transition ${
                    done
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-slate-50/60 border-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold text-[#022c22]">
                      {item.title}
                    </h3>
                    <span className="text-xs font-semibold text-[#b5952f]">
                      Dibaca {item.target}x
                    </span>
                  </div>
                  <p
                    dir="rtl"
                    className="text-2xl md:text-3xl leading-[2.1] text-right text-[#022c22] font-serif mb-3"
                  >
                    {item.arab}
                  </p>
                  <p className="text-xs italic text-[#064e3b] mb-1.5">
                    {item.latin}
                  </p>
                  <p className="text-sm text-slate-600 mb-4">{item.arti}</p>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => playArabAudio(item)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border transition cursor-pointer ${
                        speakingId === item.id
                          ? "bg-[#d4af37] text-[#022c22] border-[#d4af37]"
                          : "bg-[#064e3b]/5 text-[#064e3b] border-[#064e3b]/15 hover:border-[#d4af37]"
                      }`}
                    >
                      {speakingId === item.id ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" /> Berhenti
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" /> Dengar
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => incrementDzikir(item.id, item.target)}
                      disabled={done}
                      className={`inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer ${
                        done
                          ? "bg-emerald-600 text-white"
                          : "bg-[#064e3b] hover:bg-[#022c22] text-[#f3e5ab]"
                      }`}
                    >
                      {done ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Selesai (
                          {currentCount}/{item.target})
                        </>
                      ) : (
                        <>
                          Hitung ({currentCount}/{item.target})
                        </>
                      )}
                    </button>
                    {currentCount > 0 && (
                      <button
                        type="button"
                        onClick={() => resetDzikir(item.id)}
                        className="p-2 text-slate-400 hover:text-[#064e3b] rounded-lg transition cursor-pointer"
                        title="Ulangi hitungan"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: DOA HARIAN */}
        {activeTab === "doa" && (
          <div className="grid md:grid-cols-2 gap-5">
            {DOA_HARIAN.map((doa) => (
              <div
                key={doa.id}
                className="p-6 rounded-2xl bg-slate-50/70 border border-[#d4af37]/25"
              >
                <h3 className="text-sm font-bold text-[#022c22] mb-3">
                  {doa.title}
                </h3>
                <p
                  dir="rtl"
                  className="text-2xl leading-[2.1] text-right text-[#022c22] font-serif mb-3"
                >
                  {doa.arab}
                </p>
                <p className="text-xs italic text-[#064e3b] mb-1.5">
                  {doa.latin}
                </p>
                <p className="text-sm text-slate-600 mb-4">{doa.arti}</p>
                <button
                  type="button"
                  onClick={() => playArabAudio(doa)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border transition cursor-pointer ${
                    speakingId === doa.id
                      ? "bg-[#d4af37] text-[#022c22] border-[#d4af37]"
                      : "bg-[#064e3b]/5 text-[#064e3b] border-[#064e3b]/15 hover:border-[#d4af37]"
                  }`}
                >
                  {speakingId === doa.id ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" /> Berhenti
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" /> Dengar
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
