import JSZip from 'jszip';
import shp from 'shpjs';
import { fromArrayBuffer } from 'geotiff';
import type { Feature, FeatureCollection, Geometry } from 'geojson';

export interface ParsedUploadResult {
  fileName: string;
  fileSizeBytes: number;
  format: 'Shapefile (ZIP)' | 'GeoJSON' | 'GeoTIFF' | 'CSV';
  crs: string;
  crsKnown: boolean;
  geometryType: string;
  featureCount: number;
  attributeCount: number;
  attributeKeys: string[];
  validationStatus: 'valid' | 'warning' | 'error';
  warnings: string[];
  errors: string[];
  geojson?: FeatureCollection;
  rasterMeta?: {
    width: number;
    height: number;
    samplesPerPixel: number;
    bbox: [number, number, number, number] | null;
    noDataValue: number | null;
    dataUrlPreview?: string;
  };
}

function summarizeGeoJSON(fc: FeatureCollection) {
  const geomTypes = new Set<string>();
  const attrKeys = new Set<string>();
  let invalidCount = 0;

  for (const f of fc.features) {
    if (!f.geometry || !f.geometry.type) {
      invalidCount++;
    } else {
      geomTypes.add(f.geometry.type);
    }
    if (f.properties) {
      for (const k of Object.keys(f.properties)) {
        attrKeys.add(k);
      }
    }
  }

  return {
    geometryType: geomTypes.size > 0 ? Array.from(geomTypes).join(', ') : 'Unknown',
    attributeKeys: Array.from(attrKeys),
    invalidCount,
  };
}

export async function parseShapefileZip(file: File): Promise<ParsedUploadResult> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const fileNames = Object.keys(zip.files).filter((n) => !zip.files[n].dir);

  const hasShp = fileNames.some((n) => n.toLowerCase().endsWith('.shp'));
  const hasShx = fileNames.some((n) => n.toLowerCase().endsWith('.shx'));
  const hasDbf = fileNames.some((n) => n.toLowerCase().endsWith('.dbf'));
  const prjEntry = fileNames.find((n) => n.toLowerCase().endsWith('.prj'));

  const errors: string[] = [];
  const warnings: string[] = [];

  if (!hasShp) errors.push('File .shp tidak ditemukan di dalam arsip ZIP.');
  if (!hasShx) warnings.push('File .shx tidak ditemukan (indeks spasial tidak lengkap).');
  if (!hasDbf) warnings.push('File .dbf tidak ditemukan (atribut tabel kosong).');

  let crs = 'Unknown (PRJ tidak tersedia)';
  let crsKnown = false;
  if (prjEntry) {
    const prjText = await zip.files[prjEntry].async('string');
    const geogcsMatch = prjText.match(/GEOGCS\["([^"]+)"/i);
    const projcsMatch = prjText.match(/PROJCS\["([^"]+)"/i);
    crs = projcsMatch?.[1] ?? geogcsMatch?.[1] ?? 'PRJ Terdeteksi';
    crsKnown = true;
  } else {
    warnings.push('File .prj tidak ditemukan. Harap tentukan CRS secara manual.');
  }

  if (errors.length > 0) {
    return {
      fileName: file.name,
      fileSizeBytes: file.size,
      format: 'Shapefile (ZIP)',
      crs,
      crsKnown,
      geometryType: '—',
      featureCount: 0,
      attributeCount: 0,
      attributeKeys: [],
      validationStatus: 'error',
      warnings,
      errors,
    };
  }

  const parsed = await shp(buffer);
  const fc: FeatureCollection = Array.isArray(parsed)
    ? parsed[0]
    : (parsed as FeatureCollection);

  const summary = summarizeGeoJSON(fc);
  if (summary.invalidCount > 0) {
    warnings.push(`${summary.invalidCount} fitur memiliki geometri kosong/tidak valid.`);
  }

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    format: 'Shapefile (ZIP)',
    crs,
    crsKnown,
    geometryType: summary.geometryType,
    featureCount: fc.features.length,
    attributeCount: summary.attributeKeys.length,
    attributeKeys: summary.attributeKeys,
    validationStatus: warnings.length > 0 ? 'warning' : 'valid',
    warnings,
    errors,
    geojson: fc,
  };
}

