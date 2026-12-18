import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
});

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
    <html lang="id" className={`${plusJakarta.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-[#f8f9f7] text-slate-800 antialiased font-[family-name:var(--font-plus-jakarta)] selection:bg-[#d4af37]/30 selection:text-[#022c22]">
        {children}
      </body>
    </html>
  );
}
