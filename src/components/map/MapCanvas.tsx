import { useEffect, useRef, useState, useMemo } from 'react';
import maplibregl, { type StyleSpecification } from 'maplibre-gl';
import * as turf from '@turf/turf';
import {
  Map as MapIcon,
  Ruler,
  Pentagon,
  Trash2,
  Maximize2,
  X,
} from 'lucide-react';
import { BASEMAPS } from '@/data/basemaps';
import { matchProvinceFeature } from '@/data/indonesiaAdmin';
import { useMapStore } from '@/stores/mapStore';
import type { BasemapId, BasemapOption } from '@/types/geo';

const INDONESIA_BOUNDS: [[number, number], [number, number]] = [
  [94.5, -11.5],
  [141.5, 6.5],
];

const BASEMAP_SWATCHES: Record<BasemapId, string> = {
  'esri-gray': 'linear-gradient(135deg, #F1F5F9 0%, #CBD5E1 100%)',
  'esri-street': 'linear-gradient(135deg, #FEF3C7 0%, #BFDBFE 100%)',
  'esri-topo': 'linear-gradient(135deg, #DCFCE7 0%, #D6D3D1 100%)',
  'esri-imagery': 'linear-gradient(135deg, #1E3A2F 0%, #0F172A 100%)',
};

function createBaseStyle(basemap: BasemapOption): StyleSpecification {
  return {
    version: 8,
    sources: {
      'basemap-tiles': {
        type: 'raster',
        tiles: basemap.tiles,
        tileSize: basemap.tileSize,
        attribution: basemap.attribution,
        maxzoom: basemap.maxzoom,
      },
    },
    layers: [
      {
        id: 'basemap-layer',
        type: 'raster',
        source: 'basemap-tiles',
        minzoom: 0,
        maxzoom: 22,
      },
    ],
  };
}

interface MapCanvasProps {
  leftOpen: boolean;
}

