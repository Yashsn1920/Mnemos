export const EMBEDDING_DIMENSIONS = 384;

export function quantizeVector(vector: ArrayLike<number>): Int8Array {
  let norm = 0;
  for (const value of Array.from(vector)) norm += value * value;
  if (!Number.isFinite(norm) || norm === 0)
    throw new TypeError("Vector must have a finite non-zero norm");
  const scale = 127 / Math.sqrt(norm);
  return Int8Array.from(vector, (value) =>
    Math.max(-127, Math.min(127, Math.round(value * scale))),
  );
}

export function quantizedCosine(left: Int8Array, right: Int8Array): number {
  if (left.length !== right.length)
    throw new RangeError("Vector dimensions differ");
  let dot = 0;
  for (let index = 0; index < left.length; index++)
    dot += (left[index] ?? 0) * (right[index] ?? 0);
  return dot / (127 * 127);
}
