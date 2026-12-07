import type { FeatureCollection, Point } from 'geojson';
import type { AdminRegionEntry } from '@/types/geo';

export const INDONESIA_PROVINCES: AdminRegionEntry[] = [
  { id: 'prov-11', code: '11', name: 'Aceh', level: 'province', center: [96.7494, 4.6951], bbox: [95.0, 2.0, 98.3, 6.0], zoom: 7.5 },
  { id: 'prov-12', code: '12', name: 'Sumatera Utara', level: 'province', center: [99.5451, 2.1154], bbox: [97.0, -0.6, 100.4, 4.3], zoom: 7.2 },
  { id: 'prov-13', code: '13', name: 'Sumatera Barat', level: 'province', center: [100.8, -0.7399], bbox: [98.6, -3.5, 101.9, 0.9], zoom: 7.5 },
  { id: 'prov-14', code: '14', name: 'Riau', level: 'province', center: [101.7068, 0.2933], bbox: [100.0, -1.1, 103.8, 2.5], zoom: 7.3 },
  { id: 'prov-15', code: '15', name: 'Jambi', level: 'province', center: [102.4381, -1.6101], bbox: [101.1, -2.8, 104.5, -0.7], zoom: 7.6 },
  { id: 'prov-16', code: '16', name: 'Sumatera Selatan', level: 'province', center: [103.9144, -3.3194], bbox: [102.0, -4.9, 106.2, -1.6], zoom: 7.4 },
  { id: 'prov-17', code: '17', name: 'Bengkulu', level: 'province', center: [102.2608, -3.7928], bbox: [101.0, -5.0, 103.8, -2.3], zoom: 7.8 },
  { id: 'prov-18', code: '18', name: 'Lampung', level: 'province', center: [105.4068, -4.5586], bbox: [103.6, -6.2, 106.0, -3.7], zoom: 7.8 },
  { id: 'prov-19', code: '19', name: 'Kepulauan Bangka Belitung', level: 'province', center: [106.4406, -2.7411], bbox: [105.1, -3.8, 108.4, -1.5], zoom: 7.8 },
  { id: 'prov-21', code: '21', name: 'Kepulauan Riau', level: 'province', center: [104.527, 1.0456], bbox: [103.2, -0.9, 109.2, 4.8], zoom: 7.2 },
  { id: 'prov-31', code: '31', name: 'DKI Jakarta', level: 'province', center: [106.8456, -6.2088], bbox: [106.68, -6.37, 106.97, -6.08], zoom: 11 },
  { id: 'prov-32', code: '32', name: 'Jawa Barat', level: 'province', center: [107.6191, -6.9175], bbox: [106.3, -7.85, 108.85, -5.9], zoom: 8 },
  { id: 'prov-33', code: '33', name: 'Jawa Tengah', level: 'province', center: [110.1403, -7.151], bbox: [108.55, -8.25, 111.7, -6.35], zoom: 8 },
  { id: 'prov-34', code: '34', name: 'DI Yogyakarta', level: 'province', center: [110.3695, -7.7956], bbox: [110.0, -8.21, 110.84, -7.54], zoom: 9.8 },
  { id: 'prov-35', code: '35', name: 'Jawa Timur', level: 'province', center: [112.2384, -7.5361], bbox: [110.9, -8.8, 115.9, -6.7], zoom: 7.7 },
  { id: 'prov-36', code: '36', name: 'Banten', level: 'province', center: [106.109, -6.4058], bbox: [105.1, -7.05, 106.78, -5.88], zoom: 8.8 },
  { id: 'prov-51', code: '51', name: 'Bali', level: 'province', center: [115.1889, -8.4095], bbox: [114.43, -8.85, 115.72, -8.06], zoom: 9.3 },
  { id: 'prov-52', code: '52', name: 'Nusa Tenggara Barat', level: 'province', center: [117.3616, -8.653], bbox: [115.8, -9.1, 119.35, -8.05], zoom: 8 },
  { id: 'prov-53', code: '53', name: 'Nusa Tenggara Timur', level: 'province', center: [121.0794, -8.6574], bbox: [118.9, -11.0, 125.2, -8.0], zoom: 7 },
  { id: 'prov-61', code: '61', name: 'Kalimantan Barat', level: 'province', center: [111.4753, -0.2788], bbox: [108.6, -3.1, 114.2, 2.1], zoom: 6.9 },
  { id: 'prov-62', code: '62', name: 'Kalimantan Tengah', level: 'province', center: [113.3824, -1.6815], bbox: [110.7, -3.6, 115.9, 0.8], zoom: 7 },
  { id: 'prov-63', code: '63', name: 'Kalimantan Selatan', level: 'province', center: [115.2838, -3.0926], bbox: [114.3, -4.7, 116.6, -1.3], zoom: 7.7 },
  { id: 'prov-64', code: '64', name: 'Kalimantan Timur', level: 'province', center: [116.4194, 0.5387], bbox: [113.8, -2.5, 119.0, 2.6], zoom: 7 },
  { id: 'prov-65', code: '65', name: 'Kalimantan Utara', level: 'province', center: [116.2165, 3.0731], bbox: [114.5, 1.3, 118.1, 4.4], zoom: 7.4 },
  { id: 'prov-71', code: '71', name: 'Sulawesi Utara', level: 'province', center: [124.8413, 1.4748], bbox: [123.1, 0.3, 127.2, 4.8], zoom: 7.5 },
  { id: 'prov-72', code: '72', name: 'Sulawesi Tengah', level: 'province', center: [121.4456, -1.43], bbox: [119.4, -3.6, 124.2, 1.4], zoom: 7.1 },
  { id: 'prov-73', code: '73', name: 'Sulawesi Selatan', level: 'province', center: [119.9741, -3.6688], bbox: [118.7, -7.8, 121.8, -1.9], zoom: 7.3 },
  { id: 'prov-74', code: '74', name: 'Sulawesi Tenggara', level: 'province', center: [122.1747, -4.1449], bbox: [120.8, -5.8, 124.6, -2.8], zoom: 7.5 },
  { id: 'prov-75', code: '75', name: 'Gorontalo', level: 'province', center: [122.4467, 0.6999], bbox: [121.1, 0.3, 123.6, 1.1], zoom: 8.3 },
  { id: 'prov-76', code: '76', name: 'Sulawesi Barat', level: 'province', center: [119.2321, -2.8442], bbox: [118.7, -3.6, 119.9, -0.8], zoom: 8 },
  { id: 'prov-81', code: '81', name: 'Maluku', level: 'province', center: [129.0, -3.2385], bbox: [125.7, -8.3, 135.0, -2.7], zoom: 6.7 },
  { id: 'prov-82', code: '82', name: 'Maluku Utara', level: 'province', center: [127.8088, 1.571], bbox: [124.3, -2.5, 129.8, 2.7], zoom: 7.2 },
  { id: 'prov-91', code: '91', name: 'Papua', level: 'province', center: [139.0, -2.5337], bbox: [135.2, -3.6, 141.0, -1.0], zoom: 7.2 },
  { id: 'prov-92', code: '92', name: 'Papua Barat', level: 'province', center: [133.1747, -1.3361], bbox: [131.8, -4.1, 134.8, -0.7], zoom: 7.5 },
  { id: 'prov-93', code: '93', name: 'Papua Selatan', level: 'province', center: [139.6, -7.2], bbox: [137.4, -9.1, 141.0, -5.1], zoom: 7.1 },
  { id: 'prov-94', code: '94', name: 'Papua Tengah', level: 'province', center: [136.4, -3.8], bbox: [134.5, -5.0, 138.2, -2.5], zoom: 7.5 },
  { id: 'prov-95', code: '95', name: 'Papua Pegunungan', level: 'province', center: [139.1, -4.1], bbox: [137.5, -5.3, 141.0, -3.1], zoom: 7.7 },
  { id: 'prov-96', code: '96', name: 'Papua Barat Daya', level: 'province', center: [131.8, -1.2], bbox: [129.6, -2.5, 133.2, 0.1], zoom: 7.6 },
];