export function MapCanvas({ leftOpen }: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [basemapMenuOpen, setBasemapMenuOpen] = useState(false);

  const basemapId = useMapStore((s) => s.basemapId);
  const setBasemap = useMapStore((s) => s.setBasemap);
  const layers = useMapStore((s) => s.layers);
  const provincePolygons = useMapStore((s) => s.provincePolygons);
  const loadProvincePolygons = useMapStore((s) => s.loadProvincePolygons);
  const selectedRegion = useMapStore((s) => s.selectedRegion);
  const flyToTarget = useMapStore((s) => s.flyToTarget);
  const measurementMode = useMapStore((s) => s.measurementMode);
  const measurementPoints = useMapStore((s) => s.measurementPoints);
  const setMeasurementMode = useMapStore((s) => s.setMeasurementMode);
  const addMeasurementPoint = useMapStore((s) => s.addMeasurementPoint);
  const clearMeasurement = useMapStore((s) => s.clearMeasurement);
  const setCursorLngLat = useMapStore((s) => s.setCursorLngLat);
  const setViewport = useMapStore((s) => s.setViewport);
  const setIdentifiedFeature = useMapStore((s) => s.setIdentifiedFeature);

  const activeBasemap = useMemo(
    () => BASEMAPS.find((b) => b.id === basemapId) ?? BASEMAPS[0],
    [basemapId]
  );

  const measurementStats = useMemo(() => {
    if (measurementMode === 'distance' && measurementPoints.length >= 2) {
      const line = turf.lineString(measurementPoints);
      return { distanceKm: turf.length(line, { units: 'kilometers' }), areaKm2: 0 };
    }
    if (measurementMode === 'area' && measurementPoints.length >= 3) {
      const closed = [...measurementPoints, measurementPoints[0]];
      const poly = turf.polygon([closed]);
      return { distanceKm: 0, areaKm2: turf.area(poly) / 1_000_000 };
    }
    return { distanceKm: 0, areaKm2: 0 };
  }, [measurementMode, measurementPoints]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: createBaseStyle(activeBasemap),
      center: [117.5, -2.2],
      zoom: 4.5,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');
    map.addControl(
      new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }),
      'bottom-left'
    );

    map.on('load', () => {
      setMapReady(true);
      void loadProvincePolygons();
    });
    map.on('mousemove', (e) => setCursorLngLat([e.lngLat.lng, e.lngLat.lat]));
    map.on('mouseleave', () => setCursorLngLat(null));
    map.on('moveend', () => {
      const c = map.getCenter();
      setViewport([c.lng, c.lat], map.getZoom());
    });

    mapRef.current = map;

    return () => {
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const source = map.getSource('basemap-tiles') as maplibregl.RasterTileSource | undefined;
    if (source && typeof source.setTiles === 'function') {
      source.setTiles(activeBasemap.tiles);
    }
  }, [activeBasemap, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const sortedLayers = [...layers].sort((a, b) => a.order - b.order);

    for (const layer of sortedLayers) {
      if (layer.sourceType !== 'geojson' || !layer.data) continue;

      const sourceId = `src-${layer.id}`;
      const pointLayerId = `lyr-${layer.id}-point`;
      const lineLayerId = `lyr-${layer.id}-line`;
      const fillLayerId = `lyr-${layer.id}-fill`;

      const existingSource = map.getSource(sourceId) as
        | maplibregl.GeoJSONSource
        | undefined;
      if (!existingSource) {
        map.addSource(sourceId, { type: 'geojson', data: layer.data });

        map.addLayer({
          id: fillLayerId,
          type: 'fill',
          source: sourceId,
          maxzoom: layer.id === 'layer-id-provinces' ? 9 : 24,
          // Cocokkan tipe tunggal dan Multi*: style-spec MapLibre versi baru
          // mengembalikan 'MultiPolygon' untuk fitur multi-bagian.
          filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false],
          paint: {
            'fill-color': layer.color ?? '#0D9488',
            'fill-opacity': layer.id === 'layer-id-provinces' ? layer.opacity * 0.06 : layer.opacity * 0.35,
          },
        });

        map.addLayer({
          id: lineLayerId,
          type: 'line',
          source: sourceId,
          maxzoom: layer.id === 'layer-id-provinces' ? 9 : 24,
          filter: [
            'match',
            ['geometry-type'],
            ['LineString', 'MultiLineString', 'Polygon', 'MultiPolygon'],
            true,
            false,
          ],
          paint: {
            'line-color': layer.strokeColor ?? '#0F172A',
            'line-width': layer.id === 'layer-id-provinces' ? 1 : 1.5,
            'line-opacity': layer.id === 'layer-id-provinces' ? layer.opacity * 0.45 : layer.opacity,
          },
        });

        map.addLayer({
          id: pointLayerId,
          type: 'circle',
          source: sourceId,
          filter: ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false],
          paint: {
            'circle-radius': ['case', ['==', ['get', 'level'], 'province'], 5.5, 4],
            'circle-color': [
              'case',
              ['==', ['get', 'level'], 'province'],
              layer.color ?? '#0D9488',
              '#0F172A',
            ],
            'circle-stroke-color': layer.strokeColor ?? '#FFFFFF',
            'circle-stroke-width': 1.75,
            'circle-opacity': layer.opacity,
          },
        });
      } else {
        existingSource.setData(layer.data);
      }

      const visibility = layer.visible ? 'visible' : 'none';
      for (const id of [fillLayerId, lineLayerId, pointLayerId]) {
        if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visibility);
      }
      if (map.getLayer(fillLayerId)) {
        map.setPaintProperty(
          fillLayerId,
          'fill-opacity',
          layer.id === 'layer-id-provinces' ? layer.opacity * 0.06 : layer.opacity * 0.35
        );
      }
      if (map.getLayer(lineLayerId)) {
        map.setPaintProperty(
          lineLayerId,
          'line-opacity',
          layer.id === 'layer-id-provinces' ? layer.opacity * 0.45 : layer.opacity
        );
      }
      if (map.getLayer(pointLayerId)) {
        map.setPaintProperty(pointLayerId, 'circle-opacity', layer.opacity);
      }
    }
  }, [layers, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const srcId = 'selected-region-bbox-src';
    const fillId = 'selected-region-bbox-fill';
    const lineId = 'selected-region-bbox-line';

    let geojson: GeoJSON.FeatureCollection = turf.featureCollection([]);

    if (selectedRegion && provincePolygons && selectedRegion.level === 'province') {
      const matched = provincePolygons.features.filter((f) =>
        matchProvinceFeature(
          f.properties as Record<string, unknown>,
          selectedRegion.code,
          selectedRegion.name
        )
      );
      if (matched.length > 0) {
        geojson = turf.featureCollection(matched);
      }
    }

    const existing = map.getSource(srcId) as maplibregl.GeoJSONSource | undefined;
    if (!existing) {
      map.addSource(srcId, { type: 'geojson', data: geojson });
      map.addLayer({
        id: fillId,
        type: 'fill',
        source: srcId,
        paint: { 'fill-color': '#0D9488', 'fill-opacity': 0.16 },
      });
      map.addLayer({
        id: lineId,
        type: 'line',
        source: srcId,
        paint: { 'line-color': '#0F766E', 'line-width': 2.25 },
      });
    } else {
      existing.setData(geojson);
    }
  }, [selectedRegion, provincePolygons, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const srcId = 'measurement-src';
    const features: GeoJSON.Feature[] = measurementPoints.map((pt) => turf.point(pt));

    if (measurementMode === 'distance' && measurementPoints.length >= 2) {
      features.push(turf.lineString(measurementPoints));
    } else if (measurementMode === 'area' && measurementPoints.length >= 3) {
      features.push(turf.polygon([[...measurementPoints, measurementPoints[0]]]));
    }

    const fc = turf.featureCollection(features);
    const existing = map.getSource(srcId) as maplibregl.GeoJSONSource | undefined;
    if (!existing) {
      map.addSource(srcId, { type: 'geojson', data: fc });
      map.addLayer({
        id: 'measurement-fill',
        type: 'fill',
        source: srcId,
        filter: ['==', ['geometry-type'], 'Polygon'],
        paint: { 'fill-color': '#0D9488', 'fill-opacity': 0.18 },
      });
      map.addLayer({
        id: 'measurement-line',
        type: 'line',
        source: srcId,
        filter: ['in', ['geometry-type'], ['literal', ['LineString', 'Polygon']]],
        paint: { 'line-color': '#0F766E', 'line-width': 2.25 },
      });
      map.addLayer({
        id: 'measurement-pts',
        type: 'circle',
        source: srcId,
        filter: ['==', ['geometry-type'], 'Point'],
        paint: {
          'circle-radius': 4.5,
          'circle-color': '#FFFFFF',
          'circle-stroke-color': '#0F766E',
          'circle-stroke-width': 2,
        },
      });
    } else {
      existing.setData(fc);
    }
  }, [measurementMode, measurementPoints, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const handleClick = (e: maplibregl.MapMouseEvent) => {
      if (measurementMode !== 'none') {
        addMeasurementPoint([e.lngLat.lng, e.lngLat.lat]);
        return;
      }

      const queryableIds = layers
        .filter((l) => l.visible && l.sourceType === 'geojson')
        .flatMap((l) => [`lyr-${l.id}-point`, `lyr-${l.id}-line`, `lyr-${l.id}-fill`])
        .filter((id) => Boolean(map.getLayer(id)));

      if (queryableIds.length === 0) return;

      const hits = map.queryRenderedFeatures(e.point, { layers: queryableIds });
      if (hits.length > 0) {
        const hit = hits[0];
        const matchedLayer = layers.find((l) =>
          hit.layer.id.startsWith(`lyr-${l.id}-`)
        );
        const props = (hit.properties ?? {}) as Record<string, unknown>;

        setIdentifiedFeature({
          layerId: matchedLayer?.id ?? hit.layer.id,
          layerName: matchedLayer?.name ?? hit.layer.id,
          geometryType: hit.geometry.type,
          properties: props,
          lngLat: [e.lngLat.lng, e.lngLat.lat],
        });

        popupRef.current?.remove();
        const title = String(props.name ?? props.Name ?? matchedLayer?.name ?? 'Feature');
        const sub = props.code ? `Kode ${String(props.code)}` : hit.geometry.type;

        popupRef.current = new maplibregl.Popup({ closeOnClick: true, maxWidth: '240px' })
          .setLngLat(e.lngLat)
          .setHTML(
            `<div style="font-weight:600;color:#0F172A;">${title}</div>
             <div style="font-size:11px;color:#475569;margin-top:2px;">${sub}</div>`
          )
          .addTo(map);
      }
    };

    map.on('click', handleClick);
    map.getCanvas().style.cursor = measurementMode !== 'none' ? 'crosshair' : '';

    return () => {
      map.off('click', handleClick);
      map.getCanvas().style.cursor = '';
    };
  }, [mapReady, measurementMode, layers, addMeasurementPoint, setIdentifiedFeature]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !flyToTarget) return;

    if (flyToTarget.bbox) {
      map.fitBounds(
        [
          [flyToTarget.bbox[0], flyToTarget.bbox[1]],
          [flyToTarget.bbox[2], flyToTarget.bbox[3]],
        ],
        { padding: 64, duration: 850, maxZoom: 14 }
      );
    } else if (flyToTarget.center) {
      map.flyTo({
        center: flyToTarget.center,
        zoom: flyToTarget.zoom ?? 10,
        duration: 850,
      });
    }
  }, [flyToTarget, mapReady]);

  return (
    <div className="relative flex-1 w-full h-full min-h-0 bg-slate-200">
      <div ref={containerRef} className="w-full h-full" />

      {/* Floating Map Toolbar */}
      <div
        className={`absolute top-3 z-10 flex flex-col gap-2 transition-all ${
          leftOpen ? 'left-[284px]' : 'left-12'
        }`}
      >
        <div className="flex items-center gap-0.5 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl p-1 shadow-md">
          <button
            type="button"
            onClick={() => setBasemapMenuOpen((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              basemapMenuOpen
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{activeBasemap.shortName}</span>
          </button>

          <div className="w-px h-4 bg-slate-200 mx-0.5" />

          <button
            type="button"
            onClick={() =>
              setMeasurementMode(measurementMode === 'distance' ? 'none' : 'distance')
            }
            title="Ukur Jarak"
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              measurementMode === 'distance'
                ? 'bg-teal-600 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Jarak</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setMeasurementMode(measurementMode === 'area' ? 'none' : 'area')
            }
            title="Ukur Luas"
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              measurementMode === 'area'
                ? 'bg-teal-600 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Pentagon className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Luas</span>
          </button>

          {measurementMode !== 'none' && (
            <button
              type="button"
              onClick={clearMeasurement}
              title="Reset"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="w-px h-4 bg-slate-200 mx-0.5" />

          <button
            type="button"
            onClick={() =>
              mapRef.current?.fitBounds(INDONESIA_BOUNDS, { padding: 40, duration: 750 })
            }
            title="Zoom ke Indonesia"
            className="p-1.5 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 2x2 Visual Basemap Grid */}
        {basemapMenuOpen && (
          <div className="w-56 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl p-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-slate-700">Basemap</span>
              <button
                type="button"
                onClick={() => setBasemapMenuOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {BASEMAPS.map((bm) => (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => {
                    setBasemap(bm.id);
                    setBasemapMenuOpen(false);
                  }}
                  className={`text-left p-1.5 rounded-lg border transition-all ${
                    bm.id === basemapId
                      ? 'border-teal-600 ring-1 ring-teal-600 bg-teal-50/40'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    className="h-8 w-full rounded mb-1.5 border border-black/10"
                    style={{ background: BASEMAP_SWATCHES[bm.id] }}
                  />
                  <div className="text-[11px] font-medium text-slate-900 truncate">
                    {bm.shortName}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Measurement Readout */}
        {measurementMode !== 'none' && (
          <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl px-3.5 py-2 shadow-lg flex items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-medium text-slate-500">
                {measurementMode === 'distance' ? 'Jarak Geodesik' : 'Luas Geodesik'}
              </div>
              <div className="font-mono-geo text-xs font-semibold text-slate-900">
                {measurementMode === 'distance'
                  ? measurementStats.distanceKm >= 1
                    ? `${measurementStats.distanceKm.toFixed(3)} km`
                    : `${(measurementStats.distanceKm * 1000).toFixed(1)} m`
                  : measurementStats.areaKm2 >= 0.01
                    ? `${measurementStats.areaKm2.toFixed(3)} km²`
                    : `${(measurementStats.areaKm2 * 1_000_000).toFixed(1)} m²`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMeasurementMode('none')}
              className="text-[11px] font-medium text-teal-700 hover:text-teal-800 px-2.5 py-1 rounded-lg bg-teal-50"
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
