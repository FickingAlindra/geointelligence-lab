import { runVectorOperation, type VectorOperationType } from '@/engines/vector/vectorOps';
import type { FeatureCollection } from 'geojson';

interface WorkerRequest {
  id: string;
  input: FeatureCollection;
  operation: VectorOperationType;
  params: {
    bufferKm?: number;
    filterKey?: string;
    filterValue?: string;
  };
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, input, operation, params } = event.data;
  try {
    const result = runVectorOperation(input, operation, params);
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Vector worker error',
    });
  }
};
