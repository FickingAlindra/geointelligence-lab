# GEOINTELLIGENCE LAB

**Explore. Analyze. Understand.**

Indonesia-wide Geospatial Intelligence & Decision Support Platform — a browser-first static WebGIS built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **MapLibre GL JS**, **Turf.js**, **GeoTIFF.js**, **shpjs**, **Recharts**, **jsPDF**, and **Zustand**.

---

## 1. Current Implementation Status

### Implemented Modules
- **Beranda (`src/features/home/HomePage.tsx`, route `/`)**:
  - Plain-language explanation of what the app does, four one-click demos, workflow, and an honest "fits / not yet" list.
  - Demo data: `public/data/demo/titik-survei-contoh.geojson` and `.csv` (10 fictitious survey points near Depok, Sleman), loaded through `src/features/demo/demoData.ts`. `/analyze?demo=buffer` preselects the demo layer with a 1 km buffer; `/analyze?modul=lahan` opens the MCE tab.
- **Navigation**: Indonesian labels in workflow order (Peta, Unggah, Analisis, Laporan, Bandingkan, Katalog), defined once in `src/components/layout/navItems.ts`. `/docs` is linked from the guide instead of the top bar.
- **Explore (`src/features/explore/ExplorePage.tsx`)**:
  - Full-bleed MapLibre GL JS canvas centered on Indonesia with floating collapsible panels (`ExploreLeftPanel`, `ExploreRightPanel`).
  - Watermark-free Esri basemaps (`Light Gray`, `Streets`, `Topo`, `Satellite`) in `src/data/basemaps.ts`.
  - Real Indonesia province boundaries loaded from `public/data/administrative/indonesia-provinces.geojson` (**geoBoundaries IDN ADM1**, ODbL 1.0, 34 legacy polygons mapped via `PROVINCE_CODE_TO_ISO` in `src/data/indonesiaAdmin.ts`). *Note: Not official BIG legal boundaries.*
  - Search by 38 provinces, sample regencies/districts, or `lat, lon` (EPSG:4326) coordinates (`RegionSearchBar.tsx`).
  - Layer Manager (visibility toggle, opacity slider, layer ordering, metadata shortcut, remove).
  - Geodesic distance and area measurement tools powered by `@turf/turf`.
  - Feature identification popup + attribute inspector, dataset metadata viewer, cartographic legend.
- **Panduan (`src/features/guide/GuidePage.tsx`, route `/panduan`)**:
  - Full user tutorial in Indonesian (16 sections): every module step by step, file preparation rules per format, a worked end-to-end example, troubleshooting keyed to the app's actual error messages, and known limitations. The 4-step quick tour (`TutorialModal.tsx`) is opened from this page.
- **Upload (`src/features/upload/UploadPage.tsx`, `src/utils/fileParsers.ts`)**:
  - Browser-side local parsing (no server upload) for:
    - **Shapefile (.zip)** via `shpjs` & `JSZip` (checks `.shp`, `.shx`, `.dbf`, `.prj` + manual CRS override if `.prj` is missing).
    - **GeoJSON** (`.geojson`, `.json`).
    - **GeoTIFF** (`.tif`, `.tiff`) metadata inspection via `geotiff`.
    - **CSV** with auto-detected `lat`/`lon` columns.
  - Attribute table preview and one-click **Tampilkan di Peta Explore**.
- **Analyze (`src/features/analyze/AnalyzePage.tsx`)**:
  - **Custom Spatial & Urban** (`src/engines/vector/vectorOps.ts`, `src/workers/vector.worker.ts`): Buffer, Area & Length calculation, Dissolve, Attribute Filter running in a Web Worker.
  - **Plantation Intelligence** (`src/engines/indices/remoteSensing.ts`): Floating-point spectral indices (`NDVI`, `NDMI`, `NDRE`, `NDBI`, `NDWI`) from two local GeoTIFF bands with NoData & zero-denominator handling, statistics, and Recharts histogram. Includes `computeZScoreAnomalies`.
  - **Land Intelligence** (`src/engines/suitability/mce.ts`): Multi-Criteria Evaluation (Weighted Overlay `S = Σ(wᵢ × xᵢ)`) with user-editable weights/scores and contribution chart.