export async function parseGeoJSONFile(file: File): Promise<ParsedUploadResult> {
  const text = await file.text();
  const parsed = JSON.parse(text) as
    | FeatureCollection
    | Feature<Geometry>
    | { type?: string; crs?: { properties?: { name?: string } } };

  let fc: FeatureCollection;
  if (parsed.type === 'FeatureCollection') {
    fc = parsed as FeatureCollection;
  } else if (parsed.type === 'Feature') {
    fc = { type: 'FeatureCollection', features: [parsed as Feature<Geometry>] };
  } else {
    throw new Error('Format GeoJSON harus berupa FeatureCollection atau Feature.');
  }

  const crsName =
    (parsed as { crs?: { properties?: { name?: string } } }).crs?.properties?.name ??
    'EPSG:4326 (RFC 7946 Default)';
  const summary = summarizeGeoJSON(fc);
  const warnings: string[] = [];
  if (summary.invalidCount > 0) {
    warnings.push(`${summary.invalidCount} fitur memiliki geometri tidak valid.`);
  }

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    format: 'GeoJSON',
    crs: crsName,
    crsKnown: true,
    geometryType: summary.geometryType,
    featureCount: fc.features.length,
    attributeCount: summary.attributeKeys.length,
    attributeKeys: summary.attributeKeys,
    validationStatus: warnings.length > 0 ? 'warning' : 'valid',
    warnings,
    errors: [],
    geojson: fc,
  };
}

export async function parseCSVFile(file: File): Promise<ParsedUploadResult> {
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV harus memiliki header dan minimal 1 baris data.');
  }

  const delimiter = lines[0].includes(';') ? ';' : ',';
  const headers = lines[0].split(delimiter).map((h) => h.trim().replace(/^"|"$/g, ''));

  const latIdx = headers.findIndex((h) =>
    ['lat', 'latitude', 'y', 'lintang'].includes(h.toLowerCase())
  );
  const lonIdx = headers.findIndex((h) =>
    ['lon', 'lng', 'long', 'longitude', 'x', 'bujur'].includes(h.toLowerCase())
  );

  if (latIdx === -1 || lonIdx === -1) {
    throw new Error(
      'Kolom koordinat tidak ditemukan. Sediakan kolom latitude/lat dan longitude/lon.'
    );
  }

  const features: Feature<Geometry>[] = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
    const lat = Number(cols[latIdx]);
    const lon = Number(cols[lonIdx]);
    if (
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      skipped++;
      continue;
    }

    const props: Record<string, string | number> = {};
    headers.forEach((h, idx) => {
      const val = cols[idx] ?? '';
      const num = Number(val);
      props[h] = val !== '' && !Number.isNaN(num) ? num : val;
    });

    features.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [lon, lat] },
      properties: props,
    });
  }

  const fc: FeatureCollection = { type: 'FeatureCollection', features };
  const warnings =
    skipped > 0 ? [`${skipped} baris dilewati karena koordinat tidak valid.`] : [];

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    format: 'CSV',
    crs: 'EPSG:4326 (Assumed WGS 84)',
    crsKnown: false,
    geometryType: 'Point',
    featureCount: features.length,
    attributeCount: headers.length,
    attributeKeys: headers,
    validationStatus: warnings.length > 0 ? 'warning' : 'valid',
    warnings,
    errors: [],
    geojson: fc,
  };
}

export async function parseGeoTIFFFile(file: File): Promise<ParsedUploadResult> {
  const buffer = await file.arrayBuffer();
  const tiff = await fromArrayBuffer(buffer);
  const image = await tiff.getImage();

  const width = image.getWidth();
  const height = image.getHeight();
  const samplesPerPixel = image.getSamplesPerPixel();
  const geoKeys = image.getGeoKeys() as Record<string, unknown> | undefined;
  const epsg =
    (geoKeys?.ProjectedCSTypeGeoKey as number | undefined) ??
    (geoKeys?.GeographicTypeGeoKey as number | undefined);

  const crs = epsg ? `EPSG:${epsg}` : 'CRS tidak terdeteksi di GeoKeys';
  let bbox: [number, number, number, number] | null = null;
  try {
    const b = image.getBoundingBox();
    if (b && b.length === 4) {
      bbox = [b[0], b[1], b[2], b[3]];
    }
  } catch {
    bbox = null;
  }

  const noDataValue = image.getGDALNoData();

  return {
    fileName: file.name,
    fileSizeBytes: file.size,
    format: 'GeoTIFF',
    crs,
    crsKnown: Boolean(epsg),
    geometryType: `Raster (${width}×${height} px, ${samplesPerPixel} band)`,
    featureCount: width * height,
    attributeCount: samplesPerPixel,
    attributeKeys: Array.from({ length: samplesPerPixel }, (_, i) => `Band_${i + 1}`),
    validationStatus: epsg ? 'valid' : 'warning',
    warnings: epsg ? [] : ['EPSG CRS tidak ditemukan pada metadata GeoTIFF.'],
    errors: [],
    rasterMeta: {
      width,
      height,
      samplesPerPixel,
      bbox,
      noDataValue: noDataValue ?? null,
    },
  };
}
