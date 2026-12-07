import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import * as turf from '@turf/turf';
import {
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Map as MapIcon,
  FileSpreadsheet,
} from 'lucide-react';
import {
  parseShapefileZip,
  parseGeoJSONFile,
  parseCSVFile,
  parseGeoTIFFFile,
  type ParsedUploadResult,
} from '@/utils/fileParsers';
import { useMapStore } from '@/stores/mapStore';
import { useAnalysisStore } from '@/stores/analysisStore';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadPage() {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedUpload, setSelectedUpload] = useState<ParsedUploadResult | null>(null);
  const [manualCRS, setManualCRS] = useState('EPSG:4326');

  const navigate = useNavigate();
  const addLayer = useMapStore((s) => s.addLayer);
  const flyTo = useMapStore((s) => s.flyTo);
  const uploads = useAnalysisStore((s) => s.uploads);
  const addUpload = useAnalysisStore((s) => s.addUpload);
  const updateUploadCRS = useAnalysisStore((s) => s.updateUploadCRS);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      const name = file.name.toLowerCase();

      setLoading(true);
      setErrorMsg(null);
      try {
        let result: ParsedUploadResult;
        if (name.endsWith('.zip')) {
          result = await parseShapefileZip(file);
        } else if (name.endsWith('.geojson') || name.endsWith('.json')) {
          result = await parseGeoJSONFile(file);
        } else if (name.endsWith('.csv')) {
          result = await parseCSVFile(file);
        } else if (name.endsWith('.tif') || name.endsWith('.tiff')) {
          result = await parseGeoTIFFFile(file);
        } else {
          throw new Error(
            'Format tidak didukung. Gunakan Shapefile (.zip), GeoJSON (.geojson/.json), GeoTIFF (.tif/.tiff), atau CSV (.csv).'
          );
        }
        addUpload(result);
        setSelectedUpload(result);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca file.');
      } finally {
        setLoading(false);
      }
    },
    [addUpload]
  );

  const handleAddToMap = (item: ParsedUploadResult) => {
    if (!item.geojson) return;
    const id = `user-${item.fileName.replace(/[^a-zA-Z0-9]/g, '-')}`;
    addLayer({
      id,
      datasetId: id,
      name: item.fileName,
      category: 'user',
      visible: true,
      opacity: 0.85,
      sourceType: 'geojson',
      color: '#0D9488',
      strokeColor: '#0F172A',
      data: item.geojson,
      attribution: 'User Local Upload (Browser-side)',
      legend: [{ label: item.fileName, color: '#0D9488' }],
      removable: true,
    });

    try {
      const box = turf.bbox(item.geojson) as [number, number, number, number];
      if (box.every((n) => Number.isFinite(n))) {
        flyTo({ bbox: box });
      }
    } catch {
      // Ignore bbox errors on empty geometries
    }
    navigate('/explore');
  };

  const previewRows = useMemo(() => {
    if (!selectedUpload?.geojson) return [];
    return selectedUpload.geojson.features.slice(0, 15).map((f) => f.properties ?? {});
  }, [selectedUpload]);

  return (
    <div className="flex-1 overflow-y-auto geo-scroll bg-slate-50 p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Unggah Data Geospasial Lokal
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh file diproses lokal di browser tanpa dikirim ke server.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono-geo text-slate-500">
            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">SHP .zip</span>
            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">.geojson</span>
            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">.tif</span>
            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">.csv</span>
          </div>
        </div>

        {/* Drag & Drop Zone */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`block border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            dragging
              ? 'border-teal-600 bg-teal-50/60'
              : 'border-slate-300 bg-white hover:border-teal-500'
          }`}
        >
          <input
            type="file"
            accept=".zip,.geojson,.json,.csv,.tif,.tiff"
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />
          <UploadCloud className="w-8 h-8 text-teal-600 mx-auto mb-2.5" />
          <div className="text-sm font-medium text-slate-900">
            {loading ? 'Memproses file di browser...' : 'Tarik & lepas file di sini, atau klik untuk memilih'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Mendukung Shapefile (ZIP berisi SHP, SHX, DBF, PRJ), GeoJSON, GeoTIFF, dan CSV (lat/lon)
          </div>
        </label>

        <p className="text-xs text-slate-500 -mt-3">
          Belum punya file untuk dicoba?{' '}
          <a
            href="/data/demo/titik-survei-contoh.csv"
            download
            className="font-medium text-teal-700 hover:underline"
          >
            Unduh contoh CSV
          </a>{' '}
          (10 titik fiktif di Sleman), lalu seret file itu ke kotak di atas.
        </p>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 text-xs flex items-center gap-2">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Uploaded Files & Validation Details */}
        {selectedUpload && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {selectedUpload.fileName}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {selectedUpload.format} · {formatBytes(selectedUpload.fileSizeBytes)}
                  </div>
                </div>
                {selectedUpload.validationStatus === 'valid' ? (
                  <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
                ) : selectedUpload.validationStatus === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                )}
              </div>

              <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Geometri</span>
                  <span className="font-medium text-slate-900">{selectedUpload.geometryType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Jumlah Fitur</span>
                  <span className="font-mono-geo text-slate-900">{selectedUpload.featureCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Atribut</span>
                  <span className="font-mono-geo text-slate-900">{selectedUpload.attributeCount}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 shrink-0">CRS</span>
                  <span className="font-mono-geo text-slate-900 text-right truncate">
                    {selectedUpload.crs}
                  </span>
                </div>
              </div>

              {!selectedUpload.crsKnown && (
                <div className="bg-amber-50 border border-amber-200/80 rounded-lg p-3 space-y-2">
                  <div className="text-[11px] font-medium text-amber-800">
                    CRS tidak terdeteksi. Tentukan CRS manual:
                  </div>
                  <div className="flex gap-1.5">
                    <select
                      value={manualCRS}
                      onChange={(e) => setManualCRS(e.target.value)}
                      className="flex-1 text-xs bg-white border border-amber-300 rounded-md px-2 py-1"
                    >
                      <option value="EPSG:4326">EPSG:4326 (WGS 84)</option>
                      <option value="EPSG:32748">EPSG:32748 (UTM 48S)</option>
                      <option value="EPSG:32749">EPSG:32749 (UTM 49S)</option>
                      <option value="EPSG:32750">EPSG:32750 (UTM 50S)</option>
                      <option value="EPSG:3857">EPSG:3857 (Web Mercator)</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        updateUploadCRS(selectedUpload.fileName, manualCRS);
                        setSelectedUpload({
                          ...selectedUpload,
                          crs: manualCRS,
                          crsKnown: true,
                        });
                      }}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-700 text-white hover:bg-amber-800"
                    >
                      Set
                    </button>
                  </div>
                </div>
              )}

              {(selectedUpload.warnings.length > 0 || selectedUpload.errors.length > 0) && (
                <div className="space-y-1 text-[11px]">
                  {selectedUpload.errors.map((e) => (
                    <div key={e} className="text-red-600">• {e}</div>
                  ))}
                  {selectedUpload.warnings.map((w) => (
                    <div key={w} className="text-amber-700">• {w}</div>
                  ))}
                </div>
              )}

              {selectedUpload.geojson && (
                <button
                  type="button"
                  onClick={() => handleAddToMap(selectedUpload)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-teal-600 text-white hover:bg-teal-700 transition-colors"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Tampilkan di Peta</span>
                </button>
              )}
            </div>

            {/* Attribute Table Preview */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 flex flex-col min-w-0">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-teal-600" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Pratinjau Tabel Atribut
                  </h2>
                </div>
                <span className="text-[11px] text-slate-400">
                  Menampilkan maks. 15 baris pertama
                </span>
              </div>

              {previewRows.length > 0 ? (
                <div className="overflow-x-auto geo-scroll border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        {selectedUpload.attributeKeys.slice(0, 8).map((k) => (
                          <th key={k} className="px-3 py-2 font-medium whitespace-nowrap">
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((row, idx) => (
                        <tr key={idx} className="border-b border-slate-100 last:border-b-0">
                          {selectedUpload.attributeKeys.slice(0, 8).map((k) => (
                            <td
                              key={k}
                              className="px-3 py-1.5 font-mono-geo text-[11px] text-slate-800 whitespace-nowrap max-w-[180px] truncate"
                            >
                              {String(row[k] ?? '—')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : selectedUpload.rasterMeta ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-600 space-y-1.5">
                  <div>Dimensi: <span className="font-mono-geo text-slate-900">{selectedUpload.rasterMeta.width} × {selectedUpload.rasterMeta.height} px</span></div>
                  <div>Jumlah Band: <span className="font-mono-geo text-slate-900">{selectedUpload.rasterMeta.samplesPerPixel}</span></div>
                  <div>NoData: <span className="font-mono-geo text-slate-900">{selectedUpload.rasterMeta.noDataValue ?? 'Tidak didefinisikan'}</span></div>
                  <div>BBox: <span className="font-mono-geo text-slate-900">{selectedUpload.rasterMeta.bbox ? selectedUpload.rasterMeta.bbox.map((v) => v.toFixed(4)).join(', ') : '—'}</span></div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">Tidak ada atribut tabel untuk ditampilkan.</p>
              )}
            </div>
          </div>
        )}

        {/* Session Upload History */}
        {uploads.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h3 className="text-xs font-semibold text-slate-700 mb-2.5">
              Dataset Terunggah Sesi Ini ({uploads.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {uploads.map((u) => (
                <button
                  key={u.fileName}
                  type="button"
                  onClick={() => setSelectedUpload(u)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                    selectedUpload?.fileName === u.fileName
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {u.fileName}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
