import * as turf from '@turf/turf';
import type { Feature, FeatureCollection, Geometry } from 'geojson';

export type VectorOperationType =
  | 'buffer'
  | 'dissolve'
  | 'area_stats'
  | 'attribute_filter';

export interface VectorAnalysisOutput {
  operation: VectorOperationType;
  resultGeoJSON: FeatureCollection;
  summary: {
    inputFeatureCount: number;
    outputFeatureCount: number;
    totalAreaKm2: number;
    totalLengthKm: number;
  };
}

export function runVectorOperation(
  input: FeatureCollection,
  operation: VectorOperationType,
  params: {
    bufferKm?: number;
    filterKey?: string;
    filterValue?: string;
  }
): VectorAnalysisOutput {
  const inputCount = input.features.length;
  let outputFeatures: Feature<Geometry>[] = [];

  if (operation === 'buffer') {
    const radius = params.bufferKm ?? 1;
    const buffered = turf.buffer(input, radius, { units: 'kilometers' });
    outputFeatures = buffered ? buffered.features : [];
  } else if (operation === 'dissolve') {
    const polys = input.features.filter(
      (f) => f.geometry.type === 'Polygon' || f.geometry.type === 'MultiPolygon'
    );
    if (polys.length > 0) {
      const dissolved = turf.dissolve(
        turf.featureCollection(polys as Feature<GeoJSON.Polygon>[])
      );
      outputFeatures = dissolved.features;
    }
  } else if (operation === 'attribute_filter') {
    const key = params.filterKey ?? '';
    const val = (params.filterValue ?? '').toLowerCase();
    outputFeatures = input.features.filter((f) => {
      if (!key) return true;
      const propVal = String(f.properties?.[key] ?? '').toLowerCase();
      return propVal.includes(val);
    });
  } else if (operation === 'area_stats') {
    outputFeatures = input.features.map((f) => {
      const isPoly =
        f.geometry.type === 'Polygon' || f.geometry.type === 'MultiPolygon';
      const isLine =
        f.geometry.type === 'LineString' || f.geometry.type === 'MultiLineString';
      const areaKm2 = isPoly ? turf.area(f) / 1_000_000 : 0;
      const lengthKm = isLine ? turf.length(f, { units: 'kilometers' }) : 0;
      return {
        ...f,
        properties: {
          ...(f.properties ?? {}),
          _area_km2: Number(areaKm2.toFixed(4)),
          _length_km: Number(lengthKm.toFixed(4)),
        },
      };
    });
  }

  const resultGeoJSON = turf.featureCollection(outputFeatures);
  let totalAreaKm2 = 0;
  let totalLengthKm = 0;

  for (const f of outputFeatures) {
    if (f.geometry.type === 'Polygon' || f.geometry.type === 'MultiPolygon') {
      totalAreaKm2 += turf.area(f) / 1_000_000;
    } else if (
      f.geometry.type === 'LineString' ||
      f.geometry.type === 'MultiLineString'
    ) {
      totalLengthKm += turf.length(f, { units: 'kilometers' });
    }
  }

  return {
    operation,
    resultGeoJSON,
    summary: {
      inputFeatureCount: inputCount,
      outputFeatureCount: outputFeatures.length,
      totalAreaKm2: Number(totalAreaKm2.toFixed(4)),
      totalLengthKm: Number(totalLengthKm.toFixed(4)),
    },
  };
}
