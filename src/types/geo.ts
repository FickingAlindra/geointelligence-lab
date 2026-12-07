import type { Feature, FeatureCollection, Geometry } from 'geojson';

export type NavigationSection =
  | 'explore'
  | 'analyze'
  | 'compare'
  | 'data'
  | 'upload'
  | 'report'
  | 'docs';

export type BasemapId =
  | 'esri-gray'
  | 'esri-street'
  | 'esri-topo'
  | 'esri-imagery';

export interface BasemapOption {
  id: BasemapId;
  name: string;
  shortName: string;
  description: string;
  attribution: string;
  license: string;
  tiles: string[];
  tileSize: number;
  maxzoom: number;
}

export type DatasetCategory =
  | 'administrative'
  | 'imagery'
  | 'landcover'
  | 'terrain'
  | 'infrastructure'
  | 'population'
  | 'user';

export type DatasetAccessType =
  | 'Static GeoJSON'
  | 'STAC Metadata API'
  | 'External Tile / WMS'
  | 'External Download / Adapter'
  | 'Local Browser Upload';

export interface LegendItem {
  label: string;
  color: string;
  valueRange?: string;
}

export interface DatasetMetadata {
  id: string;
  name: string;
  category: DatasetCategory;
  provider: string;
  description: string;
  coverage: string;
  dataType: 'Vector' | 'Raster' | 'Metadata / Catalog';
  format: string;
  resolution: string;
  temporalCoverage: string;
  updateFrequency: string;
  crs: string;
  license: string;
  attribution: string;
  accessType: DatasetAccessType;
  endpoint: string;
  limitations: string;
  availabilityNote: string;
  legend?: LegendItem[];
}

export interface MapLayer {
  id: string;
  datasetId: string;
  name: string;
  category: DatasetCategory;
  visible: boolean;
  opacity: number;
  order: number;
  sourceType: 'geojson' | 'raster-tiles';
  color?: string;
  strokeColor?: string;
  data?: FeatureCollection;
  tileUrl?: string;
  attribution: string;
  legend?: LegendItem[];
  removable?: boolean;
}

export interface AdminRegionEntry {
  id: string;
  code: string;
  name: string;
  level: 'province' | 'regency' | 'district';
  parentName?: string;
  center: [number, number]; // [lng, lat]
  bbox: [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]
  zoom: number;
}

export interface IdentifiedFeature {
  layerId: string;
  layerName: string;
  geometryType: string;
  properties: Record<string, unknown>;
  lngLat: [number, number];
  feature?: Feature<Geometry>;
}

export type MeasurementMode = 'none' | 'distance' | 'area';

export interface MeasurementState {
  mode: MeasurementMode;
  points: [number, number][];
  distanceKm: number;
  areaKm2: number;
}
