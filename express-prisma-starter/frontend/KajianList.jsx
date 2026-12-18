import React, { useEffect, useState } from 'react';

export default function KajianList() {
  const [kajian, setKajian] = useState([]);
  const [city, setCity] = useState('');

  useEffect(() => {
    const query = city ? `?city=${encodeURIComponent(city)}` : '';
    fetch(`http://localhost:4000/api/kajian${query}`)
      .then((res) => res.json())
      .then(setKajian)
      .catch(console.error);
  }, [city]);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-emerald-900">Jadwal Kajian Masjid</h1>
        <input
          type="text"
          placeholder="Filter kota..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border rounded-lg px-4 py-2 w-full sm:w-64 focus:outline-emerald-600"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {kajian.map((item) => (
          <div key={item.id} className="border rounded-xl p-5 shadow-sm bg-white">
            <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
              {item.theme}
            </span>
            <h2 className="text-lg font-bold mt-2">{item.title}</h2>
            <p className="text-sm text-gray-600">Pemateri: {item.ustadzName}</p>
            <p className="text-sm text-gray-600">
              {item.masjid?.name} — {item.masjid?.city}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(item.dateTime).toLocaleString('id-ID')}
            </p>
            <div className="flex gap-2 mt-4">
              {item.materiFileUrl && (
                <a
                  href={item.materiFileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700"
                >
                  Unduh Materi
                </a>
              )}
              <button className="text-sm border border-emerald-600 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-50">
                Donasi Masjid
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
