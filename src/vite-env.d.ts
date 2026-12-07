/// <reference types="vite/client" />

declare module 'shpjs' {
  import type { FeatureCollection } from 'geojson';
  function shp(
    buffer: ArrayBuffer | Uint8Array | string
  ): Promise<FeatureCollection | FeatureCollection[]>;
  export default shp;
}
