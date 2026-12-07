import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import * as turf from '@turf/turf';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Play,
  Map as MapIcon,
  Download,
  FileText,
  Sliders,
} from 'lucide-react';
import { useMapStore } from '@/stores/mapStore';
import { useAnalysisStore, type AnalysisReportRecord } from '@/stores/analysisStore';
import type { VectorOperationType, VectorAnalysisOutput } from '@/engines/vector/vectorOps';
import { evaluateMCE, type MCEParameter, type MCEResult } from '@/engines/suitability/mce';
import {
  computeNormalizedDifferenceIndex,
  type SpectralIndexType,
  type SpectralIndexResult,
} from '@/engines/indices/remoteSensing';
import { fromArrayBuffer } from 'geotiff';
import { DEMO_LAYER_ID, loadDemoPoints } from '@/features/demo/demoData';

type AnalyzeSubmodule = 'custom' | 'urban' | 'plantation' | 'land';

const SUBMODULE_TABS: [AnalyzeSubmodule, string][] = [
  ['custom', 'Vektor'],
  ['plantation', 'Indeks Citra'],
  ['land', 'Kesesuaian Lahan'],
];

const SUBMODULE_INFO: Record<AnalyzeSubmodule, { title: string; body: string }> = {
  custom: {
    title: 'Analisis vektor',
    body: 'Buffer, luas dan panjang, dissolve, atau filter atribut pada satu layer titik, garis, atau poligon. Hasilnya bisa ditampilkan di peta, diunduh sebagai GeoJSON, atau dijadikan laporan.',
  },
  urban: {
    title: 'Analisis vektor',
    body: 'Buffer, luas dan panjang, dissolve, atau filter atribut pada satu layer.',
  },
  plantation: {
    title: 'Indeks citra',
    body: 'Menghitung NDVI, NDMI, NDRE, NDBI, atau NDWI dari dua GeoTIFF band tunggal yang segrid, lalu menampilkan statistik dan histogramnya. Contoh: Band A = B8 (NIR), Band B = B4 (merah) untuk NDVI Sentinel-2.',
  },
  land: {
    title: 'Kesesuaian lahan (MCE)',
    body: 'Kalkulator penjumlahan terbobot untuk satu unit lahan. Isi bobot dan skor 0–100 tiap parameter; bobot dinormalkan otomatis. Skor 75 ke atas = S1, 55 = S2, 35 = S3, di bawahnya N.',
  },
};

function initialSubmodule(params: URLSearchParams): AnalyzeSubmodule {
  const modul = params.get('modul');
  if (modul === 'lahan') return 'land';
  if (modul === 'citra') return 'plantation';
  return 'custom';
}

