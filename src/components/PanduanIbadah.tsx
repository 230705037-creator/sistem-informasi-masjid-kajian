"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Droplets,
  Feather,
  HeartHandshake,
  Hourglass,
  Moon,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import {
  DOA_SETELAH_WUDHU,
  RUKUN_IMAN,
  RUKUN_ISLAM,
  RukunItem,
  SHOLAT_STEPS,
  WUDHU_STEPS,
} from "@/data/panduanIbadahData";

type TabId = "rukun_islam" | "rukun_iman" | "wudhu" | "sholat";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: "rukun_islam",
    label: "Rukun Islam",
    icon: <Compass className="w-4 h-4 shrink-0" />,
  },
  {
    id: "rukun_iman",
    label: "Rukun Iman",
    icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
  },
  {
    id: "wudhu",
    label: "Tutorial Berwudhu",
    icon: <Droplets className="w-4 h-4 shrink-0" />,
  },
  {
    id: "sholat",
    label: "Tata Cara Sholat",
    icon: <Clock className="w-4 h-4 shrink-0" />,
  },
];

function renderRukunIcon(iconName: RukunItem["iconName"]) {
  const cls = "w-5 h-5 text-amber-400";
  switch (iconName) {
    case "Sparkles":
      return <Sparkles className={cls} />;
    case "Clock":
      return <Clock className={cls} />;
    case "HeartHandshake":
      return <HeartHandshake className={cls} />;
    case "Moon":
      return <Moon className={cls} />;
    case "Compass":
      return <Compass className={cls} />;
    case "Sun":
      return <Sun className={cls} />;
    case "Feather":
      return <Feather className={cls} />;
    case "BookOpen":
      return <BookOpen className={cls} />;
    case "Users":
      return <Users className={cls} />;
    case "Hourglass":
      return <Hourglass className={cls} />;
    case "Scale":
      return <Scale className={cls} />;
  }
}

