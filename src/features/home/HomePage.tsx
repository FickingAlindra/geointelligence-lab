import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Minus } from 'lucide-react';
import { loadDemoPoints } from '@/features/demo/demoData';

type DemoKey = 'map' | 'buffer' | 'mce' | 'compare';

const DEMOS: {
  key: DemoKey;
  title: string;
  body: string;
  action: string;
}[] = [
  {
    key: 'map',
    title: 'Lihat data di peta',
    body: 'Memuat 10 titik survei contoh di Sleman. Klik salah satu titik untuk membaca atributnya di panel kanan.',
    action: 'Muat titik contoh',
  },
  {
    key: 'buffer',
    title: 'Hitung zona jangkauan 1 km',
    body: 'Membuat buffer 1 km dari titik contoh, lalu menghitung luasnya. Hasilnya bisa diunduh sebagai GeoJSON atau dijadikan laporan PDF.',
    action: 'Mulai demo buffer',
  },
  {
    key: 'mce',
    title: 'Nilai kesesuaian lahan',
    body: 'Kalkulator MCE dengan lima parameter berbobot. Ubah bobot lereng atau jarak jalan, lalu lihat skor dan kelasnya berubah.',
    action: 'Buka kalkulator',
  },
  {
    key: 'compare',
    title: 'Bandingkan dua peta',
    body: 'Peta topografi dan citra satelit berdampingan dan bergerak bersamaan, ditambah perbandingan luas dua provinsi.',
    action: 'Buka perbandingan',
  },
];

const WORKFLOW = [
  {
    title: 'Masukkan data',
    body: 'Unggah Shapefile (ZIP), GeoJSON, CSV berkolom lat/lon, atau GeoTIFF. Bisa juga mencari provinsi atau koordinat.',
  },
  {
    title: 'Jalankan analisis',
    body: 'Buffer, luas dan panjang, dissolve, filter atribut, indeks NDVI/NDMI/NDRE/NDBI/NDWI dari dua band, dan MCE.',
  },
  {
    title: 'Simpan hasil',
    body: 'Unduh geometri hasil sebagai GeoJSON untuk dibuka di QGIS, atau laporan ringkas dalam CSV dan PDF.',
  },
];

const FITS = [
  'Memeriksa isi, atribut, dan lokasi file sebelum dibuka di QGIS atau ArcGIS.',
  'Menghitung zona jarak dan luas sederhana tanpa memasang perangkat lunak GIS.',
  'Menunjukkan data spasial ke orang yang tidak punya software GIS: cukup kirim tautan.',
  'Bahan latihan konsep SIG dan penginderaan jauh dasar.',
];

const NOT_YET = [
  'Overlay antardua layer (clip, intersect, union).',
  'Menampilkan raster GeoTIFF di peta; saat ini hanya statistiknya.',
  'Data besar: raster di atas 4 juta piksel atau Shapefile puluhan MB.',
  'Angka resmi: batas provinsi di sini bukan data BIG.',
];

