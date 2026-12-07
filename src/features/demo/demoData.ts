import * as turf from '@turf/turf';
import type { FeatureCollection } from 'geojson';
import { useMapStore } from '@/stores/mapStore';

export const DEMO_LAYER_ID = 'demo-titik-survei';
export const DEMO_LAYER_NAME = 'Contoh: Titik Survei (fiktif)';

/**
 * Memuat 10 titik survei fiktif di sekitar Depok–Sleman sebagai layer peta.
 * Mengembalikan true bila berhasil. Aman dipanggil berulang: layer yang sama
 * hanya diperbarui, tidak digandakan.
 */
export async function loadDemoPoints(options: { fly?: boolean } = {}): Promise<boolean> {
  const { fly = true } = options;
  try {
    const res = await fetch('/data/demo/titik-survei-contoh.geojson');
    if (!res.ok) return false;
    const data = (await res.json()) as FeatureCollection;

    const store = useMapStore.getState();
    store.addLayer({
      id: DEMO_LAYER_ID,
      datasetId: DEMO_LAYER_ID,
      name: DEMO_LAYER_NAME,
      category: 'user',
      visible: true,
      opacity: 0.9,
      sourceType: 'geojson',
      color: '#0D9488',
      strokeColor: '#FFFFFF',
      data,
      attribution: 'Data contoh fiktif Geointelligence Lab',
      legend: [{ label: 'Titik survei (contoh)', color: '#0F172A' }],
      removable: true,
    });

    if (fly) {
      const box = turf.bbox(data) as [number, number, number, number];
      store.flyTo({ bbox: box });
    }
    return true;
  } catch {
    return false;
  }
}
