import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle } from 'lucide-react';
import { TutorialModal } from '@/components/common/TutorialModal';

/* -------------------------------------------------------------------------- */
/*  Daftar isi                                                                */
/* -------------------------------------------------------------------------- */

const TOC = [
  { id: 'mulai', label: 'Sebelum mulai' },
  { id: 'tampilan', label: 'Mengenal layar Peta' },
  { id: 'cari', label: 'Mencari wilayah & koordinat' },
  { id: 'layer', label: 'Layer & basemap' },
  { id: 'ukur', label: 'Mengukur jarak & luas' },
  { id: 'inspeksi', label: 'Atribut, metadata, legenda' },
  { id: 'unggah', label: 'Mengunggah data sendiri' },
  { id: 'vektor', label: 'Analisis vektor' },
  { id: 'indeks', label: 'Indeks spektral (raster)' },
  { id: 'mce', label: 'Kesesuaian lahan (MCE)' },
  { id: 'compare', label: 'Membandingkan dua peta' },
  { id: 'laporan', label: 'Laporan & ekspor' },
  { id: 'katalog', label: 'Katalog dataset' },
  { id: 'contoh', label: 'Contoh alur kerja lengkap' },
  { id: 'masalah', label: 'Pemecahan masalah' },
  { id: 'batasan', label: 'Batasan versi ini' },
] as const;

/* -------------------------------------------------------------------------- */
/*  Komponen kecil untuk tipografi panduan                                    */
/* -------------------------------------------------------------------------- */

