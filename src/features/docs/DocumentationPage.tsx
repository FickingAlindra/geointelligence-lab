export function DocumentationPage() {
  return (
    <div className="flex-1 overflow-y-auto geo-scroll bg-slate-50 p-6 md:p-8">
      <div className="max-w-3xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Dokumentasi Teknis</h1>
          <p className="text-xs text-slate-500 mt-1">
            Arsitektur pemrosesan geospasial sisi browser tanpa backend untuk fungsi inti.
          </p>
        </div>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Sistem Referensi Koordinat &amp; Pengukuran
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Peta menggunakan proyeksi Web Mercator (
            <span className="font-mono-geo text-slate-800">EPSG:3857</span>) dengan
            koordinat input/output{' '}
            <span className="font-mono-geo text-slate-800">EPSG:4326</span>. Pengukuran
            jarak dan luas dihitung dengan Turf.js di permukaan bola (haversine, jari-jari
            rata-rata 6.371 km), bukan di bidang proyeksi. Selisihnya terhadap perhitungan
            elipsoid WGS 84 umumnya di bawah 0,5%.
          </p>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Formula Indeks Penginderaan Jauh
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="font-semibold text-slate-900">NDVI</div>
              <div className="font-mono-geo text-[11px] text-teal-700 mt-1">
                (B8 - B4) / (B8 + B4)
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="font-semibold text-slate-900">NDMI</div>
              <div className="font-mono-geo text-[11px] text-teal-700 mt-1">
                (B8 - B11) / (B8 + B11)
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="font-semibold text-slate-900">NDRE</div>
              <div className="font-mono-geo text-[11px] text-teal-700 mt-1">
                (B8A - B5) / (B8A + B5)
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3">
              <div className="font-semibold text-slate-900">NDBI</div>
              <div className="font-mono-geo text-[11px] text-teal-700 mt-1">
                (B11 - B8) / (B11 + B8)
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