export function AnalyzePage() {
  const navigate = useNavigate();
  const layers = useMapStore((s) => s.layers);
  const addLayer = useMapStore((s) => s.addLayer);
  const flyTo = useMapStore((s) => s.flyTo);
  const loadProvincePolygons = useMapStore((s) => s.loadProvincePolygons);
  const addReport = useAnalysisStore((s) => s.addReport);

  const [searchParams] = useSearchParams();
  const isBufferDemo = searchParams.get('demo') === 'buffer';

  const [submodule, setSubmodule] = useState<AnalyzeSubmodule>(() =>
    initialSubmodule(searchParams)
  );
  const [selectedLayerId, setSelectedLayerId] = useState<string>(
    isBufferDemo ? DEMO_LAYER_ID : ''
  );
  const [vectorOp, setVectorOp] = useState<VectorOperationType>('buffer');
  const [bufferKm, setBufferKm] = useState<number>(isBufferDemo ? 1 : 5);
  const [filterKey, setFilterKey] = useState<string>('');
  const [filterValue, setFilterValue] = useState<string>('');
  const [demoLoading, setDemoLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [vectorResult, setVectorResult] = useState<VectorAnalysisOutput | null>(null);

  // Raster index state (GeoTIFF local bands)
  const [indexType, setIndexType] = useState<SpectralIndexType>('NDVI');
  const [bandAFile, setBandAFile] = useState<File | null>(null);
  const [bandBFile, setBandBFile] = useState<File | null>(null);
  const [rasterResult, setRasterResult] = useState<SpectralIndexResult | null>(null);

  // Land MCE state
  const [mceParams, setMceParams] = useState<MCEParameter[]>([
    { id: 'slope', label: 'Kemiringan Lereng (Slope)', weight: 30, score: 80 },
    { id: 'elevation', label: 'Elevasi', weight: 20, score: 75 },
    { id: 'road', label: 'Jarak ke Jalan', weight: 25, score: 85 },
    { id: 'river', label: 'Jarak ke Sungai', weight: 15, score: 70 },
    { id: 'landcover', label: 'Tutupan Lahan', weight: 10, score: 65 },
  ]);
  const [mceResult, setMceResult] = useState<MCEResult | null>(null);

  const vectorLayers = useMemo(
    () => layers.filter((l) => l.sourceType === 'geojson' && l.data),
    [layers]
  );
  const hasUserVector = vectorLayers.some((l) => l.category === 'user');

  const handleLoadDemo = async () => {
    setDemoLoading(true);
    const ok = await loadDemoPoints({ fly: false });
    setDemoLoading(false);
    if (ok) {
      setSelectedLayerId(DEMO_LAYER_ID);
      setVectorOp('buffer');
      setBufferKm(1);
    } else {
      setErrorMsg('Data contoh gagal dimuat. Periksa koneksi lalu coba lagi.');
    }
  };

  const activeLayer = useMemo(() => {
    const fallback = vectorLayers.find((l) => l.category === 'user') ?? vectorLayers[0];
    if (selectedLayerId) {
      return vectorLayers.find((l) => l.id === selectedLayerId) ?? fallback;
    }
    return fallback;
  }, [vectorLayers, selectedLayerId]);

  const handleRunVectorWorker = async () => {
    setErrorMsg(null);
    if (!activeLayer?.data) {
      await loadProvincePolygons();
      setErrorMsg('Layer vektor belum tersedia. Silakan unggah GeoJSON/SHP atau muat batas provinsi.');
      return;
    }

    setRunning(true);
    try {
      const worker = new Worker(
        new URL('../../workers/vector.worker.ts', import.meta.url),
        { type: 'module' }
      );

      const output = await new Promise<VectorAnalysisOutput>((resolve, reject) => {
        worker.onmessage = (e) => {
          worker.terminate();
          if (e.data.ok) resolve(e.data.result as VectorAnalysisOutput);
          else reject(new Error(String(e.data.error ?? 'Worker failed')));
        };
        worker.onerror = (err) => {
          worker.terminate();
          reject(new Error(err.message));
        };
        worker.postMessage({
          id: String(Date.now()),
          input: activeLayer.data,
          operation: vectorOp,
          params: { bufferKm, filterKey, filterValue },
        });
      });

      setVectorResult(output);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Analisis vektor gagal.');
    } finally {
      setRunning(false);
    }
  };

  const handleRunRasterIndex = async () => {
    setErrorMsg(null);
    if (!bandAFile || !bandBFile) {
      setErrorMsg('Pilih dua file GeoTIFF single-band (misal Band NIR/B8 dan Band Red/B4 untuk NDVI).');
      return;
    }

    setRunning(true);
    try {
      const [bufA, bufB] = await Promise.all([
        bandAFile.arrayBuffer(),
        bandBFile.arrayBuffer(),
      ]);
      const [tiffA, tiffB] = await Promise.all([
        fromArrayBuffer(bufA),
        fromArrayBuffer(bufB),
      ]);
      const [imgA, imgB] = await Promise.all([tiffA.getImage(), tiffB.getImage()]);
      const width = Math.min(imgA.getWidth(), imgB.getWidth());
      const height = Math.min(imgA.getHeight(), imgB.getHeight());

      if (width * height > 4_000_000) {
        throw new Error(
          'Ukuran raster melebihi batas 4 juta piksel di browser. Gunakan subset/clip AOI terlebih dahulu.'
        );
      }

      const [rasA, rasB] = await Promise.all([
        imgA.readRasters({ samples: [0] }),
        imgB.readRasters({ samples: [0] }),
      ]);

      const noData = imgA.getGDALNoData();
      const res = computeNormalizedDifferenceIndex(
        rasA[0] as Float32Array,
        rasB[0] as Float32Array,
        width,
        height,
        indexType,
        noData ?? null
      );
      setRasterResult(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses GeoTIFF.');
    } finally {
      setRunning(false);
    }
  };

  const handleRunMCE = () => {
    setErrorMsg(null);
    setMceResult(evaluateMCE(mceParams));
  };

  const handleAddVectorResultToMap = () => {
    if (!vectorResult) return;
    const id = `analysis-${vectorOp}-${Date.now()}`;
    addLayer({
      id,
      datasetId: id,
      name: `Hasil ${vectorOp} (${activeLayer?.name ?? 'Vektor'})`,
      category: 'user',
      visible: true,
      opacity: 0.8,
      sourceType: 'geojson',
      color: '#0F766E',
      strokeColor: '#0F172A',
      data: vectorResult.resultGeoJSON,
      attribution: 'Geointelligence Lab Analysis Output',
      legend: [{ label: `Output ${vectorOp}`, color: '#0F766E' }],
      removable: true,
    });
    try {
      const box = turf.bbox(vectorResult.resultGeoJSON) as [number, number, number, number];
      if (box.every((n) => Number.isFinite(n))) flyTo({ bbox: box });
    } catch {
      // ignore empty
    }
    navigate('/explore');
  };

  const handleDownloadGeoJSON = () => {
    if (!vectorResult) return;
    const blob = new Blob([JSON.stringify(vectorResult.resultGeoJSON, null, 2)], {
      type: 'application/geo+json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `geolab-${vectorOp}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveToReport = () => {
    const now = new Date().toISOString();
    let record: AnalysisReportRecord | null = null;

    if (submodule === 'custom' || submodule === 'urban') {
      if (!vectorResult) return;
      record = {
        id: `rep-${Date.now()}`,
        title: `Analisis ${vectorOp.toUpperCase()} — ${activeLayer?.name ?? 'Dataset Vektor'}`,
        module: submodule === 'urban' ? 'Urban Intelligence' : 'Custom Spatial',
        createdAt: now,
        studyArea: activeLayer?.name ?? 'Indonesia',
        inputDatasets: [activeLayer?.name ?? 'Vector Layer'],
        dataSources: [activeLayer?.attribution ?? 'Browser Local / Reference'],
        observationPeriod: 'Sesuai dataset input',
        spatialResolution: 'Vektor (Koordinat Geografis)',
        crs: 'EPSG:4326',
        methodology: `Operasi spasial ${vectorOp} dieksekusi di Web Worker menggunakan Turf.js di atas elipsoid WGS 84.`,
        parameters: { operation: vectorOp, bufferKm, filterKey, filterValue },
        statistics: [
          { label: 'Fitur Input', value: String(vectorResult.summary.inputFeatureCount) },
          { label: 'Fitur Output', value: String(vectorResult.summary.outputFeatureCount) },
          { label: 'Total Luas', value: `${vectorResult.summary.totalAreaKm2} km²` },
          { label: 'Total Panjang', value: `${vectorResult.summary.totalLengthKm} km` },
        ],
        resultGeoJSON: vectorResult.resultGeoJSON,
        interpretation: `Operasi ${vectorOp} menghasilkan ${vectorResult.summary.outputFeatureCount} fitur dengan total luas ${vectorResult.summary.totalAreaKm2} km².`,
        limitations: [
          'Akurasi geometri bergantung pada kualitas dan resolusi data input.',
          'Jika menggunakan batas referensi non-BIG, hasil tidak bersifat legal/resmi.',
        ],
        references: ['Turf.js Geodesic Spatial Analysis', 'EPSG:4326 WGS 84'],
      };
    } else if (submodule === 'plantation' && rasterResult) {
      record = {
        id: `rep-${Date.now()}`,
        title: `Analisis Indeks Spektral ${rasterResult.indexType}`,
        module: 'Plantation Intelligence',
        createdAt: now,
        studyArea: `${bandAFile?.name ?? 'Band A'} & ${bandBFile?.name ?? 'Band B'}`,
        inputDatasets: [bandAFile?.name ?? 'Band A', bandBFile?.name ?? 'Band B'],
        dataSources: ['User GeoTIFF Input'],
        observationPeriod: 'Sesuai tanggal akuisisi citra GeoTIFF',
        spatialResolution: `${rasterResult.width} × ${rasterResult.height} piksel`,
        crs: 'Sesuai GeoTIFF GeoKeys',
        methodology: `Kalkulasi floating-point ${rasterResult.indexType} dengan penanganan NoData dan penyebut nol.`,
        parameters: { indexType: rasterResult.indexType },
        statistics: [
          { label: 'Piksel Valid', value: String(rasterResult.validPixels) },
          { label: 'Minimum', value: rasterResult.min.toFixed(4) },
          { label: 'Maksimum', value: rasterResult.max.toFixed(4) },
          { label: 'Rata-rata', value: rasterResult.mean.toFixed(4) },
          { label: 'Std. Deviasi', value: rasterResult.stdDev.toFixed(4) },
        ],
        chartData: rasterResult.histogram.map((h) => ({ name: h.bin, value: h.count })),
        interpretation: `Nilai rata-rata ${rasterResult.indexType} adalah ${rasterResult.mean.toFixed(3)} (σ = ${rasterResult.stdDev.toFixed(3)}). Indikasi variasi spektral memerlukan verifikasi lapangan sebelum diagnosis agronomis.`,
        limitations: [
          'Tidak dilakukan cloud masking otomatis kecuali piksel sudah bernilai NoData.',
          'Anomali spektral merupakan indikasi statistik, bukan diagnosis kesehatan tanaman.',
        ],
        references: ['Sentinel-2 Spectral Index Definitions (ESA)'],
      };
    } else if (submodule === 'land' && mceResult) {
      record = {
        id: `rep-${Date.now()}`,
        title: 'Evaluasi Kesesuaian Lahan (Multi-Criteria Evaluation)',
        module: 'Land Intelligence',
        createdAt: now,
        studyArea: 'Parameter Evaluasi Pengguna',
        inputDatasets: mceParams.map((p) => p.label),
        dataSources: ['User-configured MCE weights & scores'],
        observationPeriod: 'Evaluasi Statis',
        spatialResolution: 'Skor Agregat Multi-Kriteria',
        crs: 'N/A (Skor Parameter)',
        methodology: 'Weighted Linear Combination: S = Σ(wᵢ × xᵢ) dengan normalisasi bobot Σwᵢ = 1.',
        parameters: Object.fromEntries(mceParams.map((p) => [p.label, `${p.weight}%`])),
        statistics: [
          { label: 'Skor Total', value: `${mceResult.totalScore} / 100` },
          { label: 'Kelas Kesesuaian', value: mceResult.suitabilityClass },
        ],
        chartData: mceResult.normalizedWeights.map((w) => ({
          name: w.label,
          value: w.contribution,
        })),
        interpretation: `Hasil evaluasi menghasilkan skor ${mceResult.totalScore} (${mceResult.suitabilityClass}).`,
        limitations: [
          'Bukan rekomendasi regulatif atau legal tanpa integrasi RTRW/aturan resmi terkait.',
        ],
        references: ['Multi-Criteria Evaluation (Weighted Overlay)'],
      };
    }

    if (record) {
      addReport(record);
      navigate('/report');
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden bg-slate-50">
      {/* Left Panel: Module & Parameters */}
      <aside className="w-full md:w-80 shrink-0 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 overflow-y-auto geo-scroll space-y-4">
        <div>
          <h1 className="text-sm font-semibold text-slate-900">Analisis</h1>
          <div className="grid grid-cols-3 gap-1 mt-2.5 bg-slate-100 p-0.5 rounded-lg">
            {SUBMODULE_TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSubmodule(key);
                  setErrorMsg(null);
                }}
                className={`px-1.5 py-1.5 rounded-md text-[11.5px] font-medium transition-colors ${
                  submodule === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-[11.5px] text-slate-500 leading-relaxed mt-2.5">
            {SUBMODULE_INFO[submodule].body}
          </p>
        </div>

        {isBufferDemo && (submodule === 'custom' || submodule === 'urban') && !vectorResult && (
          <div className="border-l-[3px] border-teal-500 bg-teal-50/60 rounded-r-lg px-3 py-2 text-[11.5px] text-teal-900 leading-relaxed">
            <b>Demo buffer.</b> Titik survei contoh dan radius 1 km sudah dipilih. Klik{' '}
            <b>Jalankan Analisis</b>, lalu <b>Tampilkan di Peta</b> untuk melihat hasilnya.
          </div>
        )}

        {(submodule === 'custom' || submodule === 'urban') && (
          <div className="space-y-3 border-t border-slate-100 pt-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Dataset Vektor Input
              </label>
              <select
                value={activeLayer?.id ?? ''}
                onChange={(e) => setSelectedLayerId(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                {vectorLayers.length === 0 && (
                  <option value="">(Belum ada layer, unggah data dulu)</option>
                )}
                {vectorLayers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Metode Analisis
              </label>
              <select
                value={vectorOp}
                onChange={(e) => setVectorOp(e.target.value as VectorOperationType)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="buffer">Buffer (Radius Geodesik)</option>
                <option value="area_stats">Kalkulasi Luas &amp; Panjang</option>
                <option value="dissolve">Dissolve Poligon</option>
                <option value="attribute_filter">Filter Atribut</option>
              </select>
            </div>

            {vectorOp === 'buffer' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Radius Buffer (km)
                </label>
                <input
                  type="number"
                  min={0.1}
                  step={0.5}
                  value={bufferKm}
                  onChange={(e) => setBufferKm(Number(e.target.value))}
                  className="w-full font-mono-geo text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                />
              </div>
            )}

            {vectorOp === 'attribute_filter' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Kolom</label>
                  <input
                    type="text"
                    value={filterKey}
                    placeholder="mis. jenis_lahan"
                    onChange={(e) => setFilterKey(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Nilai</label>
                  <input
                    type="text"
                    value={filterValue}
                    placeholder="mis. sawah"
                    onChange={(e) => setFilterValue(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={running}
              onClick={() => void handleRunVectorWorker()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{running ? 'Memproses di Web Worker...' : 'Jalankan Analisis'}</span>
            </button>
          </div>
        )}

        {submodule === 'plantation' && (
          <div className="space-y-3 border-t border-slate-100 pt-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Indeks Spektral
              </label>
              <select
                value={indexType}
                onChange={(e) => setIndexType(e.target.value as SpectralIndexType)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
              >
                <option value="NDVI">NDVI — (B8 - B4) / (B8 + B4)</option>
                <option value="NDMI">NDMI — (B8 - B11) / (B8 + B11)</option>
                <option value="NDRE">NDRE — (B8A - B5) / (B8A + B5)</option>
                <option value="NDBI">NDBI — (B11 - B8) / (B11 + B8)</option>
                <option value="NDWI">NDWI — (B3 - B8) / (B3 + B8)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                GeoTIFF Band A (misal B8 / NIR)
              </label>
              <input
                type="file"
                accept=".tif,.tiff"
                onChange={(e) => setBandAFile(e.target.files?.[0] ?? null)}
                className="w-full text-[11px] text-slate-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                GeoTIFF Band B (misal B4 / Red)
              </label>
              <input
                type="file"
                accept=".tif,.tiff"
                onChange={(e) => setBandBFile(e.target.files?.[0] ?? null)}
                className="w-full text-[11px] text-slate-600"
              />
            </div>
            <button
              type="button"
              disabled={running}
              onClick={() => void handleRunRasterIndex()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{running ? 'Menghitung Raster...' : 'Hitung Indeks Raster'}</span>
            </button>
          </div>
        )}

        {submodule === 'land' && (
          <div className="space-y-3 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <Sliders className="w-3.5 h-3.5 text-teal-600" />
              <span>Bobot &amp; Skor Parameter MCE</span>
            </div>
            <div className="space-y-2.5">
              {mceParams.map((p, idx) => (
                <div key={p.id} className="bg-slate-50 border border-slate-200/70 rounded-lg p-2.5 space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-800">{p.label}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-500">Bobot</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={p.weight}
                        onChange={(e) => {
                          const next = [...mceParams];
                          next[idx] = { ...p, weight: Number(e.target.value) };
                          setMceParams(next);
                        }}
                        className="w-full font-mono-geo text-xs bg-white border border-slate-200 rounded px-2 py-1"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Skor (0-100)</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={p.score}
                        onChange={(e) => {
                          const next = [...mceParams];
                          next[idx] = { ...p, score: Number(e.target.value) };
                          setMceParams(next);
                        }}
                        className="w-full font-mono-geo text-xs bg-white border border-slate-200 rounded px-2 py-1"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleRunMCE}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-teal-600 text-white hover:bg-teal-700"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Hitung Kesesuaian Lahan</span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-2.5 text-[11px]">
            {errorMsg}
          </div>
        )}
      </aside>

      {/* Center & Right Output Workspace */}
      <div className="flex-1 overflow-y-auto geo-scroll p-6 space-y-5">
        {(submodule === 'custom' || submodule === 'urban') && vectorResult && (
          <div className="max-w-4xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Hasil Operasi: {vectorResult.operation.toUpperCase()}
                </h2>
                <p className="text-xs text-slate-500">
                  Input: {activeLayer?.name} · CRS EPSG:4326
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAddVectorResultToMap}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-600 text-white hover:bg-teal-700"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Tampilkan di Peta</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadGeoJSON}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>GeoJSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveToReport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Buat Laporan</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatBox label="Fitur Input" value={String(vectorResult.summary.inputFeatureCount)} />
              <StatBox label="Fitur Output" value={String(vectorResult.summary.outputFeatureCount)} />
              <StatBox label="Total Luas" value={`${vectorResult.summary.totalAreaKm2} km²`} />
              <StatBox label="Total Panjang" value={`${vectorResult.summary.totalLengthKm} km`} />
            </div>
          </div>
        )}

        {submodule === 'plantation' && rasterResult && (
          <div className="max-w-4xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Hasil Indeks {rasterResult.indexType}
                </h2>
                <p className="text-xs text-slate-500">
                  {rasterResult.width} × {rasterResult.height} px · Valid: {rasterResult.validPixels} · NoData: {rasterResult.noDataPixels}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveToReport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Buat Laporan</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatBox label="Minimum" value={rasterResult.min.toFixed(4)} />
              <StatBox label="Maksimum" value={rasterResult.max.toFixed(4)} />
              <StatBox label="Rata-rata" value={rasterResult.mean.toFixed(4)} />
              <StatBox label="Std. Deviasi" value={rasterResult.stdDev.toFixed(4)} />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 h-72">
              <div className="text-xs font-semibold text-slate-700 mb-3">
                Distribusi Nilai {rasterResult.indexType}
              </div>
              <ResponsiveContainer width="100%" height="88%">
                <BarChart data={rasterResult.histogram}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="bin" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0D9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {submodule === 'land' && mceResult && (
          <div className="max-w-4xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Hasil Multi-Criteria Evaluation
                </h2>
                <p className="text-xs text-slate-500">
                  Kelas: {mceResult.suitabilityClass}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveToReport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Buat Laporan</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <StatBox label="Skor Kesesuaian" value={`${mceResult.totalScore} / 100`} />
              <StatBox label="Klasifikasi" value={mceResult.suitabilityClass} />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 h-72">
              <div className="text-xs font-semibold text-slate-700 mb-3">
                Kontribusi Parameter Tertimbang
              </div>
              <ResponsiveContainer width="100%" height="88%">
                <BarChart data={mceResult.normalizedWeights}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="contribution" fill="#0F172A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {((submodule === 'custom' || submodule === 'urban') && !vectorResult) ||
        (submodule === 'plantation' && !rasterResult) ||
        (submodule === 'land' && !mceResult) ? (
          <div className="h-full flex items-center justify-center">
            <div className="max-w-sm space-y-2.5 text-center">
              <div className="text-sm font-semibold text-slate-800">
                {SUBMODULE_INFO[submodule].title}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Atur parameter di panel kiri, lalu jalankan. Statistik, grafik, dan tombol
                ekspor akan muncul di sini.
              </p>
              {(submodule === 'custom' || submodule === 'urban') && !hasUserVector && (
                <div className="pt-1 space-y-2">
                  <p className="text-xs text-slate-500">
                    Belum ada data Anda. Coba dulu dengan 10 titik survei contoh.
                  </p>
                  <button
                    type="button"
                    disabled={demoLoading}
                    onClick={() => void handleLoadDemo()}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {demoLoading ? 'Memuat…' : 'Muat data contoh'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3.5">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className="font-mono-geo text-sm font-semibold text-slate-900 mt-1">
        {value}
      </div>
    </div>
  );
}
