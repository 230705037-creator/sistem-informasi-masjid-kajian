import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <h1 className="text-4xl font-extrabold text-emerald-900 mb-2">404</h1>
      <p className="text-slate-600 mb-6">
        Halaman yang Anda cari tidak ditemukan.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
