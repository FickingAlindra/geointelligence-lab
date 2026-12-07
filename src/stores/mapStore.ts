import { create } from 'zustand';
import { DEFAULT_BASEMAP_ID } from '@/data/basemaps';
import type { FeatureCollection } from 'geojson';
import type {
  AdminRegionEntry,
  BasemapId,
  IdentifiedFeature,
  MapLayer,
  MeasurementMode,
} from '@/types/geo';

export type RightPanelTab = 'inspect' | 'metadata' | 'legend';

interface MapStoreState {
  basemapId: BasemapId;
  layers: MapLayer[];
  provincePolygons: FeatureCollection | null;
  selectedRegion: AdminRegionEntry | null;
  selectedDatasetId: string;
  identifiedFeature: IdentifiedFeature | null;
  rightPanelTab: RightPanelTab;
  cursorLngLat: [number, number] | null;
  zoom: number;
  center: [number, number];
  measurementMode: MeasurementMode;
  measurementPoints: [number, number][];
  flyToTarget: {
    center?: [number, number];
    bbox?: [number, number, number, number];
    zoom?: number;
    timestamp: number;
  } | null;

  setBasemap: (id: BasemapId) => void;
  loadProvincePolygons: () => Promise<void>;
  toggleLayerVisibility: (layerId: string) => void;
  setLayerOpacity: (layerId: string, opacity: number) => void;
  moveLayerOrder: (layerId: string, direction: 'up' | 'down') => void;
  addLayer: (layer: Omit<MapLayer, 'order'>) => void;
  removeLayer: (layerId: string) => void;
  setSelectedRegion: (region: AdminRegionEntry | null) => void;
  setSelectedDatasetId: (datasetId: string) => void;
  setIdentifiedFeature: (feature: IdentifiedFeature | null) => void;
  setRightPanelTab: (tab: RightPanelTab) => void;
  setCursorLngLat: (lngLat: [number, number] | null) => void;
  setViewport: (center: [number, number], zoom: number) => void;
  setMeasurementMode: (mode: MeasurementMode) => void;
  addMeasurementPoint: (point: [number, number]) => void;
  clearMeasurement: () => void;
  flyTo: (target: {
    center?: [number, number];
    bbox?: [number, number, number, number];
    zoom?: number;
  }) => void;
}

export const useMapStore = create<MapStoreState>((set, get) => ({
  basemapId: DEFAULT_BASEMAP_ID,
  layers: [],
  provincePolygons: null,
  selectedRegion: null,
  selectedDatasetId: 'id-admin-reference',
  identifiedFeature: null,
  rightPanelTab: 'inspect',
  cursorLngLat: null,
  zoom: 4.5,
  center: [117.5, -2.2],
  measurementMode: 'none',
  measurementPoints: [],
  flyToTarget: null,

  setBasemap: (basemapId) => set({ basemapId }),

  loadProvincePolygons: async () => {
    if (get().provincePolygons) return;
    try {
      const res = await fetch('/data/administrative/indonesia-provinces.geojson');
      if (!res.ok) return;
      const data = (await res.json()) as FeatureCollection;
      set((state) => {
        const hasLayer = state.layers.some((l) => l.id === 'layer-id-provinces');
        const nextLayers = hasLayer
          ? state.layers
          : [
              ...state.layers,
              {
                id: 'layer-id-provinces',
                datasetId: 'id-admin-reference',
                name: 'Batas Provinsi (Skala Nasional)',
                category: 'administrative' as const,
                visible: false,
                opacity: 0.75,
                order: 1,
                sourceType: 'geojson' as const,
                color: '#0D9488',
                strokeColor: '#0F172A',
                data,
                attribution: 'geoBoundaries IDN ADM1 Simplified (ODbL 1.0, Non-BIG)',
                legend: [{ label: 'Batas Provinsi (Skala Nasional)', color: '#0D9488' }],
                removable: false,
              },
            ];
        return {
          provincePolygons: data,
          layers: nextLayers,
        };
      });
    } catch {
      // Non-fatal if offline or file missing
    }
  },

  toggleLayerVisibility: (layerId) =>
    set((state) => ({
      layers: state.layers.map((l) =>
        l.id === layerId ? { ...l, visible: !l.visible } : l
      ),
    })),

  setLayerOpacity: (layerId, opacity) =>
    set((state) => ({
      layers: state.layers.map((l) =>
        l.id === layerId ? { ...l, opacity: Math.max(0, Math.min(1, opacity)) } : l
      ),
    })),

  moveLayerOrder: (layerId, direction) =>
    set((state) => {
      const sorted = [...state.layers].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((l) => l.id === layerId);
      if (idx === -1) return state;
      const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return state;
      const temp = sorted[idx];
      sorted[idx] = sorted[swapIdx];
      sorted[swapIdx] = temp;
      return {
        layers: sorted.map((l, i) => ({ ...l, order: i + 1 })),
      };
    }),

  addLayer: (layer) =>
    set((state) => {
      const existing = state.layers.find((l) => l.id === layer.id);
      if (existing) {
        return {
          layers: state.layers.map((l) =>
            l.id === layer.id ? { ...l, ...layer, visible: true } : l
          ),
        };
      }
      const maxOrder = state.layers.reduce((max, l) => Math.max(max, l.order), 0);
      return {
        layers: [...state.layers, { ...layer, order: maxOrder + 1 }],
      };
    }),

  removeLayer: (layerId) =>
    set((state) => ({
      layers: state.layers.filter((l) => l.id !== layerId || !l.removable),
    })),

  setSelectedRegion: (selectedRegion) => set({ selectedRegion }),
  setSelectedDatasetId: (selectedDatasetId) => set({ selectedDatasetId }),
  setIdentifiedFeature: (identifiedFeature) =>
    set({
      identifiedFeature,
      rightPanelTab: 'inspect',
    }),
  setRightPanelTab: (rightPanelTab) => set({ rightPanelTab }),
  setCursorLngLat: (cursorLngLat) => set({ cursorLngLat }),
  setViewport: (center, zoom) => set({ center, zoom }),

  setMeasurementMode: (measurementMode) =>
    set({ measurementMode, measurementPoints: [] }),

  addMeasurementPoint: (point) =>
    set((state) => ({
      measurementPoints: [...state.measurementPoints, point],
    })),

  clearMeasurement: () => set({ measurementPoints: [] }),

  flyTo: (target) =>
    set({
      flyToTarget: { ...target, timestamp: Date.now() },
    }),
}));
