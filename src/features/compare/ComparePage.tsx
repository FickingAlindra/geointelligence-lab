import { useEffect, useRef, useState, useMemo } from 'react';
import maplibregl from 'maplibre-gl';
import * as turf from '@turf/turf';
import { BASEMAPS } from '@/data/basemaps';
import { INDONESIA_PROVINCES, matchProvinceFeature } from '@/data/indonesiaAdmin';
import { useMapStore } from '@/stores/mapStore';
import type { BasemapId } from '@/types/geo';

export function ComparePage() {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const leftMapRef = useRef<maplibregl.Map | null>(null);
  const rightMapRef = useRef<maplibregl.Map | null>(null);
  const syncingRef = useRef(false);

  const [leftBasemap, setLeftBasemap] = useState<BasemapId>('esri-topo');
  const [rightBasemap, setRightBasemap] = useState<BasemapId>('esri-imagery');
  const [regionAId, setRegionAId] = useState<string>('prov-34'); // DI Yogyakarta
  const [regionBId, setRegionBId] = useState<string>('prov-51'); // Bali

  const provincePolygons = useMapStore((s) => s.provincePolygons);
  const loadProvincePolygons = useMapStore((s) => s.loadProvincePolygons);

  useEffect(() => {
    void loadProvincePolygons();
  }, [loadProvincePolygons]);

  useEffect(() => {
    if (!leftRef.current || !rightRef.current) return;

    const bmA = BASEMAPS.find((b) => b.id === leftBasemap) ?? BASEMAPS[0];
    const bmB = BASEMAPS.find((b) => b.id === rightBasemap) ?? BASEMAPS[3];

    const createMap = (container: HTMLElement, bm: (typeof BASEMAPS)[number]) =>
      new maplibregl.Map({
        container,
        style: {
          version: 8,
          sources: {
            base: {
              type: 'raster',
              tiles: bm.tiles,
              tileSize: bm.tileSize,
              maxzoom: bm.maxzoom,
            },
          },
          layers: [{ id: 'base', type: 'raster', source: 'base' }],
        },
        center: [110.3695, -7.7956],
        zoom: 8,
        attributionControl: false,
      });

    const mL = createMap(leftRef.current, bmA);
    const mR = createMap(rightRef.current, bmB);

    const sync = (src: maplibregl.Map, dst: maplibregl.Map) => {
      if (syncingRef.current) return;
      syncingRef.current = true;
      dst.jumpTo({
        center: src.getCenter(),
        zoom: src.getZoom(),
        bearing: src.getBearing(),
        pitch: src.getPitch(),
      });
      syncingRef.current = false;
    };

    mL.on('move', () => sync(mL, mR));
    mR.on('move', () => sync(mR, mL));

    leftMapRef.current = mL;
    rightMapRef.current = mR;

    return () => {
      mL.remove();
      mR.remove();
      leftMapRef.current = null;
      rightMapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const bm = BASEMAPS.find((b) => b.id === leftBasemap);
    const src = leftMapRef.current?.getSource('base') as
      | maplibregl.RasterTileSource
      | undefined;
    if (bm && src && typeof src.setTiles === 'function') src.setTiles(bm.tiles);
  }, [leftBasemap]);

  useEffect(() => {
    const bm = BASEMAPS.find((b) => b.id === rightBasemap);
    const src = rightMapRef.current?.getSource('base') as
      | maplibregl.RasterTileSource
      | undefined;
    if (bm && src && typeof src.setTiles === 'function') src.setTiles(bm.tiles);
  }, [rightBasemap]);

  const regionComparison = useMemo(() => {
    const regA = INDONESIA_PROVINCES.find((p) => p.id === regionAId);
    const regB = INDONESIA_PROVINCES.find((p) => p.id === regionBId);
    if (!regA || !regB || !provincePolygons) return null;

    const getArea = (code: string, name: string) => {
      const matched = provincePolygons.features.filter((f) =>
        matchProvinceFeature(f.properties as Record<string, unknown>, code, name)
      );
      if (matched.length === 0) return null;
      const totalM2 = matched.reduce((acc, f) => acc + turf.area(f), 0);
      return Number((totalM2 / 1_000_000).toFixed(2));
    };

    const areaA = getArea(regA.code, regA.name);
    const areaB = getArea(regB.code, regB.name);
    const diffPct =
      areaA && areaB && areaA > 0
        ? Number((((areaB - areaA) / areaA) * 100).toFixed(1))
        : null;

    return { regA, regB, areaA, areaB, diffPct };
  }, [regionAId, regionBId, provincePolygons]);

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50">
      {/* Top comparison controls */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Kiri:</span>
            <select
              value={leftBasemap}
              onChange={(e) => setLeftBasemap(e.target.value as BasemapId)}
              className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs"
            >
              {BASEMAPS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.shortName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Kanan:</span>
            <select
              value={rightBasemap}
              onChange={(e) => setRightBasemap(e.target.value as BasemapId)}
              className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs"
            >
              {BASEMAPS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.shortName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Province Geodesic Area Comparison */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={regionAId}
            onChange={(e) => {
              setRegionAId(e.target.value);
              const r = INDONESIA_PROVINCES.find((p) => p.id === e.target.value);
              if (r) leftMapRef.current?.flyTo({ center: r.center, zoom: r.zoom });
            }}
            className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs"
          >
            {INDONESIA_PROVINCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <span className="text-slate-400">vs</span>
          <select
            value={regionBId}
            onChange={(e) => setRegionBId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-xs"
          >
            {INDONESIA_PROVINCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {regionComparison && (
            <div className="font-mono-geo text-[11px] bg-teal-50 text-teal-800 border border-teal-200/80 rounded-md px-2.5 py-1">
              {regionComparison.areaA ?? '—'} km² vs {regionComparison.areaB ?? '—'} km²
              {regionComparison.diffPct !== null &&
                ` (${regionComparison.diffPct > 0 ? '+' : ''}${regionComparison.diffPct}%)`}
            </div>
          )}
        </div>
      </div>

      {/* Synchronized Split Maps */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 min-h-0">
        <div className="relative border-b md:border-b-0 md:border-r border-slate-300 min-h-0">
          <div ref={leftRef} className="w-full h-full" />
        </div>
        <div className="relative min-h-0">
          <div ref={rightRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
