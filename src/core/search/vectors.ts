import { database, type MnemosDatabase } from "../storage/database";
import type { ChunkRecord } from "../storage/models";
import { EMBEDDING_DIMENSIONS } from "../embed/quantize";

export interface VectorMatrix {
  chunkIds: string[];
  values: Int8Array;
  rows: number;
}
let cachedMatrix: VectorMatrix | undefined;

export async function loadVectorMatrix(
  db: MnemosDatabase = database,
): Promise<VectorMatrix> {
  if (cachedMatrix) return cachedMatrix;
  const chunks = await db.chunks.toArray();
  cachedMatrix = matrixFromChunks(chunks);
  return cachedMatrix;
}

export function matrixFromChunks(chunks: ChunkRecord[]): VectorMatrix {
  const vectors = chunks.filter(
    (chunk) => chunk.vec?.length === EMBEDDING_DIMENSIONS,
  );
  const values = new Int8Array(vectors.length * EMBEDDING_DIMENSIONS);
  vectors.forEach((chunk, row) =>
    values.set(chunk.vec ?? [], row * EMBEDDING_DIMENSIONS),
  );
  return {
    chunkIds: vectors.map((chunk) => chunk.id),
    values,
    rows: vectors.length,
  };
}

export function rankDense(
  matrix: VectorMatrix,
  query: Int8Array,
  limit = 50,
): Array<{ chunkId: string; score: number }> {
  const rows = matrix.chunkIds.map((chunkId, row) => {
    let dot = 0;
    const offset = row * EMBEDDING_DIMENSIONS;
    for (let column = 0; column < EMBEDDING_DIMENSIONS; column++)
      dot += (query[column] ?? 0) * (matrix.values[offset + column] ?? 0);
    return { chunkId, score: dot / (127 * 127) };
  });
  return rows.sort((left, right) => right.score - left.score).slice(0, limit);
}

export function invalidateVectorMatrix(): void {
  cachedMatrix = undefined;
}