export default function PanduanIbadah() {
  const [activeTab, setActiveTab] = useState<TabId>("rukun_islam");
  const [checkedWudhu, setCheckedWudhu] = useState<Record<string, boolean>>({});
  const [openSholat, setOpenSholat] = useState<Record<string, boolean>>({
    "sholat-1": true,
  });

  const completedWudhuCount = WUDHU_STEPS.filter(
    (step) => checkedWudhu[step.id]
  ).length;
  const wudhuProgress = Math.round(
    (completedWudhuCount / WUDHU_STEPS.length) * 100
  );

  const toggleWudhuStep = (id: string) => {
    setCheckedWudhu((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetWudhuChecklist = () => {
    setCheckedWudhu({});
  };

  const toggleSholatStep = (id: string) => {
    setOpenSholat((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allSholatOpen = SHOLAT_STEPS.every((step) => openSholat[step.id]);

  const toggleAllSholat = () => {
    if (allSholatOpen) {
      setOpenSholat({});
    } else {
      const next: Record<string, boolean> = {};
      SHOLAT_STEPS.forEach((step) => {
        next[step.id] = true;
      });
      setOpenSholat(next);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-emerald-950 border border-amber-500/30 p-6 sm:p-8 shadow-lg text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-medium mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Referensi Ibadah Harian</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Panduan Ibadah
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-emerald-100/80">
              Dasar keimanan, tata cara bersuci, dan panduan sholat sehari-hari.
            </p>
          </div>
        </div>

        {/* 4 Responsive Horizontal-Scrollable Tabs */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 border ${
                  isActive
                    ? "bg-amber-500 text-emerald-950 border-amber-400 shadow-md"
                    : "bg-emerald-900/60 text-emerald-100 border-emerald-800/80 hover:bg-emerald-900 hover:border-amber-500/40"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div
        key={activeTab}
        className="transition-all duration-300 ease-out animate-fadeIn"
      >
        {/* TAB 1: RUKUN ISLAM */}
        {activeTab === "rukun_islam" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {RUKUN_ISLAM.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-emerald-950 border border-amber-500/25 p-5 text-white shadow-md hover:border-amber-400/60 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-900/80 border border-amber-500/30 flex items-center justify-center">
                      {renderRukunIcon(item.iconName)}
                    </div>
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 text-sm font-bold">
                      {item.number}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-white">
                    {item.title}
                  </h2>
                  {item.subtitle && (
                    <p className="text-xs font-medium text-amber-400/90 mt-0.5">
                      {item.subtitle}
                    </p>
                  )}
                  <p className="mt-2.5 text-sm text-emerald-100/80 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: RUKUN IMAN */}
        {activeTab === "rukun_iman" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {RUKUN_IMAN.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-emerald-950 border border-amber-500/25 p-5 text-white shadow-md hover:border-amber-400/60 transition-all duration-200"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-900/80 border border-amber-500/30 flex items-center justify-center">
                    {renderRukunIcon(item.iconName)}
                  </div>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 text-sm font-bold">
                    {item.number}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-white">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-sm text-emerald-100/80 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: TUTORIAL BERWUDHU */}
        {activeTab === "wudhu" && (
          <div className="space-y-5">
            {/* Progress & Reset Bar */}
            <div className="rounded-2xl bg-emerald-950 border border-amber-500/30 p-5 text-white shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-amber-400" />
                    Checklist Praktik Berwudhu
                  </h2>
                  <p className="text-xs text-emerald-100/75 mt-0.5">
                    {completedWudhuCount} dari {WUDHU_STEPS.length} langkah
                    selesai ({wudhuProgress}%)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetWudhuChecklist}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 border border-amber-500/30 text-amber-300 text-xs font-medium transition-colors self-start sm:self-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Checklist</span>
                </button>
              </div>

              <div className="mt-3.5 w-full h-2.5 rounded-full bg-emerald-900 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-300 rounded-full"
                  style={{ width: `${wudhuProgress}%` }}
                />
              </div>
            </div>

            {/* 9 Steps */}
            <div className="space-y-3">
              {WUDHU_STEPS.map((step) => {
                const isChecked = !!checkedWudhu[step.id];
                return (
                  <div
                    key={step.id}
                    onClick={() => toggleWudhuStep(step.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleWudhuStep(step.id);
                      }
                    }}
                    className={`rounded-2xl border p-4 sm:p-5 transition-all duration-200 cursor-pointer ${
                      isChecked
                        ? "bg-emerald-900/70 border-amber-400/60"
                        : "bg-emerald-950 border-emerald-800/80 hover:border-amber-500/40"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          isChecked
                            ? "bg-amber-500 border-amber-400 text-emerald-950"
                            : "bg-emerald-900/60 border-emerald-700 text-transparent"
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-amber-400">
                            Langkah {step.number}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              step.type === "Rukun"
                                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            }`}
                          >
                            {step.type}
                          </span>
                        </div>

                        <h3
                          className={`mt-1 text-base font-semibold transition-colors ${
                            isChecked
                              ? "text-amber-200 line-through decoration-amber-400/60"
                              : "text-white"
                          }`}
                        >
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm text-emerald-100/80 leading-relaxed">
                          {step.description}
                        </p>

                        {step.arabic && (
                          <div className="mt-3 rounded-xl bg-emerald-900/50 border border-emerald-800/80 p-3.5 space-y-1.5">
                            <p
                              dir="rtl"
                              className="text-right text-xl sm:text-2xl font-serif text-amber-200 leading-loose"
                            >
                              {step.arabic}
                            </p>
                            {step.latin && (
                              <p className="text-xs sm:text-sm italic text-amber-300/90">
                                {step.latin}
                              </p>
                            )}
                            {step.arti && (
                              <p className="text-xs sm:text-sm text-emerald-100/80">
                                Artinya: &ldquo;{step.arti}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Doa Setelah Wudhu Box */}
            <div className="rounded-2xl bg-emerald-950 border-2 border-amber-500/40 p-5 sm:p-6 text-white shadow-lg">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Doa Setelah Wudhu</span>
              </div>
              <p
                dir="rtl"
                className="text-right text-2xl sm:text-3xl font-serif text-amber-200 leading-loose"
              >
                {DOA_SETELAH_WUDHU.arabic}
              </p>
              <p className="mt-3 text-sm italic text-amber-300/90 leading-relaxed">
                {DOA_SETELAH_WUDHU.latin}
              </p>
              <p className="mt-2 text-sm text-emerald-100/85 leading-relaxed">
                <span className="font-semibold text-white">Artinya:</span>{" "}
                &ldquo;{DOA_SETELAH_WUDHU.arti}&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: TATA CARA SHOLAT */}
        {activeTab === "sholat" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-950 border border-amber-500/30 px-5 py-4 text-white">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Urutan Gerakan & Bacaan Sholat
                </h2>
                <p className="text-xs text-emerald-100/75">
                  Klik setiap langkah untuk melihat bacaan Arab, Latin, dan
                  artinya.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleAllSholat}
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-semibold whitespace-nowrap transition-colors"
              >
                {allSholatOpen ? "Tutup Semua" : "Buka Semua"}
              </button>
            </div>

            <div className="space-y-3">
              {SHOLAT_STEPS.map((step) => {
                const isOpen = !!openSholat[step.id];
                return (
                  <div
                    key={step.id}
                    className="rounded-2xl bg-emerald-950 border border-amber-500/25 overflow-hidden text-white transition-all duration-200"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSholatStep(step.id)}
                      className="w-full flex items-center justify-between gap-3 p-4 sm:p-5 text-left hover:bg-emerald-900/40 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 text-sm font-bold flex items-center justify-center shrink-0">
                          {step.number}
                        </span>
                        <span className="text-base font-semibold text-white truncate">
                          {step.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-amber-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-emerald-800/70 space-y-3.5">
                        <p className="text-sm text-emerald-100/85 leading-relaxed">
                          {step.movement}
                        </p>

                        <div className="rounded-xl bg-emerald-900/50 border border-emerald-800/80 p-4 space-y-2">
                          <p
                            dir="rtl"
                            className="text-right text-2xl sm:text-3xl font-serif text-amber-200 leading-loose"
                          >
                            {step.arabic}
                          </p>
                          <p className="text-sm italic text-amber-300/90 leading-relaxed">
                            {step.latin}
                          </p>
                          <p className="text-sm text-emerald-100/80 leading-relaxed">
                            <span className="font-semibold text-white">
                              Artinya:
                            </span>{" "}
                            &ldquo;{step.arti}&rdquo;
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