export function HomePage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<DemoKey | null>(null);
  const [demoError, setDemoError] = useState<string | null>(null);

  const runDemo = async (key: DemoKey) => {
    setDemoError(null);
    if (key === 'mce') {
      navigate('/analyze?modul=lahan');
      return;
    }
    if (key === 'compare') {
      navigate('/compare');
      return;
    }
    setBusy(key);
    const ok = await loadDemoPoints({ fly: key === 'map' });
    setBusy(null);
    if (!ok) {
      setDemoError('Data contoh gagal dimuat. Periksa koneksi lalu coba lagi.');
      return;
    }
    navigate(key === 'map' ? '/explore' : '/analyze?demo=buffer');
  };

  return (
    <div className="flex-1 overflow-y-auto geo-scroll bg-slate-50">
      <div className="max-w-5xl mx-auto px-5 md:px-8 py-10 md:py-14 space-y-12">
        {/* Pembuka */}
        <section className="grid md:grid-cols-5 gap-8 items-center">
          <div className="md:col-span-3 space-y-4">
            <h1 className="text-2xl md:text-[28px] font-semibold text-slate-900 leading-tight">
              Analisis data spasial Indonesia langsung di browser
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Geointelligence Lab membaca file peta Anda, menampilkannya di atas peta
              Indonesia, menjalankan analisis dasar seperti buffer, luas, dan indeks vegetasi,
              lalu menyusun hasilnya menjadi laporan. Tidak perlu memasang aplikasi atau membuat
              akun.
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              File diproses di perangkat Anda dan tidak dikirim ke server. Data hilang saat
              halaman dimuat ulang, jadi unduh hasilnya sebelum menutup tab.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="#demo"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
              >
                Coba dengan data contoh
              </a>
              <Link
                to="/upload"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
              >
                Unggah file saya
              </Link>
              <Link
                to="/explore"
                className="px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Buka peta kosong
              </Link>
            </div>
          </div>
          <figure className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-4">
            <BufferIllustration />
            <figcaption className="text-[11px] text-slate-500 mt-3 leading-relaxed">
              Contoh hasil demo: zona 1 km dari 10 titik survei. Zona yang bertampalan digabung
              (dissolve) agar luasnya tidak terhitung dua kali.
            </figcaption>
          </figure>
        </section>

        {/* Demo */}
        <section id="demo" className="scroll-mt-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Coba dengan data contoh</h2>
            <p className="text-xs text-slate-500 mt-1">
              Setiap demo memakai data fiktif yang sudah disiapkan dan selesai dalam satu sampai
              dua menit.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {DEMOS.map((d, i) => (
              <article
                key={d.key}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-geo text-[11px] text-teal-700">{i + 1}</span>
                  <h3 className="text-sm font-semibold text-slate-900">{d.title}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mt-1.5 flex-1">{d.body}</p>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void runDemo(d.key)}
                  className="mt-3 self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-teal-600 text-teal-700 hover:bg-teal-50 disabled:opacity-50"
                >
                  {busy === d.key ? 'Memuat…' : d.action}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            ))}
          </div>
          {demoError && <p className="text-xs text-red-600">{demoError}</p>}
        </section>

        {/* Alur kerja */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Cara kerjanya</h2>
          <ol className="grid md:grid-cols-3 gap-3">
            {WORKFLOW.map((w, i) => (
              <li key={w.title} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="w-6 h-6 rounded-full bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center">
                  {i + 1}
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mt-2.5">{w.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-1">{w.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Cocok / belum */}
        <section className="grid md:grid-cols-2 gap-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-slate-900">Cocok untuk</h2>
            <ul className="mt-2.5 space-y-2">
              {FITS.map((t) => (
                <li key={t} className="flex gap-2 text-xs text-slate-700 leading-relaxed">
                  <Check className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-slate-900">Belum bisa</h2>
            <ul className="mt-2.5 space-y-2">
              {NOT_YET.map((t) => (
                <li key={t} className="flex gap-2 text-xs text-slate-700 leading-relaxed">
                  <Minus className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
          <span>
            Basemap © Esri. Batas provinsi: geoBoundaries ADM1 (ODbL 1.0), bukan batas resmi BIG.
          </span>
          <Link to="/panduan" className="font-medium text-teal-700 hover:underline">
            Baca panduan lengkap
          </Link>
        </footer>
      </div>
    </div>
  );
}

/** Ilustrasi statis: titik survei contoh dengan buffer yang sudah digabung. */
function BufferIllustration() {
  // Posisi dihitung dari koordinat data demo; 36 px = 1 km.
  const pts: [number, number][] = [
    [40, 139], [79, 159], [99, 119], [60, 92], [139, 179],
    [119, 60], [0, 40], [20, 219], [179, 0], [199, 108],
  ];
  return (
    <svg viewBox="-44 -44 288 312" className="w-full h-auto" role="img" aria-label="Ilustrasi buffer titik">
      <rect x="-44" y="-44" width="288" height="312" fill="#F1F5F9" />
      {/* Opasitas di level grup membuat lingkaran yang bertampalan tampak menyatu (union). */}
      <g fill="#14B8A6" opacity="0.28">
        {pts.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="36" />
        ))}
      </g>
      <g fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5">
        {pts.map(([x, y]) => (
          <circle key={`p-${x}-${y}`} cx={x} cy={y} r="4" />
        ))}
      </g>
      <g fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#64748B">
        <line x1="160" y1="255" x2="196" y2="255" stroke="#64748B" strokeWidth="1.5" />
        <text x="201" y="258">1 km</text>
      </g>
    </svg>
  );
}