export const INDONESIA_REGENCIES_SAMPLE: AdminRegionEntry[] = [
  { id: 'reg-3404', code: '34.04', name: 'Kabupaten Sleman', level: 'regency', parentName: 'DI Yogyakarta', center: [110.3556, -7.7156], bbox: [110.22, -7.83, 110.55, -7.54], zoom: 11 },
  { id: 'reg-3402', code: '34.02', name: 'Kabupaten Bantul', level: 'regency', parentName: 'DI Yogyakarta', center: [110.3283, -7.8878], bbox: [110.2, -8.03, 110.5, -7.78], zoom: 11 },
  { id: 'reg-3273', code: '32.73', name: 'Kota Bandung', level: 'regency', parentName: 'Jawa Barat', center: [107.6191, -6.9175], bbox: [107.54, -6.97, 107.74, -6.84], zoom: 11.8 },
  { id: 'reg-3578', code: '35.78', name: 'Kota Surabaya', level: 'regency', parentName: 'Jawa Timur', center: [112.7521, -7.2575], bbox: [112.6, -7.35, 112.87, -7.19], zoom: 11.5 },
  { id: 'reg-1271', code: '12.71', name: 'Kota Medan', level: 'regency', parentName: 'Sumatera Utara', center: [98.6722, 3.5952], bbox: [98.58, 3.47, 98.74, 3.79], zoom: 11.5 },
  { id: 'reg-7371', code: '73.71', name: 'Kota Makassar', level: 'regency', parentName: 'Sulawesi Selatan', center: [119.4327, -5.1477], bbox: [119.36, -5.24, 119.53, -5.06], zoom: 11.5 },
  { id: 'reg-6402', code: '64.02', name: 'Kabupaten Kutai Kartanegara', level: 'regency', parentName: 'Kalimantan Timur', center: [116.56, -0.44], bbox: [115.2, -1.3, 117.7, 0.8], zoom: 8.5 },
  { id: 'reg-6409', code: '64.09', name: 'Kabupaten Penajam Paser Utara (IKN)', level: 'regency', parentName: 'Kalimantan Timur', center: [116.709, -1.0], bbox: [116.3, -1.45, 116.95, -0.75], zoom: 10 },
  { id: 'reg-1401', code: '14.01', name: 'Kabupaten Kampar', level: 'regency', parentName: 'Riau', center: [101.03, 0.33], bbox: [100.3, -0.4, 101.6, 1.0], zoom: 9 },
  { id: 'reg-6202', code: '62.02', name: 'Kabupaten Kotawaringin Timur', level: 'regency', parentName: 'Kalimantan Tengah', center: [112.82, -2.18], bbox: [112.2, -3.1, 113.3, -1.1], zoom: 8.8 },
  { id: 'dist-340407', code: '34.04.07', name: 'Kecamatan Depok (Sleman)', level: 'district', parentName: 'Kabupaten Sleman, DI Yogyakarta', center: [110.4094, -7.768], bbox: [110.37, -7.8, 110.45, -7.73], zoom: 13 },
  { id: 'dist-317107', code: '31.71.07', name: 'Kecamatan Tanah Abang', level: 'district', parentName: 'Jakarta Pusat, DKI Jakarta', center: [106.814, -6.201], bbox: [106.79, -6.22, 106.83, -6.18], zoom: 13.5 },
];

