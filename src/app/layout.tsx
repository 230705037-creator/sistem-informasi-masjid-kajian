import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SiMasjid — Sistem Informasi Masjid & Kajian",
  description:
    "Platform jadwal kajian, materi dakwah, pengumuman masjid, dan donasi online terverifikasi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#f8f9f7] text-slate-800 antialiased font-sans selection:bg-[#d4af37]/30 selection:text-[#022c22]">
        {children}
      </body>
    </html>
  );
}