function Section({
  id,
  no,
  title,
  children,
}: {
  id: string;
  no: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-guide-section
      className="scroll-mt-6 bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-3.5"
    >
      <h2 className="flex items-baseline gap-2.5 text-[15px] font-semibold text-slate-900">
        <span className="font-mono-geo text-xs text-teal-700">{String(no).padStart(2, '0')}</span>
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="text-[13px] font-semibold text-slate-900 pt-2">{children}</h3>;
}

function P({ children }: { children: ReactNode }) {
  return <p className="text-[13px] text-slate-700 leading-relaxed">{children}</p>;
}

/** Label tombol / menu persis seperti tertulis di aplikasi. */
function Ui({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block px-1.5 py-px mx-px rounded border border-slate-300 bg-slate-50 text-[12px] font-medium text-slate-800 whitespace-nowrap">
      {children}
    </span>
  );
}

function C({ children }: { children: ReactNode }) {
  return (
    <code className="font-mono-geo text-[12px] px-1 py-px rounded bg-slate-100 text-slate-800">
      {children}
    </code>
  );
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="space-y-2">
      {items.map((item, idx) => (
        <li key={idx} className="flex gap-3 text-[13px] text-slate-700 leading-relaxed">
          <span className="w-5 h-5 shrink-0 rounded-full bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center mt-px">
            {idx + 1}
          </span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ol>
  );
}

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, idx) => (
        <li key={idx} className="flex gap-2.5 text-[13px] text-slate-700 leading-relaxed">
          <span className="w-1 h-1 rounded-full bg-slate-400 mt-2 shrink-0" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Note({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warn';
  title: string;
  children: ReactNode;
}) {
  const cls =
    tone === 'warn'
      ? 'border-amber-300 bg-amber-50/70 text-amber-900'
      : 'border-teal-300 bg-teal-50/60 text-teal-900';
  return (
    <div className={`border-l-[3px] rounded-r-lg px-3.5 py-2.5 ${cls}`}>
      <div className="text-[12px] font-semibold">{title}</div>
      <div className="text-[12.5px] leading-relaxed mt-0.5">{children}</div>
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto geo-scroll border border-slate-200 rounded-lg">
      <table className="w-full text-[12.5px] text-left">
        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-100 last:border-b-0 align-top">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 text-slate-700 leading-relaxed">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="font-mono-geo text-[11.5px] leading-relaxed bg-slate-900 text-slate-100 rounded-lg p-3.5 overflow-x-auto geo-scroll">
      {children}
    </pre>
  );
}

/* -------------------------------------------------------------------------- */
/*  Isi                                                                       */
/* -------------------------------------------------------------------------- */

const CSV_EXAMPLE = `id,nama,lat,lon,jenis
1,Titik A,-7.7713,110.3775,sawah
2,Titik B,-7.7389,110.4026,permukiman
3,Titik C,-7.6921,110.3418,kebun`;

const GEE_EXAMPLE = `// Google Earth Engine Code Editor
// Gambar dulu poligon AOI dengan alat gambar → variabel "geometry"
var aoi = geometry;

var img = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(aoi)
  .filterDate('2025-06-01', '2025-09-30')
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
  .median()
  .clip(aoi);

// region, scale, dan crs SAMA untuk kedua band → grid piksel identik
['B8', 'B4'].forEach(function (b) {
  Export.image.toDrive({
    image: img.select(b).toInt16(),
    description: 'S2_' + b,
    region: aoi,
    scale: 10,
    crs: 'EPSG:32749',   // ganti sesuai zona UTM AOI
    fileFormat: 'GeoTIFF'
  });
});`;

export function GuidePage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string>(TOC[0].id);
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-guide-section]'));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { root, rootMargin: '0px 0px -65% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto geo-scroll bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 flex gap-8">
        {/* Daftar isi (desktop) */}
        <nav
          aria-label="Daftar isi panduan"
          className="hidden lg:block w-56 shrink-0 sticky top-6 self-start max-h-[calc(100vh-7rem)] overflow-y-auto geo-scroll"
        >
          <div className="text-[11px] font-semibold text-slate-500 mb-2 px-2">Daftar isi</div>
          <ul className="space-y-px">
            {TOC.map((t, i) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => jumpTo(t.id)}
                  className={`w-full text-left px-2 py-1 rounded-md text-[12.5px] flex gap-2 transition-colors ${
                    activeId === t.id
                      ? 'bg-white text-slate-900 font-medium border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  <span className="font-mono-geo text-[11px] text-slate-400 w-4 shrink-0">
                    {i + 1}
                  </span>
                  <span>{t.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex-1 min-w-0 max-w-3xl space-y-5">
          {/* Kepala halaman */}
          <header className="space-y-2">
            <h1 className="text-xl font-semibold text-slate-900">Panduan Penggunaan</h1>
            <p className="text-[13px] text-slate-600 leading-relaxed">
              Tutorial ini menjelaskan setiap menu Geointelligence Lab sesuai perilaku aplikasi
              versi sekarang, termasuk hal-hal yang belum bisa dilakukan. Nama tombol ditulis
              seperti ini: <Ui>Jalankan Analisis</Ui>, persis seperti yang tampil di layar.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTourOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Tur singkat 4 langkah
              </button>
              <button
                type="button"
                onClick={() => jumpTo('contoh')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                Langsung ke contoh alur kerja
              </button>
            </div>
          </header>

          {/* Daftar isi (mobile) */}
          <select
            aria-label="Lompat ke bagian"
            value={activeId}
            onChange={(e) => jumpTo(e.target.value)}
            className="lg:hidden w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
          >
            {TOC.map((t, i) => (
              <option key={t.id} value={t.id}>
                {i + 1}. {t.label}
              </option>
            ))}
          </select>

          {/* 1 ------------------------------------------------------------- */}
          <Section id="mulai" no={1} title="Sebelum mulai">
            <P>
              Semua pemrosesan berjalan di browser Anda. File yang diunggah tidak dikirim ke
              server mana pun, dan analisis dihitung di komputer Anda sendiri. Dua akibatnya
              perlu Anda tahu sejak awal:
            </P>
            <List
              items={[
                <>
                  <b>Data tidak tersimpan permanen.</b> Layer unggahan, hasil analisis, dan
                  laporan hanya ada selama tab browser terbuka. Menekan refresh atau menutup tab
                  akan menghapus semuanya. Unduh GeoJSON atau PDF sebelum menutup halaman.
                </>,
                <>
                  <b>Kecepatan bergantung pada perangkat.</b> Shapefile puluhan MB atau raster
                  jutaan piksel bisa membuat tab lambat di laptop dengan RAM kecil.
                </>,
              ]}
            />
            <P>
              Koneksi internet tetap diperlukan untuk memuat basemap (ubin peta Esri) dan font.
              Gunakan Chrome, Edge, atau Firefox versi terbaru; peta memakai WebGL, jadi
              akselerasi grafis browser harus aktif.
            </P>
            <H3>Menu utama</H3>
            <Table
              head={['Menu', 'Fungsi']}
              rows={[
                ['Logo (Beranda)', 'Penjelasan singkat aplikasi dan empat demo dengan data contoh.'],
                [<Ui>Peta</Ui>, 'Peta utama: cari wilayah, atur layer, ukur, klik objek untuk melihat atribut.'],
                [<Ui>Unggah</Ui>, 'Membaca Shapefile (ZIP), GeoJSON, CSV, dan GeoTIFF dari komputer Anda.'],
                [<Ui>Analisis</Ui>, 'Tab Vektor (buffer, luas, dissolve, filter), Indeks Citra, dan Kesesuaian Lahan.'],
                [<Ui>Laporan</Ui>, 'Laporan hasil analisis, bisa diekspor ke CSV, GeoJSON, dan PDF.'],
                [<Ui>Bandingkan</Ui>, 'Dua peta berdampingan yang bergerak bersamaan, plus perbandingan luas provinsi.'],
                [<Ui>Katalog</Ui>, 'Sumber data nasional dan global beserta lisensinya.'],
              ]}
            />
          </Section>

          {/* 2 ------------------------------------------------------------- */}
          <Section id="tampilan" no={2} title="Mengenal layar Peta">
            <P>Halaman Peta terbagi menjadi enam bagian:</P>
            <Table
              head={['Bagian', 'Letak', 'Isi']}
              rows={[
                ['Header', 'Paling atas', 'Menu, kotak pencarian, dan tombol Panduan.'],
                [
                  'Panel kiri',
                  'Kiri atas',
                  <>
                    Tiga tab: <Ui>Layer</Ui>, <Ui>Katalog</Ui>, <Ui>Wilayah</Ui>.
                  </>,
                ],
                [
                  'Toolbar peta',
                  'Di sebelah kanan panel kiri',
                  <>
                    Pemilih basemap, <Ui>Jarak</Ui>, <Ui>Luas</Ui>, dan tombol zoom ke
                    seluruh Indonesia (ikon kotak dengan panah).
                  </>,
                ],
                [
                  'Panel kanan',
                  'Kanan atas',
                  <>
                    Tiga tab: <Ui>Inspeksi</Ui>, <Ui>Metadata</Ui>, <Ui>Legenda</Ui>. Panel
                    ini tertutup di awal dan terbuka sendiri ketika Anda mengklik objek atau
                    memilih wilayah. Hanya tersedia pada layar selebar 768 px ke atas.
                  </>,
                ],
                ['Kontrol peta', 'Kanan bawah & kiri bawah', 'Tombol zoom, kompas, dan skala batang metrik.'],
                [
                  'Bilah status',
                  'Paling bawah',
                  <>
                    CRS tampilan (<C>EPSG:4326</C>), level zoom (<C>Z 4.50</C>), koordinat
                    kursor dalam format lintang, bujur, dan atribusi basemap.
                  </>,
                ],
              ]}
            />
            <P>
              Kedua panel bisa ditutup dengan tombol <b>×</b> di pojoknya agar area peta lebih
              luas. Setelah ditutup, muncul tombol kecil di pojok yang sama untuk membukanya
              lagi.
            </P>
            <Note title="Kontrol peta dasar">
              Geser peta dengan klik-tahan lalu tarik. Zoom dengan roda tetikus. Putar dan
              miringkan peta dengan klik kanan lalu tarik; klik kompas di kanan bawah untuk
              mengembalikan arah utara.
            </Note>
          </Section>

          {/* 3 ------------------------------------------------------------- */}
          <Section id="cari" no={3} title="Mencari wilayah dan koordinat">
            <H3>Mencari nama wilayah</H3>
            <Steps
              items={[
                <>
                  Klik kotak <Ui>Cari wilayah / lat, lon</Ui> di header. Tanpa mengetik apa
                  pun, delapan provinsi pertama langsung muncul.
                </>,
                <>
                  Ketik sebagian nama, misalnya <C>sleman</C>. Pencarian juga mencocokkan kode
                  wilayah (<C>34</C> menampilkan DI Yogyakarta beserta wilayah di bawahnya) dan
                  nama induk (<C>jawa barat</C> juga menampilkan Kota Bandung).
                </>,
                <>
                  Klik salah satu hasil, atau tekan <b>Enter</b> untuk memilih hasil teratas.
                  Peta terbang ke wilayah itu. Jika Anda sedang di menu lain, aplikasi otomatis
                  pindah ke Peta.
                </>,
              ]}
            />
            <P>
              Provinsi yang dipilih diberi sorotan hijau-toska pada batasnya dan muncul di
              kartu <Ui>Wilayah Terpilih</Ui> pada panel kanan. Untuk kabupaten/kota dan
              kecamatan, peta hanya memperbesar ke wilayahnya tanpa sorotan batas, karena
              poligon batas tingkat itu belum tersedia.
            </P>
            <Note tone="warn" title="Cakupan pencarian masih terbatas">
              Seluruh 38 provinsi tersedia. Untuk kabupaten/kota baru ada 10 contoh (Sleman,
              Bantul, Kota Bandung, Kota Surabaya, Kota Medan, Kota Makassar, Kutai Kartanegara,
              Penajam Paser Utara, Kampar, Kotawaringin Timur) dan 2 kecamatan (Depok di Sleman,
              Tanah Abang). Wilayah lain belum bisa dicari dengan nama. Gunakan pencarian
              koordinat di bawah ini.
            </Note>

            <H3>Mencari koordinat</H3>
            <P>
              Masukkan koordinat derajat desimal WGS 84 dengan urutan <b>lintang dulu, lalu
              bujur</b>. Baris berlabel <Ui>Koordinat</Ui> akan muncul paling atas di daftar
              hasil; klik atau tekan Enter, lalu peta terbang ke titik itu pada zoom 12.
            </P>
            <Table
              head={['Masukan', 'Diterima?', 'Keterangan']}
              rows={[
                [<C>-7.7713, 110.3775</C>, 'Ya', 'Format yang disarankan.'],
                [<C>-7.7713 110.3775</C>, 'Ya', 'Dipisah spasi.'],
                [<C>-7.7713; 110.3775</C>, 'Ya', 'Dipisah titik koma.'],
                [<C>110.3775, -7.7713</C>, 'Tidak', 'Bujur ditulis dulu. Nilai pertama di atas 90 dianggap tidak valid.'],
                [<C>-7,7713, 110,3775</C>, 'Tidak', 'Desimal harus memakai titik, bukan koma.'],
                [<C>7°46'17" S</C>, 'Tidak', 'Format derajat-menit-detik belum didukung. Ubah ke desimal dulu.'],
              ]}
            />
            <P>
              Aplikasi tidak memasang penanda di titik tujuan. Untuk memastikan lokasinya,
              arahkan kursor ke tengah peta dan baca koordinatnya di bilah status bawah.
            </P>
            <Note title="Alternatif: tab Wilayah">
              Tab <Ui>Wilayah</Ui> di panel kiri berisi daftar yang sama dengan kotak
              pencarian, lengkap dengan label Prov, Kab, atau Kec. Cocok untuk menelusuri
              daftar tanpa mengetik.
            </Note>
          </Section>

          {/* 4 ------------------------------------------------------------- */}
          <Section id="layer" no={4} title="Layer dan basemap">
            <H3>Panel Layer</H3>
            <P>
              Saat pertama dibuka hanya ada satu layer, <b>Batas Provinsi (Skala Nasional)</b>.
              Di atasnya ada kotak <Ui>Unggah file</Ui> dan <Ui>Data contoh</Ui> untuk
              menambahkan data; kotak ini hilang setelah ada data Anda di peta. Layer hasil
              unggahan dan hasil analisis ditambahkan ke daftar yang sama.
            </P>
            <Table
              head={['Kontrol', 'Fungsi']}
              rows={[
                ['Ikon mata / nama layer', 'Tampilkan atau sembunyikan layer.'],
                ['Penggeser persen', 'Opasitas 0–100%. Mengatur isian dan garis sekaligus.'],
                ['Panah atas / bawah', 'Mengubah urutan gambar. Layer paling atas di daftar digambar paling atas di peta.'],
                ['Ikon i', <>Membuka metadata dataset di tab <Ui>Metadata</Ui> panel kanan.</>],
                ['Ikon tempat sampah', 'Menghapus layer. Hanya ada pada layer unggahan dan hasil analisis.'],
              ]}
            />
            <Note tone="warn" title="Batas provinsi menghilang saat diperbesar">
              Layer batas provinsi sengaja hanya digambar sampai zoom 9 (lihat angka Z di bilah
              status). Poligonnya hasil generalisasi skala nasional, sehingga pada skala besar
              garisnya akan meleset dari kenampakan di citra. Data ini berasal dari geoBoundaries
              ADM1 (34 provinsi, sebelum pemekaran Papua) dan bukan batas resmi BIG. Untuk
              keperluan legal, unduh batas dari Ina-Geoportal lalu unggah sendiri.
            </Note>

            <H3>Mengganti basemap</H3>
            <P>
              Klik tombol pertama pada toolbar peta (tertulis nama basemap aktif, awalnya{' '}
              <Ui>Topo</Ui>), lalu pilih salah satu dari empat kotak pratinjau.
            </P>
            <Table
              head={['Basemap', 'Cocok untuk', 'Zoom maks.']}
              rows={[
                [<Ui>Light</Ui>, 'Latar netral untuk data tematik berwarna agar tidak bertabrakan.', '16'],
                [<Ui>Streets</Ui>, 'Orientasi jalan, nama tempat, dan permukiman.', '19'],
                [<Ui>Topo</Ui>, 'Relief, sungai, dan gambaran bentang lahan.', '19'],
                [<Ui>Satellite</Ui>, 'Interpretasi visual tutupan lahan. Tanggal perekaman tiap area berbeda dan tidak ditampilkan.', '18'],
              ]}
            />
            <P>
              Melewati zoom maksimum, ubin peta hanya diperbesar dan akan tampak buram. Itu
              batas data penyedia, bukan kerusakan aplikasi.
            </P>
          </Section>

          {/* 5 ------------------------------------------------------------- */}
          <Section id="ukur" no={5} title="Mengukur jarak dan luas">
            <H3>Jarak</H3>
            <Steps
              items={[
                <>
                  Klik <Ui>Jarak</Ui> di toolbar peta. Tombolnya berubah hijau-toska dan kursor
                  menjadi tanda tambah.
                </>,
                'Klik titik awal di peta, lalu klik titik-titik berikutnya mengikuti jalur yang ingin diukur.',
                <>
                  Total panjang tampil di kotak <Ui>Jarak Geodesik</Ui> di bawah toolbar. Di
                  bawah 1 km ditampilkan dalam meter.
                </>,
              ]}
            />
            <H3>Luas</H3>
            <Steps
              items={[
                <>
                  Klik <Ui>Luas</Ui>.
                </>,
                'Klik minimal tiga titik mengelilingi area. Poligon otomatis ditutup ke titik pertama, jadi Anda tidak perlu mengklik titik awal lagi.',
                <>
                  Luas tampil di kotak <Ui>Luas Geodesik</Ui> dalam km², atau m² jika kurang dari
                  0,01 km² (10.000 m²).
                </>,
              ]}
            />
            <Note tone="warn" title="Catat hasilnya sebelum menekan Selesai">
              Tombol <Ui>Selesai</Ui> menutup mode ukur <b>dan menghapus</b> garis serta angka
              hasilnya. Tidak ada tombol batalkan untuk satu titik; jika salah klik, tekan ikon
              tempat sampah (Reset) untuk mengulang dari awal tanpa keluar dari mode ukur.
              Selama mode ukur aktif, klik pada objek peta tidak membuka atributnya.
            </Note>
            <H3>Seberapa akurat?</H3>
            <P>
              Pengukuran dihitung oleh Turf.js di permukaan bola bumi (rumus haversine, jari-jari
              rata-rata 6.371 km), bukan di bidang datar proyeksi Web Mercator yang dipakai untuk
              menampilkan peta. Dibandingkan perhitungan pada elipsoid WGS 84, selisihnya
              umumnya di bawah 0,5%. Untuk orientasi lapangan dan perencanaan ini cukup; untuk
              pengukuran kadaster atau angka resmi, gunakan perangkat lunak survei dengan data
              batas terukur.
            </P>
          </Section>

          {/* 6 ------------------------------------------------------------- */}
          <Section id="inspeksi" no={6} title="Atribut, metadata, dan legenda">
            <H3>Melihat atribut objek</H3>
            <Steps
              items={[
                'Pastikan layer yang ingin diperiksa dalam keadaan tampil dan mode ukur tidak aktif.',
                <>
                  Klik objeknya di peta. Popup kecil menampilkan nilai kolom <C>name</C> (atau{' '}
                  <C>Name</C>) dan kode jika ada. Jika data tidak punya kolom itu, popup
                  menampilkan nama layer dan tipe geometrinya.
                </>,
                <>
                  Tabel atribut lengkap ada di tab <Ui>Inspeksi</Ui> pada panel kanan, bagian{' '}
                  <Ui>Atribut Fitur</Ui>. Klik <b>×</b> untuk mengosongkannya.
                </>,
              ]}
            />
            <P>
              Jika beberapa objek bertumpuk, yang terbaca adalah objek teratas. Pada layer batas
              provinsi, nama provinsi ada di kolom <C>shapeName</C> dan kode ISO di{' '}
              <C>shapeISO</C>.
            </P>
            <H3>Metadata dan legenda</H3>
            <List
              items={[
                <>
                  <Ui>Metadata</Ui> menampilkan penyedia, resolusi, periode, CRS, lisensi,
                  batasan penggunaan, dan tautan <Ui>Buka Sumber</Ui>. Isinya mengikuti dataset
                  yang terakhir Anda pilih lewat ikon i di panel Layer atau tab Katalog.
                </>,
                <>
                  <Ui>Legenda</Ui> hanya menampilkan layer yang sedang tampil. Jika semua layer
                  disembunyikan, tertulis "Tidak ada legenda aktif".
                </>,
              ]}
            />
          </Section>

          {/* 7 ------------------------------------------------------------- */}
          <Section id="unggah" no={7} title="Mengunggah data sendiri">
            <Steps
              items={[
                <>
                  Buka menu <Ui>Unggah</Ui>. Jika belum punya file, klik{' '}
                  <Ui>Unduh contoh CSV</Ui> di bawah kotak unggah untuk mendapat 10 titik fiktif.
                </>,
                'Seret file ke kotak bergaris putus-putus, atau klik kotak itu untuk memilih file. Satu file sekali proses; jika Anda menyeret beberapa file sekaligus, hanya yang pertama yang dibaca.',
                <>
                  Periksa kartu ringkasan di kiri: tipe geometri, jumlah fitur, jumlah atribut,
                  CRS, serta ikon status (centang hijau = valid, segitiga kuning = ada
                  peringatan, silang merah = gagal). Peringatan dicetak di bawahnya.
                </>,
                <>
                  Periksa <Ui>Pratinjau Tabel Atribut</Ui> di kanan (15 baris dan 8 kolom
                  pertama).
                </>,
                <>
                  Klik <Ui>Tampilkan di Peta</Ui>. Data menjadi layer baru bernama sesuai nama
                  file, peta diperbesar ke cakupannya, dan Anda dibawa ke halaman Peta.
                </>,
              ]}
            />
            <P>
              Mengunggah file dengan nama yang sama menimpa entri sebelumnya, dan menekan{' '}
              <Ui>Tampilkan di Peta</Ui> lagi akan memperbarui layer yang sudah ada,
              bukan membuat layer ganda.
            </P>

            <Note tone="warn" title="Pastikan data sudah dalam EPSG:4326 sebelum diunggah">
              Aplikasi menggambar data dalam koordinat geografis WGS 84. Kotak pilihan CRS dan
              tombol <Ui>Set</Ui> yang muncul ketika CRS tidak terdeteksi <b>hanya mengganti
              label CRS</b>; koordinatnya tidak diubah. Data UTM (misalnya EPSG:32749) tanpa
              file .prj akan tampil di tempat yang salah atau tidak tampil sama sekali. Ubah
              dulu di QGIS: klik kanan layer → <b>Export</b> → <b>Save Features As…</b> → CRS{' '}
              <C>EPSG:4326</C>.
            </Note>

            <H3>Shapefile (.zip)</H3>
            <List
              items={[
                <>
                  Wajib berisi <C>.shp</C>. Sertakan juga <C>.shx</C>, <C>.dbf</C> (tanpa ini
                  tabel atribut kosong), dan <C>.prj</C>.
                </>,
                <>
                  Jika <C>.prj</C> ada, data diproyeksikan ulang ke WGS 84 secara otomatis, jadi
                  Shapefile UTM yang lengkap tetap tampil benar.
                </>,
                <>
                  Cara membuat ZIP: pilih langsung keempat file yang bernama dasar sama (bukan
                  foldernya), klik kanan → <b>Compress</b> / <b>Send to → Compressed folder</b>.
                </>,
                'Satu ZIP sebaiknya berisi satu Shapefile. Jika ada beberapa, hanya yang pertama terbaca.',
              ]}
            />

            <H3>GeoJSON (.geojson / .json)</H3>
            <List
              items={[
                <>
                  Harus bertipe <C>FeatureCollection</C> atau <C>Feature</C>. Berkas yang hanya
                  berisi geometri, TopoJSON, atau Esri JSON akan ditolak.
                </>,
                <>
                  Koordinat harus berurutan bujur, lintang dalam WGS 84 (standar RFC 7946). Ekspor
                  dari QGIS dengan format <b>GeoJSON</b> dan CRS <C>EPSG:4326</C>; isi{' '}
                  <C>COORDINATE_PRECISION</C> = 6 agar ukuran file lebih kecil tanpa kehilangan
                  ketelitian berarti (sekitar 0,1 m).
                </>,
              ]}
            />

            <H3>CSV (.csv) berisi titik</H3>
            <P>Contoh isi yang benar:</P>
            <CodeBlock>{CSV_EXAMPLE}</CodeBlock>
            <List
              items={[
                <>
                  Baris pertama wajib header. Kolom lintang dikenali jika bernama <C>lat</C>,{' '}
                  <C>latitude</C>, <C>y</C>, atau <C>lintang</C>; kolom bujur jika bernama{' '}
                  <C>lon</C>, <C>lng</C>, <C>long</C>, <C>longitude</C>, <C>x</C>, atau{' '}
                  <C>bujur</C>. Huruf besar-kecil tidak berpengaruh, tetapi nama harus persis
                  (<C>Lat_DD</C> tidak dikenali).
                </>,
                <>
                  Pemisah kolom: titik koma jika baris header mengandung <C>;</C>, selain itu
                  koma.
                </>,
                <>
                  <b>Desimal wajib memakai titik.</b> Excel dengan pengaturan wilayah Indonesia
                  sering menyimpan <C>-7,7713</C>. Baris seperti itu akan dilewati, dan jumlah
                  yang dilewati muncul sebagai peringatan.
                </>,
                'Jangan ada koma di dalam isi teks jika pemisahnya koma (misalnya "Jl. Kaliurang, km 5"). Tanda kutip tidak dibaca sebagai pembungkus, sehingga kolom akan bergeser.',
                'Koordinat harus derajat desimal. CSV berisi easting/northing UTM tidak didukung.',
              ]}
            />

            <H3>GeoTIFF (.tif / .tiff)</H3>
            <P>
              Untuk GeoTIFF, menu Unggah hanya membaca metadata: dimensi piksel, jumlah band,
              nilai NoData, kotak batas, dan kode EPSG. Raster <b>belum bisa ditampilkan di
              peta</b>, sehingga tombol <Ui>Tampilkan di Peta</Ui> tidak muncul. Gunakan
              menu ini untuk memeriksa file sebelum dipakai di analisis indeks spektral.
            </P>
          </Section>

          {/* 8 ------------------------------------------------------------- */}
          <Section id="vektor" no={8} title="Analisis vektor">
            <P>
              Buka <Ui>Analisis</Ui>, tab <Ui>Vektor</Ui>. Perhitungan berjalan di Web Worker,
              jadi halaman tetap bisa digulir selama proses. Jika belum ada data, tombol{' '}
              <Ui>Muat data contoh</Ui> di area kanan memuat 10 titik survei fiktif dan
              langsung memilihnya dengan radius buffer 1 km.
            </P>
            <Steps
              items={[
                <>
                  Pilih layer di <Ui>Dataset Vektor Input</Ui>. Isinya semua layer vektor di
                  panel Layer: unggahan, hasil analisis sebelumnya, dan batas provinsi (setelah
                  halaman Peta pernah dibuka).
                </>,
                <>
                  Pilih <Ui>Metode Analisis</Ui> dan isi parameternya (lihat tabel).
                </>,
                <>
                  Klik <Ui>Jalankan Analisis</Ui>. Ringkasan muncul di kanan: Fitur Input,
                  Fitur Output, Total Luas, Total Panjang.
                </>,
                <>
                  Lanjutkan dengan salah satu tombol hasil: <Ui>Tampilkan di Peta</Ui>{' '}
                  (menambah layer "Hasil …" lalu pindah ke Peta), <Ui>GeoJSON</Ui> (mengunduh
                  file <C>geolab-&lt;metode&gt;.geojson</C>), atau <Ui>Buat Laporan</Ui>.
                </>,
              ]}
            />
            <Table
              head={['Metode', 'Yang dilakukan', 'Perlu diperhatikan']}
              rows={[
                [
                  <Ui>Buffer (Radius Geodesik)</Ui>,
                  'Membuat zona sejauh radius (km) di sekeliling titik, garis, atau poligon.',
                  <>
                    Radius bisa desimal, misalnya <C>0.25</C> untuk 250 m. Setiap objek di-buffer
                    sendiri-sendiri; zona yang bertampalan tidak digabung. Jalankan Dissolve pada
                    hasilnya bila perlu satu kesatuan.
                  </>,
                ],
                [
                  <Ui>Kalkulasi Luas &amp; Panjang</Ui>,
                  <>
                    Menambahkan kolom <C>_area_km2</C> (poligon) dan <C>_length_km</C> (garis) ke
                    setiap objek.
                  </>,
                  'Atribut asli tetap ada. Unduh GeoJSON-nya bila ingin dibuka di QGIS atau spreadsheet.',
                ],
                [
                  <Ui>Dissolve Poligon</Ui>,
                  'Menggabungkan poligon yang bersentuhan atau bertampalan.',
                  'Titik dan garis diabaikan. Poligon yang terpisah tetap menjadi objek terpisah. Atribut asli tidak dibawa ke hasil.',
                ],
                [
                  <Ui>Filter Atribut</Ui>,
                  <>
                    Menyaring objek berdasarkan isi satu kolom (<Ui>Kolom</Ui> dan{' '}
                    <Ui>Nilai</Ui>).
                  </>,
                  <>
                    Nama kolom harus persis termasuk huruf besar-kecil (lihat di pratinjau
                    Unggah). Nilai dicocokkan sebagai "mengandung" dan tidak peka huruf besar:{' '}
                    <C>sleman</C> cocok dengan "Kabupaten Sleman". Filter angka bekerja sebagai
                    teks, jadi <C>1</C> juga cocok dengan 10, 21, dan seterusnya. Jika Kolom
                    kosong, semua objek lolos.
                  </>,
                ],
              ]}
            />
          </Section>

          {/* 9 ------------------------------------------------------------- */}
          <Section id="indeks" no={9} title="Indeks spektral dari GeoTIFF">
            <P>
              Modul ini menghitung indeks beda ternormalisasi dari dua file GeoTIFF band
              tunggal dengan rumus <C>(A − B) / (A + B)</C>. Urutan file menentukan hasil:
              Band A selalu suku pertama.
            </P>
            <Table
              head={['Indeks', 'Band A', 'Band B', 'Sentinel-2 (A / B)', 'Landsat 8–9 (A / B)']}
              rows={[
                ['NDVI', 'NIR', 'Merah', 'B8 / B4', 'B5 / B4'],
                ['NDMI', 'NIR', 'SWIR 1', 'B8 / B11', 'B5 / B6'],
                ['NDRE', 'NIR sempit', 'Red edge', 'B8A / B5', 'Tidak ada band red edge'],
                ['NDBI', 'SWIR 1', 'NIR', 'B11 / B8', 'B6 / B5'],
                ['NDWI', 'Hijau', 'NIR', 'B3 / B8', 'B3 / B5'],
              ]}
            />
            <Steps
              items={[
                <>
                  Buka <Ui>Analisis</Ui> → tab <Ui>Indeks Citra</Ui>.
                </>,
                <>
                  Pilih <Ui>Indeks Spektral</Ui>.
                </>,
                <>
                  Isi <Ui>GeoTIFF Band A</Ui> dan <Ui>GeoTIFF Band B</Ui> sesuai tabel di atas.
                  Jika file berisi lebih dari satu band, hanya band pertama yang dipakai.
                </>,
                <>
                  Klik <Ui>Hitung Indeks Raster</Ui>.
                </>,
              ]}
            />
            <H3>Syarat file agar hasilnya benar</H3>
            <List
              items={[
                <>
                  <b>Kedua raster harus segrid:</b> cakupan, ukuran piksel, dan jumlah
                  baris-kolom sama. Aplikasi memasangkan piksel berdasarkan posisinya dan tidak
                  memeriksa georeferensi, jadi input yang tidak sejajar tetap menghasilkan angka,
                  tetapi angkanya salah.
                </>,
                <>
                  Di Sentinel-2, B8 berresolusi 10 m sedangkan B11, B5, dan B8A 20 m. Untuk NDMI
                  dan NDBI, samakan dulu resolusinya, misalnya di QGIS lewat{' '}
                  <b>Raster → Projections → Warp (Reproject)</b> dengan resolusi dan cakupan yang
                  sama dengan B8. NDRE (B8A/B5) sudah sama-sama 20 m.
                </>,
                <>
                  Maksimal 4 juta piksel (misalnya 2.000 × 2.000). Pada resolusi 10 m, itu
                  setara area sekitar 20 × 20 km. Potong dulu raster ke area kajian.
                </>,
                <>
                  Nilai NoData dibaca dari tag GDAL pada Band A. Piksel dengan jumlah A + B = 0
                  atau hasil di luar −1 sampai 1 juga dihitung sebagai NoData.
                </>,
                <>
                  Data Sentinel-2 L2A sejak 25 Januari 2022 memakai offset −1000 pada nilai
                  reflektan. Pakai koleksi <C>COPERNICUS/S2_SR_HARMONIZED</C> di Earth Engine
                  (offset sudah dikoreksi), atau kurangi 1000 dari nilai piksel jika mengunduh
                  dari Copernicus Browser. Tanpa koreksi ini, nilai indeks bergeser.
                </>,
              ]}
            />
            <H3>Menyiapkan band dari Google Earth Engine</H3>
            <P>
              Skrip berikut mengekspor B8 dan B4 sebagai dua GeoTIFF yang dijamin segrid karena
              memakai <C>region</C>, <C>scale</C>, dan <C>crs</C> yang sama:
            </P>
            <CodeBlock>{GEE_EXAMPLE}</CodeBlock>
            <H3>Membaca hasil</H3>
            <P>
              Hasilnya berupa jumlah piksel valid dan NoData, nilai minimum, maksimum, rata-rata,
              simpangan baku, serta histogram 10 kelas selebar 0,2 dari −1 sampai 1. Raster hasil
              indeks <b>belum digambar di peta</b>; yang tersedia saat ini adalah statistiknya.
            </P>
            <P>
              Sebagai patokan kasar NDVI: di bawah 0,2 umumnya air, lahan terbuka, atau
              bangunan; 0,2–0,5 vegetasi jarang atau tanaman muda; di atas 0,5 tajuk rapat.
              Ambang yang tepat bergantung pada sensor, musim, dan jenis tanaman, jadi kalibrasi
              dengan titik lapangan. Jika rata-rata NDVI di kebun justru negatif, kemungkinan
              besar Band A dan Band B tertukar.
            </P>
          </Section>

          {/* 10 ------------------------------------------------------------ */}
          <Section id="mce" no={10} title="Kesesuaian lahan (Land MCE)">
            <P>
              Tab <Ui>Kesesuaian Lahan</Ui> di menu Analisis menghitung skor kesesuaian dengan penjumlahan terbobot:
            </P>
            <CodeBlock>{`S = Σ (wᵢ × xᵢ)        wᵢ = bobotᵢ / Σ bobot`}</CodeBlock>
            <P>
              <C>xᵢ</C> adalah skor 0–100 yang Anda isi untuk setiap parameter. Bobot
              dinormalkan otomatis, jadi jumlahnya tidak harus 100; bobot 3-2-2 sama artinya
              dengan 43%-29%-29%. Bobot negatif dianggap 0.
            </P>
            <Note tone="warn" title="Modul ini belum membaca peta">
              MCE versi ini adalah kalkulator untuk <b>satu unit lahan</b>. Skor tiap parameter
              tidak diambil dari raster lereng, DEM, atau jaringan jalan, melainkan Anda
              tentukan sendiri dari hasil klasifikasi atau pengamatan. Untuk menilai beberapa
              lokasi, jalankan satu per satu dan buat laporan untuk masing-masing.
            </Note>
            <Steps
              items={[
                <>
                  Buka <Ui>Analisis</Ui> → tab <Ui>Kesesuaian Lahan</Ui>.
                </>,
                <>
                  Isi <Ui>Bobot</Ui> dan <Ui>Skor (0-100)</Ui> untuk lima parameter: Kemiringan
                  Lereng, Elevasi, Jarak ke Jalan, Jarak ke Sungai, Tutupan Lahan. Kolom skor
                  tidak membatasi angka, jadi pastikan sendiri nilainya di antara 0 dan 100.
                </>,
                <>
                  Klik <Ui>Hitung Kesesuaian Lahan</Ui>. Grafik di kanan menunjukkan sumbangan
                  setiap parameter terhadap skor akhir.
                </>,
              ]}
            />
            <H3>Kelas kesesuaian</H3>
            <Table
              head={['Skor', 'Kelas']}
              rows={[
                ['75 – 100', 'Sangat Sesuai (S1)'],
                ['55 – kurang dari 75', 'Cukup Sesuai (S2)'],
                ['35 – kurang dari 55', 'Sesuai Marginal (S3)'],
                ['di bawah 35', 'Tidak Sesuai (N)'],
              ]}
            />
            <H3>Contoh perhitungan dengan nilai bawaan</H3>
            <Table
              head={['Parameter', 'Bobot', 'w', 'Skor', 'w × skor']}
              rows={[
                ['Kemiringan Lereng', '30', '0,30', '80', '24,00'],
                ['Elevasi', '20', '0,20', '75', '15,00'],
                ['Jarak ke Jalan', '25', '0,25', '85', '21,25'],
                ['Jarak ke Sungai', '15', '0,15', '70', '10,50'],
                ['Tutupan Lahan', '10', '0,10', '65', '6,50'],
                [<b>Total</b>, <b>100</b>, <b>1,00</b>, '', <b>77,25 → S1</b>],
              ]}
            />
            <P>
              Ambang kelas di atas ditetapkan di aplikasi ini. Penamaan S1/S2/S3/N mengikuti
              kerangka FAO, tetapi batas angkanya perlu Anda sesuaikan dengan acuan komoditas
              yang Anda pakai sebelum hasilnya dikutip.
            </P>
          </Section>

          {/* 11 ------------------------------------------------------------ */}
          <Section id="compare" no={11} title="Membandingkan dua peta">
            <Steps
              items={[
                <>
                  Buka <Ui>Bandingkan</Ui>. Peta kiri awalnya Topo dan peta kanan Satellite,
                  keduanya berpusat di Yogyakarta.
                </>,
                <>
                  Ganti basemap masing-masing lewat pilihan <Ui>Kiri:</Ui> dan <Ui>Kanan:</Ui>.
                </>,
                'Geser, zoom, atau putar salah satu peta; peta lainnya ikut bergerak ke posisi yang sama.',
                <>
                  Pilih dua provinsi pada pilihan berlabel <Ui>vs</Ui>. Kotak hijau-toska
                  menampilkan luas keduanya dan selisih persen, dihitung sebagai (B − A) / A ×
                  100.
                </>,
              ]}
            />
            <List
              items={[
                'Memilih provinsi pertama menerbangkan kedua peta ke provinsi itu. Provinsi kedua hanya mengubah angka perbandingan.',
                'Luas dihitung dari poligon geoBoundaries yang sudah digeneralisasi, sehingga akan berbeda dari angka resmi BPS atau Kemendagri. Gunakan untuk perbandingan relatif.',
                'Papua Selatan, Papua Tengah, dan Papua Pegunungan memakai poligon Papua lama, sedangkan Papua Barat Daya memakai poligon Papua Barat lama. Membandingkan provinsi-provinsi itu akan memberi luas yang sama.',
                'Layer unggahan dan hasil analisis belum ditampilkan di halaman Bandingkan; yang dibandingkan hanya basemap.',
              ]}
            />
          </Section>

          {/* 12 ------------------------------------------------------------ */}
          <Section id="laporan" no={12} title="Laporan dan ekspor">
            <P>
              Laporan dibuat dari tombol <Ui>Buat Laporan</Ui> di setiap tab Analisis. Setiap
              klik membuat laporan baru, jadi hindari menekannya berkali-kali untuk hasil yang
              sama. Buka menu <Ui>Laporan</Ui> untuk melihatnya; jika ada lebih dari satu,
              pilih lewat tombol judul di bagian atas.
            </P>
            <P>
              Isi laporan: modul, waktu pembuatan, wilayah studi, CRS dan resolusi, metodologi,
              statistik, grafik, interpretasi, serta keterbatasan dan referensi.
            </P>
            <Table
              head={['Tombol', 'Hasil', 'Catatan']}
              rows={[
                [<Ui>CSV</Ui>, 'Judul, modul, wilayah, CRS, dan tabel statistik.', 'Bisa dibuka di Excel atau Google Sheets.'],
                [<Ui>GeoJSON</Ui>, 'Geometri hasil analisis.', 'Hanya ada untuk hasil analisis vektor.'],
                [<Ui>PDF</Ui>, 'Ringkasan teks laporan, ukuran A4.', 'Belum menyertakan gambar peta dan grafik. Tambahkan tangkapan layar peta jika diperlukan.'],
              ]}
            />
          </Section>

          {/* 13 ------------------------------------------------------------ */}
          <Section id="katalog" no={13} title="Katalog dataset">
            <P>
              Menu <Ui>Katalog</Ui> (dan tab <Ui>Katalog</Ui> di panel kiri halaman Peta) berisi
              metadata sumber data seperti BIG Ina-Geoportal, Sentinel-2 L2A, Sentinel-1 GRD,
              ESA WorldCover, GHSL, OpenStreetMap Geofabrik, dan DEM SRTM/Copernicus. Gunakan
              kotak <Ui>Cari dataset...</Ui> dan tombol kategori (Administrasi, Citra, Tutupan
              Lahan, DEM, Infrastruktur, Populasi) untuk menyaring.
            </P>
            <P>
              Katalog adalah daftar rujukan, bukan layer siap pakai. Untuk memakai datanya,
              ikuti tautan <Ui>Sumber</Ui>, unduh dan potong ke area kajian, ubah ke EPSG:4326,
              lalu unggah lewat menu Unggah. Periksa kolom lisensi sebelum memakai data untuk
              publikasi atau keperluan komersial.
            </P>
          </Section>

          {/* 14 ------------------------------------------------------------ */}
          <Section id="contoh" no={14} title="Contoh alur kerja lengkap">
            <P>
              Kasus: Anda punya daftar titik sampel lapangan di Sleman dan ingin tahu luas total
              area dalam radius 1 km dari titik-titik itu, lalu menyimpannya sebagai laporan.
              Untuk mencobanya tanpa data sendiri, pakai file <C>titik-survei-contoh.csv</C>{' '}
              dari tautan <Ui>Unduh contoh CSV</Ui> di menu Unggah.
            </P>
            <Steps
              items={[
                <>
                  Siapkan CSV dengan kolom <C>id</C>, <C>nama</C>, <C>lat</C>, <C>lon</C> seperti
                  contoh di bagian 7. Jika dibuat di Excel, periksa dengan Notepad bahwa
                  desimalnya titik.
                </>,
                <>
                  <Ui>Unggah</Ui> → seret file. Cocokkan <Ui>Jumlah Fitur</Ui> dengan jumlah
                  baris data. Jika ada peringatan "baris dilewati", perbaiki CSV-nya dulu.
                </>,
                <>
                  <Ui>Tampilkan di Peta</Ui>. Pastikan titik jatuh di Sleman. Klik satu
                  titik untuk memeriksa atributnya.
                </>,
                <>
                  <Ui>Analisis</Ui> → tab <Ui>Vektor</Ui>. Dataset: file CSV Anda. Metode:{' '}
                  <Ui>Buffer (Radius Geodesik)</Ui>, radius <C>1</C>. <Ui>Jalankan Analisis</Ui>.
                </>,
                <>
                  <Ui>Tampilkan di Peta</Ui>. Layer baru bernama "Hasil buffer (…)" muncul.
                  Buffer yang berdekatan masih saling bertampalan, sehingga Total Luas di langkah
                  ini masih menghitung area tumpang tindih dua kali.
                </>,
                <>
                  Kembali ke <Ui>Analisis</Ui>. Dataset: "Hasil buffer (…)". Metode:{' '}
                  <Ui>Dissolve Poligon</Ui>. <Ui>Jalankan Analisis</Ui>. <Ui>Total Luas</Ui>{' '}
                  sekarang adalah luas gabungan tanpa tumpang tindih.
                </>,
                <>
                  Klik <Ui>GeoJSON</Ui> untuk menyimpan poligonnya, lalu <Ui>Buat Laporan</Ui>.
                </>,
                <>
                  Buka <Ui>Laporan</Ui> → <Ui>PDF</Ui>. Simpan semua file sebelum menutup tab.
                </>,
              ]}
            />
          </Section>

          {/* 15 ------------------------------------------------------------ */}
          <Section id="masalah" no={15} title="Pemecahan masalah">
            <Table
              head={['Yang terlihat', 'Penyebab', 'Yang perlu dilakukan']}
              rows={[
                [
                  'Peta abu-abu tanpa basemap',
                  'Ubin Esri gagal dimuat: koneksi putus, atau jaringan kantor/kampus memblokir server.arcgisonline.com.',
                  'Periksa koneksi, coba jaringan lain, lalu muat ulang halaman.',
                ],
                [
                  'Batas provinsi tidak muncul',
                  'Layer disembunyikan lewat ikon mata, atau zoom di atas 9.',
                  'Klik ikon mata di panel Layer; perkecil peta sampai Z di bawah 9.',
                ],
                [
                  'Panel kanan tidak ada',
                  'Layar lebih sempit dari 768 px.',
                  'Perlebar jendela browser atau gunakan laptop/desktop.',
                ],
                [
                  '"Format tidak didukung…"',
                  'Ekstensi selain .zip, .geojson, .json, .csv, .tif, .tiff (misalnya .kml, .gpkg, atau .shp tanpa di-ZIP).',
                  'Konversi di QGIS ke GeoJSON, atau ZIP-kan komponen Shapefile.',
                ],
                [
                  '"File .shp tidak ditemukan di dalam arsip ZIP."',
                  'ZIP berisi ZIP lain, folder kosong, atau file lain.',
                  'Buat ulang ZIP dengan memilih file .shp, .shx, .dbf, .prj secara langsung.',
                ],
                [
                  '"File .prj tidak ditemukan…"',
                  'Shapefile tanpa informasi proyeksi.',
                  'Sertakan .prj, atau ekspor ulang ke EPSG:4326 di QGIS.',
                ],
                [
                  '"Format GeoJSON harus berupa FeatureCollection atau Feature."',
                  'File berisi geometri saja, TopoJSON, atau Esri JSON.',
                  'Ekspor ulang dari QGIS sebagai GeoJSON.',
                ],
                [
                  '"Kolom koordinat tidak ditemukan…"',
                  'Nama kolom tidak termasuk daftar yang dikenali.',
                  'Ganti nama kolom menjadi lat dan lon.',
                ],
                [
                  'Jumlah titik CSV lebih sedikit dari jumlah baris',
                  'Desimal pakai koma, koordinat di luar rentang, atau ada koma di dalam teks.',
                  'Lihat aturan CSV di bagian 7.',
                ],
                [
                  'Data tampil di lokasi aneh atau tidak tampil',
                  'Koordinat bukan WGS 84 (misalnya UTM), atau lintang-bujur tertukar.',
                  'Ekspor ulang ke EPSG:4326. Untuk CSV, periksa kolom lat berisi angka sekitar −11 sampai 6 di Indonesia.',
                ],
                [
                  '"Layer vektor belum tersedia…" di Analisis',
                  'Belum ada layer vektor; batas provinsi baru dimuat saat tombol ditekan.',
                  'Unggah data dulu, atau tekan Jalankan Analisis sekali lagi.',
                ],
                [
                  '"Ukuran raster melebihi batas 4 juta piksel…"',
                  'Raster terlalu besar untuk diproses di browser.',
                  'Potong ke area kajian (QGIS: Clip Raster by Extent) atau ekspor dengan region lebih kecil.',
                ],
                [
                  'Statistik indeks janggal (hampir semua NoData, atau tanda terbalik)',
                  'Raster tidak segrid, band tertukar, atau offset Sentinel-2 belum dikoreksi.',
                  'Lihat syarat file di bagian 9.',
                ],
                [
                  'Semua layer dan laporan hilang',
                  'Halaman dimuat ulang atau tab ditutup. Data memang hanya disimpan di memori.',
                  'Unggah ulang data. Biasakan mengunduh GeoJSON/PDF setelah analisis.',
                ],
              ]}
            />
          </Section>

          {/* 16 ------------------------------------------------------------ */}
          <Section id="batasan" no={16} title="Batasan versi ini">
            <P>Agar hasil tidak ditafsirkan berlebihan, berikut hal yang belum didukung:</P>
            <List
              items={[
                'Batas provinsi: 34 poligon geoBoundaries sebelum pemekaran Papua, bukan data resmi BIG. Batas kabupaten/kota belum tersedia.',
                'Pencarian nama: 38 provinsi, 10 kabupaten/kota, dan 2 kecamatan.',
                'GeoTIFF unggahan dan raster hasil indeks belum bisa ditampilkan di peta.',
                'Pemilih CRS di menu Unggah belum mereproyeksi data.',
                'Analisis vektor bekerja pada satu layer. Clip, intersect, union, dan spatial join antar-dua layer belum ada.',
                'MCE menilai satu unit lahan dengan skor yang diisi manual.',
                'Tidak ada penyimpanan: data hilang saat halaman dimuat ulang.',
                'Ekspor PDF hanya berisi teks.',
              ]}
            />
            <P>
              Butuh catatan teknis (CRS, rumus)? Lihat menu{' '}
              <Link to="/docs" className="text-teal-700 font-medium hover:underline">
                Docs
              </Link>
              .
            </P>
          </Section>
        </div>
      </div>

      <TutorialModal open={tourOpen} onOpenChange={setTourOpen} />
    </div>
  );
}