export const ALL_ADMIN_REGIONS: AdminRegionEntry[] = [
  ...INDONESIA_PROVINCES,
  ...INDONESIA_REGENCIES_SAMPLE,
];

export const PROVINCE_CODE_TO_ISO: Record<string, string> = {
  '11': 'ID-AC',
  '12': 'ID-SU',
  '13': 'ID-SB',
  '14': 'ID-RI',
  '15': 'ID-JA',
  '16': 'ID-SS',
  '17': 'ID-BE',
  '18': 'ID-LA',
  '19': 'ID-BB',
  '21': 'ID-KR',
  '31': 'ID-JK',
  '32': 'ID-JB',
  '33': 'ID-JT',
  '34': 'ID-YO',
  '35': 'ID-JI',
  '36': 'ID-BT',
  '51': 'ID-BA',
  '52': 'ID-NB',
  '53': 'ID-NT',
  '61': 'ID-KB',
  '62': 'ID-KT',
  '63': 'ID-KS',
  '64': 'ID-KI',
  '65': 'ID-KU',
  '71': 'ID-SA',
  '72': 'ID-ST',
  '73': 'ID-SN',
  '74': 'ID-SG',
  '75': 'ID-GO',
  '76': 'ID-SR',
  '81': 'ID-MA',
  '82': 'ID-MU',
  '91': 'ID-PA',
  '92': 'ID-PB',
  // Papua Selatan, Papua Tengah, Papua Pegunungan -> legacy ID-PA in 2017 GeoBoundaries
  '93': 'ID-PA',
  '94': 'ID-PA',
  '95': 'ID-PA',
  // Papua Barat Daya -> legacy ID-PB in 2017 GeoBoundaries
  '96': 'ID-PB',
};

export function matchProvinceFeature(
  properties: Record<string, unknown> | null | undefined,
  regionCode: string,
  regionName: string
): boolean {
  if (!properties) return false;
  const isoTarget = PROVINCE_CODE_TO_ISO[regionCode];
  const shapeISO = String(properties.shapeISO ?? '');
  if (isoTarget && shapeISO === isoTarget) return true;
  const shapeName = String(properties.shapeName ?? '').toUpperCase();
  return shapeName.length > 0 && shapeName === regionName.toUpperCase();
}

export function buildAdminReferenceGeoJSON(): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: ALL_ADMIN_REGIONS.map((region) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: region.center,
      },
      properties: {
        id: region.id,
        code: region.code,
        name: region.name,
        level: region.level,
        parentName: region.parentName ?? 'Indonesia',
        bbox: region.bbox.join(', '),
        source: 'GEOINTELLIGENCE LAB Reference Gazetteer (Non-authoritative)',
      },
    })),
  };
}
