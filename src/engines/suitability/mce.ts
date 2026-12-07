export interface MCEParameter {
  id: string;
  label: string;
  weight: number;
  score: number; // normalized 0..100
}

export interface MCEResult {
  normalizedWeights: { id: string; label: string; weight: number; contribution: number }[];
  totalScore: number;
  suitabilityClass: 'Sangat Sesuai (S1)' | 'Cukup Sesuai (S2)' | 'Sesuai Marginal (S3)' | 'Tidak Sesuai (N)';
}

export function evaluateMCE(parameters: MCEParameter[]): MCEResult {
  const totalWeight = parameters.reduce((sum, p) => sum + Math.max(0, p.weight), 0);
  if (totalWeight <= 0 || parameters.length === 0) {
    return {
      normalizedWeights: [],
      totalScore: 0,
      suitabilityClass: 'Tidak Sesuai (N)',
    };
  }

  let totalScore = 0;
  const normalizedWeights = parameters.map((p) => {
    const w = Math.max(0, p.weight) / totalWeight;
    const contribution = w * p.score;
    totalScore += contribution;
    return {
      id: p.id,
      label: p.label,
      weight: Number(w.toFixed(4)),
      contribution: Number(contribution.toFixed(2)),
    };
  });

  let suitabilityClass: MCEResult['suitabilityClass'] = 'Tidak Sesuai (N)';
  if (totalScore >= 75) suitabilityClass = 'Sangat Sesuai (S1)';
  else if (totalScore >= 55) suitabilityClass = 'Cukup Sesuai (S2)';
  else if (totalScore >= 35) suitabilityClass = 'Sesuai Marginal (S3)';

  return {
    normalizedWeights,
    totalScore: Number(totalScore.toFixed(2)),
    suitabilityClass,
  };
}
