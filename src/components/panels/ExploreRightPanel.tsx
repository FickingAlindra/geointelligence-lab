import { useMemo } from 'react';
import { Info, MapPin, List, ExternalLink, X } from 'lucide-react';
import { DATASET_CATALOG } from '@/data/catalog';
import { useMapStore } from '@/stores/mapStore';

interface ExploreRightPanelProps {
  onClose: () => void;
}

export function ExploreRightPanel({ onClose }: ExploreRightPanelProps) {
  const rightPanelTab = useMapStore((s) => s.rightPanelTab);
  const setRightPanelTab = useMapStore((s) => s.setRightPanelTab);
  const identifiedFeature = useMapStore((s) => s.identifiedFeature);
  const setIdentifiedFeature = useMapStore((s) => s.setIdentifiedFeature);
  const selectedRegion = useMapStore((s) => s.selectedRegion);
  const setSelectedRegion = useMapStore((s) => s.setSelectedRegion);
  const selectedDatasetId = useMapStore((s) => s.selectedDatasetId);
  const layers = useMapStore((s) => s.layers);

  const selectedDataset = useMemo(
    () =>
      DATASET_CATALOG.find((d) => d.id === selectedDatasetId) ?? DATASET_CATALOG[0],
    [selectedDatasetId]
  );

  const visibleLegendLayers = useMemo(
    () => layers.filter((l) => l.visible && l.legend && l.legend.length > 0),
    [layers]
  );

  return (
    <aside className="hidden md:flex absolute top-3 right-3 max-h-[calc(100%-7rem)] w-[272px] z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl shadow-lg flex-col overflow-hidden">
      <div className="flex items-center justify-between px-2.5 pt-2 pb-1.5 border-b border-slate-100 shrink-0">
        <div className="grid grid-cols-3 gap-0.5 bg-slate-100 p-0.5 rounded-lg flex-1 mr-1.5">
          <button
            type="button"
            onClick={() => setRightPanelTab('inspect')}
            className={`flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
              rightPanelTab === 'inspect'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-3 h-3" />
            <span>Inspeksi</span>
          </button>
          <button
            type="button"
            onClick={() => setRightPanelTab('metadata')}
            className={`flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
              rightPanelTab === 'metadata'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Info className="w-3 h-3" />
            <span>Metadata</span>
          </button>
          <button
            type="button"
            onClick={() => setRightPanelTab('legend')}
            className={`flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
              rightPanelTab === 'legend'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <List className="w-3 h-3" />
            <span>Legenda</span>
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Tutup panel"
          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-auto overflow-y-auto geo-scroll p-3 min-h-0 space-y-3">
        {rightPanelTab === 'inspect' && (
          <>
            <section className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">
                  Wilayah Terpilih
                </span>
                {selectedRegion && (
                  <button
                    type="button"
                    onClick={() => setSelectedRegion(null)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {selectedRegion ? (
                <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-2.5 space-y-1 text-xs">
                  <div className="font-semibold text-slate-900">{selectedRegion.name}</div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Kode {selectedRegion.code}</span>
                    <span className="font-mono-geo">
                      {selectedRegion.center[1].toFixed(3)}, {selectedRegion.center[0].toFixed(3)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">Belum ada wilayah dipilih.</p>
              )}
            </section>

            <div className="h-px bg-slate-100" />

            <section className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500">
                  Atribut Fitur
                </span>
                {identifiedFeature && (
                  <button
                    type="button"
                    onClick={() => setIdentifiedFeature(null)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {identifiedFeature ? (
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-900">
                    {identifiedFeature.layerName}
                  </div>
                  <div className="border border-slate-200/80 rounded-lg overflow-hidden">
                    <table className="w-full text-[11px]">
                      <tbody>
                        {Object.entries(identifiedFeature.properties).map(([k, v]) => (
                          <tr
                            key={k}
                            className="border-b border-slate-100 last:border-b-0"
                          >
                            <td className="px-2 py-1.5 text-slate-500 bg-slate-50/70 w-1/3 break-all">
                              {k}
                            </td>
                            <td className="px-2 py-1.5 font-mono-geo text-slate-900 break-all">
                              {String(v)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Klik titik atau objek pada peta untuk melihat atributnya.
                </p>
              )}
            </section>
          </>
        )}

        {rightPanelTab === 'metadata' && (
          <section className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 leading-snug">
                {selectedDataset.name}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                {selectedDataset.description}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-2.5 space-y-2 text-[11px]">
              <MetaRow label="Penyedia" value={selectedDataset.provider} />
              <MetaRow label="Resolusi" value={selectedDataset.resolution} />
              <MetaRow label="Periode" value={selectedDataset.temporalCoverage} />
              <MetaRow label="CRS" value={selectedDataset.crs} mono />
              <MetaRow label="Lisensi" value={selectedDataset.license} />
            </div>

            <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-2.5 text-[11px] text-slate-600 leading-relaxed">
              {selectedDataset.limitations}
            </div>

            {selectedDataset.endpoint.startsWith('http') && (
              <a
                href={selectedDataset.endpoint}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
              >
                <span>Buka Sumber</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </section>
        )}

        {rightPanelTab === 'legend' && (
          <section className="space-y-2">
            {visibleLegendLayers.length === 0 ? (
              <p className="text-xs text-slate-400">Tidak ada legenda aktif.</p>
            ) : (
              visibleLegendLayers.map((layer) => (
                <div
                  key={layer.id}
                  className="bg-slate-50/70 border border-slate-200/70 rounded-lg p-2.5 space-y-2"
                >
                  <div className="text-xs font-medium text-slate-900">{layer.name}</div>
                  <div className="space-y-1.5">
                    {layer.legend?.map((item) => (
                      <div key={item.label} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-slate-700">{item.label}</span>
                        </div>
                        {item.valueRange && (
                          <span className="font-mono-geo text-[10px] text-slate-500">
                            {item.valueRange}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>
        )}
      </div>
    </aside>
  );
}

function MetaRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] text-slate-400">{label}</span>
      <span className={`text-slate-800 ${mono ? 'font-mono-geo' : ''}`}>{value}</span>
    </div>
  );
}
