import { useMapStore } from '@/stores/mapStore';
import { BASEMAPS } from '@/data/basemaps';

export function MapBottomBar() {
  const cursorLngLat = useMapStore((s) => s.cursorLngLat);
  const zoom = useMapStore((s) => s.zoom);
  const basemapId = useMapStore((s) => s.basemapId);

  const activeBasemap = BASEMAPS.find((b) => b.id === basemapId) ?? BASEMAPS[0];

  return (
    <footer className="h-7 shrink-0 bg-white/95 backdrop-blur text-slate-600 border-t border-slate-200 px-3.5 flex items-center justify-between text-[11px] gap-4 z-20">
      <div className="flex items-center gap-3 font-mono-geo">
        <span>EPSG:4326</span>
        <span className="text-slate-300">|</span>
        <span className="hidden sm:inline">Z {zoom.toFixed(2)}</span>
        <span className="hidden sm:inline text-slate-300">|</span>
        <span>
          {cursorLngLat
            ? `${cursorLngLat[1].toFixed(5)}°, ${cursorLngLat[0].toFixed(5)}°`
            : '—, —'}
        </span>
      </div>

      <div className="hidden md:block truncate text-slate-400 text-[10.5px]">
        {activeBasemap.attribution}
      </div>
    </footer>
  );
}
