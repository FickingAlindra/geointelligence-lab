import type { BasemapOption } from '@/types/geo';

export const BASEMAPS: BasemapOption[] = [
  {
    id: 'esri-gray',
    name: 'Esri Light Gray Canvas',
    shortName: 'Light',
    description: 'Peta dasar netral terang untuk overlay data tematik.',
    attribution: 'Tiles © Esri — Esri, HERE, Garmin, OpenStreetMap contributors',
    license: 'Esri Master License Agreement (View-only basemap)',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    ],
    tileSize: 256,
    maxzoom: 16,
  },
  {
    id: 'esri-street',
    name: 'Esri World Street Map',
    shortName: 'Streets',
    description: 'Peta jalan dan label wilayah Indonesia detail.',
    attribution: 'Tiles © Esri — Source: Esri, DeLorme, NAVTEQ, OpenStreetMap contributors',
    license: 'Esri Master License Agreement (View-only basemap)',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    ],
    tileSize: 256,
    maxzoom: 19,
  },
  {
    id: 'esri-topo',
    name: 'Esri World Topographic',
    shortName: 'Topo',
    description: 'Peta topografi dengan relief dan hidrografi.',
    attribution: 'Tiles © Esri — Esri, HERE, Garmin, Intermap, USGS, METI/NASA',
    license: 'Esri Master License Agreement (View-only basemap)',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    ],
    tileSize: 256,
    maxzoom: 19,
  },
  {
    id: 'esri-imagery',
    name: 'Esri World Imagery',
    shortName: 'Satellite',
    description: 'Citra satelit resolusi menengah–tinggi.',
    attribution: 'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics',
    license: 'Esri Master License Agreement (View-only basemap)',
    tiles: [
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    ],
    tileSize: 256,
    maxzoom: 18,
  },
];

export const DEFAULT_BASEMAP_ID = 'esri-topo' as const;
