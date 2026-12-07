export type SpectralIndexType = 'NDVI' | 'NDMI' | 'NDRE' | 'NDBI' | 'NDWI';

export interface SpectralIndexResult {
  indexType: SpectralIndexType;
  values: Float32Array;
  width: number;
  height: number;
  validPixels: number;
  noDataPixels: number;
  min: number;
  max: number;
  mean: number;
  stdDev: number;
  histogram: { bin: string; count: number }[];
}

export function computeNormalizedDifferenceIndex(
  bandA: Float32Array | Uint16Array | Int16Array | Float64Array,
  bandB: Float32Array | Uint16Array | Int16Array | Float64Array,
  width: number,
  height: number,
  indexType: SpectralIndexType,
  noDataValue: number | null = null
): SpectralIndexResult {
  const len = Math.min(bandA.length, bandB.length);
  const out = new Float32Array(len);

  let validPixels = 0;
  let noDataPixels = 0;
  let sum = 0;
  let min = Infinity;
  let max = -Infinity;

  for (let i = 0; i < len; i++) {
    const a = Number(bandA[i]);
    const b = Number(bandB[i]);

    if (
      !Number.isFinite(a) ||
      !Number.isFinite(b) ||
      (noDataValue !== null && (a === noDataValue || b === noDataValue))
    ) {
      out[i] = Number.NaN;
      noDataPixels++;
      continue;
    }

    const denom = a + b;
    if (denom === 0) {
      out[i] = Number.NaN;
      noDataPixels++;
      continue;
    }

    const val = (a - b) / denom;
    if (val < -1 || val > 1 || !Number.isFinite(val)) {
      out[i] = Number.NaN;
      noDataPixels++;
      continue;
    }

    out[i] = val;
    validPixels++;
    sum += val;
    if (val < min) min = val;
    if (val > max) max = val;
  }

  const mean = validPixels > 0 ? sum / validPixels : 0;

  let sqDiffSum = 0;
  const bins = new Array<number>(10).fill(0); // [-1.0..1.0] in 0.2 steps

  for (let i = 0; i < len; i++) {
    const v = out[i];
    if (Number.isNaN(v)) continue;
    const diff = v - mean;
    sqDiffSum += diff * diff;
    const binIdx = Math.min(9, Math.max(0, Math.floor(((v + 1) / 2) * 10)));
    bins[binIdx]++;
  }

  const stdDev = validPixels > 0 ? Math.sqrt(sqDiffSum / validPixels) : 0;
  const histogram = bins.map((count, idx) => {
    const start = (-1 + idx * 0.2).toFixed(1);
    const end = (-0.8 + idx * 0.2).toFixed(1);
    return { bin: `${start}..${end}`, count };
  });

  return {
    indexType,
    values: out,
    width,
    height,
    validPixels,
    noDataPixels,
    min: validPixels > 0 ? min : 0,
    max: validPixels > 0 ? max : 0,
    mean,
    stdDev,
    histogram,
  };
}

export function computeZScoreAnomalies(
  blockMeans: { id: string; name: string; meanValue: number }[]
): { id: string; name: string; meanValue: number; zScore: number; flag: string }[] {
  if (blockMeans.length === 0) return [];
  const n = blockMeans.length;
  const mean = blockMeans.reduce((acc, b) => acc + b.meanValue, 0) / n;
  const variance =
    blockMeans.reduce((acc, b) => acc + (b.meanValue - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance);

  return blockMeans
    .map((b) => {
      const z = std === 0 ? 0 : (b.meanValue - mean) / std;
      let flag = 'Normal';
      if (z <= -1.5) flag = 'Indikasi Penurunan Signifikan (Perlu Inspeksi)';
      else if (z <= -0.75) flag = 'Indikasi di Bawah Rata-rata';
      else if (z >= 1.5) flag = 'Anomali Positif Tinggi';
      return {
        ...b,
        zScore: Number(z.toFixed(3)),
        flag,
      };
    })
    .sort((a, b) => a.zScore - b.zScore);
}
