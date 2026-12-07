import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Trash2,
  Database,
  Layers,
  MapPin,
  Info,
  X,
} from 'lucide-react';
import { DATASET_CATALOG } from '@/data/catalog';
import { ALL_ADMIN_REGIONS } from '@/data/indonesiaAdmin';
import { useMapStore } from '@/stores/mapStore';
import { loadDemoPoints } from '@/features/demo/demoData';

type LeftTab = 'layers' | 'catalog' | 'admin';

interface ExploreLeftPanelProps {
  onClose: () => void;
}

export function ExploreLeftPanel({ onClose }: ExploreLeftPanelProps) {
  const [activeTab, setActiveTab] = useState<LeftTab>('layers');
  const [adminFilter, setAdminFilter] = useState('');
  const [catalogFilter, setCatalogFilter] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);

  const layers = useMapStore((s) => s.layers);
  const toggleLayerVisibility = useMapStore((s) => s.toggleLayerVisibility);
  const setLayerOpacity = useMapStore((s) => s.setLayerOpacity);
  const moveLayerOrder = useMapStore((s) => s.moveLayerOrder);
  const removeLayer = useMapStore((s) => s.removeLayer);
  const setSelectedDatasetId = useMapStore((s) => s.setSelectedDatasetId);
  const setRightPanelTab = useMapStore((s) => s.setRightPanelTab);
  const selectedRegion = useMapStore((s) => s.selectedRegion);
  const setSelectedRegion = useMapStore((s) => s.setSelectedRegion);
  const flyTo = useMapStore((s) => s.flyTo);

  const sortedLayers = useMemo(
    () => [...layers].sort((a, b) => b.order - a.order),
    [layers]
  );
  const hasUserData = layers.some((l) => l.category === 'user');

  const filteredRegions = useMemo(() => {
    const q = adminFilter.trim().toLowerCase();
    if (!q) return ALL_ADMIN_REGIONS;
    return ALL_ADMIN_REGIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        (r.parentName && r.parentName.toLowerCase().includes(q))
    );
  }, [adminFilter]);

  const filteredCatalog = useMemo(() => {
    const q = catalogFilter.trim().toLowerCase();
    if (!q) return DATASET_CATALOG;
    return DATASET_CATALOG.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.provider.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [catalogFilter]);

  return (
    <aside className="absolute top-3 left-3 max-h-[calc(100%-3.5rem)] w-[260px] z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl shadow-lg flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-2.5 pt-2 pb-1.5 border-b border-slate-100 shrink-0">
        <div className="grid grid-cols-3 gap-0.5 bg-slate-100 p-0.5 rounded-lg flex-1 mr-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('layers')}
            className={`flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
              activeTab === 'layers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Layer</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
              activeTab === 'catalog'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-3 h-3" />
            <span>Katalog</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`flex items-center justify-center gap-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
              activeTab === 'admin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-3 h-3" />
            <span>Wilayah</span>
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

      <div className="flex-auto overflow-y-auto geo-scroll p-2.5 min-h-0">
        {activeTab === 'layers' && (
          <div className="space-y-2">
            {!hasUserData && (
              <div className="border border-dashed border-slate-300 rounded-lg p-3 space-y-2">
                <p className="text-[11.5px] text-slate-600 leading-relaxed">
                  Belum ada data Anda di peta. Unggah file, atau muat titik contoh untuk
                  mencoba.
                </p>
                <div className="flex gap-1.5">
                  <Link
                    to="/upload"
                    className="flex-1 text-center px-2 py-1.5 rounded-md text-[11px] font-medium bg-slate-900 text-white hover:bg-slate-800"
                  >
                    Unggah file
                  </Link>
                  <button
                    type="button"
                    disabled={demoLoading}
                    onClick={async () => {
                      setDemoLoading(true);
                      await loadDemoPoints();
                      setDemoLoading(false);
                    }}
                    className="flex-1 px-2 py-1.5 rounded-md text-[11px] font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {demoLoading ? 'Memuat…' : 'Data contoh'}
                  </button>
                </div>
              </div>
            )}
            {sortedLayers.map((layer, index) => (
              <div
                key={layer.id}
                className="bg-slate-50/80 border border-slate-200/70 rounded-lg p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleLayerVisibility(layer.id)}
                    className="flex items-center gap-2 text-left min-w-0 flex-1"
                  >
                    {layer.visible ? (
                      <Eye className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                    <span
                      className={`text-xs font-medium truncate ${
                        layer.visible ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {layer.name}
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDatasetId(layer.datasetId);
                        setRightPanelTab('metadata');
                      }}
                      title="Metadata"
                      className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-white"
                    >
                      <Info className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveLayerOrder(layer.id, 'up')}
                      title="Naik"
                      className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-white disabled:opacity-25"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={index === sortedLayers.length - 1}
                      onClick={() => moveLayerOrder(layer.id, 'down')}
                      title="Turun"
                      className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-white disabled:opacity-25"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    {layer.removable && (
                      <button
                        type="button"
                        onClick={() => removeLayer(layer.id)}
                        title="Hapus"
                        className="p-1 rounded text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(layer.opacity * 100)}
                    onChange={(e) =>
                      setLayerOpacity(layer.id, Number(e.target.value) / 100)
                    }
                    className="flex-1 accent-teal-600 h-1 cursor-pointer"
                    aria-label={`Opasitas ${layer.name}`}
                  />
                  <span className="font-mono-geo text-[10px] text-slate-500 w-7 text-right">
                    {Math.round(layer.opacity * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'catalog' && (
          <div className="space-y-2">
            <input
              type="text"
              value={catalogFilter}
              onChange={(e) => setCatalogFilter(e.target.value)}
              placeholder="Filter dataset..."
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-teal-600"
            />
            <div className="space-y-1.5">
              {filteredCatalog.map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => {
                    setSelectedDatasetId(ds.id);
                    setRightPanelTab('metadata');
                  }}
                  className="w-full text-left bg-slate-50/70 border border-slate-200/70 rounded-lg p-2.5 hover:bg-white hover:border-teal-500/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-slate-900 leading-snug">
                      {ds.name}
                    </span>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-700 shrink-0">
                      {ds.dataType === 'Metadata / Catalog' ? 'STAC' : ds.dataType}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 truncate">
                    {ds.resolution}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="space-y-2">
            <input
              type="text"
              value={adminFilter}
              onChange={(e) => setAdminFilter(e.target.value)}
              placeholder="Cari provinsi / kab / kec..."
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-teal-600"
            />
            <div className="space-y-1">
              {filteredRegions.map((region) => {
                const isSelected = selectedRegion?.id === region.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => {
                      setSelectedRegion(region);
                      flyTo({
                        bbox: region.bbox,
                        center: region.center,
                        zoom: region.zoom,
                      });
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border transition-colors flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-slate-800 border-slate-200/70 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-medium truncate">{region.name}</span>
                    <span
                      className={`text-[10px] shrink-0 ${
                        isSelected ? 'text-teal-100' : 'text-slate-400'
                      }`}
                    >
                      {region.level === 'province'
                        ? 'Prov'
                        : region.level === 'regency'
                          ? 'Kab'
                          : 'Kec'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
