import { useEffect, useState } from 'react';
import { PanelLeftOpen, PanelRightOpen } from 'lucide-react';
import { ExploreLeftPanel } from '@/components/panels/ExploreLeftPanel';
import { ExploreRightPanel } from '@/components/panels/ExploreRightPanel';
import { MapCanvas } from '@/components/map/MapCanvas';
import { MapBottomBar } from '@/components/map/MapBottomBar';
import { useMapStore } from '@/stores/mapStore';

export function ExplorePage() {
  const [leftOpen, setLeftOpen] = useState(true);
  // Panel kanan baru dibuka ketika ada yang perlu ditampilkan (objek diklik atau
  // wilayah dipilih), supaya peta tidak tertutup panel kosong.
  const [rightOpen, setRightOpen] = useState(false);
  const identifiedFeature = useMapStore((s) => s.identifiedFeature);
  const selectedRegion = useMapStore((s) => s.selectedRegion);

  useEffect(() => {
    if (identifiedFeature || selectedRegion) setRightOpen(true);
  }, [identifiedFeature, selectedRegion]);

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        <MapCanvas leftOpen={leftOpen} />

        {leftOpen ? (
          <ExploreLeftPanel onClose={() => setLeftOpen(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            title="Buka panel layer"
            className="absolute top-3 left-3 z-20 p-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 text-slate-700 shadow-md hover:bg-slate-50 transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {rightOpen ? (
          <ExploreRightPanel onClose={() => setRightOpen(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            title="Buka panel inspeksi"
            className="hidden md:flex absolute top-3 right-3 z-20 p-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 text-slate-700 shadow-md hover:bg-slate-50 transition-colors"
          >
            <PanelRightOpen className="w-4 h-4" />
          </button>
        )}
      </div>
      <MapBottomBar />
    </div>
  );
}