- **Compare (`src/features/compare/ComparePage.tsx`)**:
  - Two synchronized side-by-side MapLibre GL JS maps with independent basemap selectors + geodesic area comparison between Indonesian provinces.
- **Report (`src/features/reports/ReportPage.tsx`)**:
  - Structured analytical report viewer (`useAnalysisStore`) with **CSV**, **GeoJSON**, and **PDF** (`jsPDF`) export.
- **Data Catalog & Docs (`src/features/data/DataCatalogPage.tsx`, `src/features/docs/DocumentationPage.tsx`)**:
  - Verified metadata catalog (`src/data/catalog.ts`) for BIG Ina-Geoportal, Sentinel-2 L2A STAC, Sentinel-1 GRD, ESA WorldCover, GHSL, OSM Geofabrik, and SRTM/Copernicus DEM.

---

## 2. Roadmap for Next AI / Developer

1. **Administrative Boundaries (ADM2 & 38-Province Split)**:
   - Upgrade `public/data/administrative/indonesia-provinces.geojson` to a 38-province dataset (including Papua Selatan, Tengah, Pegunungan, Barat Daya) and add on-demand ADM2 (Kabupaten/Kota) GeoJSON loading.
2. **Raster Map Visualization & Zonal Statistics**:
   - Render computed `Float32Array` spectral indices (NDVI/NDMI/etc.) as georeferenced colorized canvas/image overlays on MapLibre (`image` source), and implement polygon-over-raster **Zonal Statistics** in a dedicated `src/workers/raster.worker.ts`.
3. **Multi-Layer Vector Operations**:
   - Add `Clip`, `Intersect`, `Union`, `Difference`, `Spatial Join`, and `Point-in-Polygon` (selecting Layer A + Layer B) in `vectorOps.ts`.
4. **Copernicus STAC Adapter**:
   - Implement a live metadata search client against `https://stac.dataspace.copernicus.eu/v1/search` in `src/data/adapters/` to query Sentinel-2 scenes by AOI & date/cloud-cover.
5. **QA & Testing (`tests/`)**:
   - Add Vitest unit tests comparing Buffer, Area, Dissolve, NDVI, NDMI, and MCE outputs against QGIS / geodesic reference benchmarks.
   - Add dynamic `import()` code-splitting in `router.tsx` to reduce initial bundle chunk size.

---

## 3. Folder Structure

```text
geointelligence-lab/
├── public/data/administrative/   # indonesia-provinces.geojson (geoBoundaries ADM1)
├── src/
│   ├── app/                      # App.tsx, router.tsx
│   ├── components/
│   │   ├── common/               # TutorialModal.tsx, PhaseStatusView.tsx
│   │   ├── layout/               # AppLayout.tsx, Header.tsx
│   │   ├── map/                  # MapCanvas.tsx, MapBottomBar.tsx
│   │   └── panels/               # ExploreLeftPanel, ExploreRightPanel, RegionSearchBar
│   ├── data/                     # basemaps.ts, catalog.ts, indonesiaAdmin.ts
│   ├── engines/                  # vector/vectorOps.ts, indices/remoteSensing.ts, suitability/mce.ts
│   ├── features/                 # explore/, analyze/, compare/, data/, upload/, reports/, docs/, guide/
│   ├── stores/                   # mapStore.ts, analysisStore.ts
│   ├── styles/                   # index.css
│   ├── types/                    # geo.ts
│   ├── utils/                    # fileParsers.ts
│   └── workers/                  # vector.worker.ts
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vercel.json
```

---

## 4. Running Locally & Building

```bash
# Install dependencies
npm install

# Start development server (default: http://localhost:5173)
npm run dev

# Type-check & production build
npm run typecheck
npm run build
```

> **Note:** If `localhost:5173` shows "This site can't be reached", make sure `npm run dev` is actively running in your terminal inside `geointelligence-lab/`.

---

## 5. Panduan Pengguna

Tutorial lengkap ada di dalam aplikasi: klik tombol **Panduan** di kanan atas, atau buka `/panduan`.
Isinya ditulis dari perilaku kode yang sebenarnya, jadi bila Anda mengubah perilaku sebuah modul
(misalnya menambah reproyeksi CRS di Upload atau menampilkan raster di peta), perbarui juga bagian
terkait di `src/features/guide/GuidePage.tsx`, terutama bagian **Pemecahan masalah** dan
**Batasan versi ini**.

---

## 6. Deploy ke Vercel

Aplikasi ini sepenuhnya statis (hasil `vite build` di folder `dist/`), jadi tidak perlu server atau
environment variable. `vercel.json` sudah berisi perintah build, folder output, dan aturan
*rewrite* agar URL seperti `/analyze` atau `/panduan` tidak 404 saat di-refresh. File statis seperti
`/data/administrative/indonesia-provinces.geojson` tetap dilayani langsung karena Vercel memeriksa
file yang ada sebelum menerapkan rewrite.

### Sebelum deploy

```bash
npm install
npm run typecheck
npm run build      # harus selesai tanpa error
npm run preview    # cek hasil build di http://localhost:4173, termasuk refresh di /panduan
```

### Cara A — lewat GitHub (disarankan, deploy otomatis setiap push)

1. Buat repositori baru di GitHub (boleh private), lalu dari folder proyek:
   ```bash
   git init
   git add .
   git commit -m "Geointelligence Lab"
   git branch -M main
   git remote add origin https://github.com/<username>/geointelligence-lab.git
   git push -u origin main
   ```
   `.gitignore` sudah mencegah `node_modules/` dan `dist/` ikut ter-commit.
2. Masuk ke https://vercel.com → **Add New… → Project** → pilih repositori tadi → **Import**.
3. Vercel membaca `vercel.json`. Pastikan isiannya:
   - Framework Preset: **Vite**
   - Root Directory: folder yang berisi `package.json` (jika repo Anda berisi subfolder
     `geointelligence-lab/`, isi dengan subfolder itu)
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Klik **Deploy**. Setelah selesai, situs tersedia di `https://<nama-proyek>.vercel.app`.
5. Setiap `git push` ke `main` memicu deploy produksi baru; push ke branch lain menghasilkan URL
   preview tersendiri.

### Cara B — lewat Vercel CLI (tanpa GitHub)

```bash
npm install -g vercel
vercel login
vercel          # deploy preview pertama; jawab pertanyaan setup, terima nilai default
vercel --prod   # deploy ke domain produksi
```

### Setelah deploy, periksa

- Buka `https://<nama-proyek>.vercel.app/panduan` lalu tekan refresh. Jika muncul 404, berarti
  `vercel.json` tidak ikut terbaca (biasanya karena Root Directory salah).
- Di Explore, tampilkan layer **Batas Provinsi**. Jika tidak muncul, buka DevTools → Network dan
  pastikan `indonesia-provinces.geojson` berstatus 200.
- Uji Upload dan Analyze → Custom Spatial (Web Worker harus berjalan; error worker terlihat di
  Console).

### Masalah yang sering terjadi

| Gejala | Penyebab | Solusi |
|---|---|---|
| Build gagal di tahap `tsc -b` | Error TypeScript yang lolos di mode dev | Jalankan `npm run build` lokal, perbaiki error yang sama |
| Build gagal karena versi Node | Node di Vercel terlalu lama untuk Vite 6 | Project Settings → Build and Deployment → Node.js Version → pilih 20.x atau 22.x |
| `npm install` gagal karena konflik peer dependency | Lockfile tidak sinkron | Jalankan `npm install` lokal, commit `package-lock.json` yang baru |
| Halaman putih | Error JavaScript saat runtime | Buka Console browser; biasanya path impor salah besar-kecil hurufnya (Vercel berjalan di Linux yang peka huruf besar-kecil) |
| Basemap kosong hanya di jaringan tertentu | `server.arcgisonline.com` diblokir jaringan | Bukan masalah deploy; coba jaringan lain |

### Domain sendiri (opsional)

Project → **Settings → Domains → Add**, masukkan domain Anda, lalu tambahkan record DNS yang
diminta Vercel (CNAME untuk subdomain, atau A record untuk domain utama) di penyedia domain.
