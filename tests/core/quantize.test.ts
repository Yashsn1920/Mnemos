import { describe, expect, it } from "vitest";
import { quantizeVector, quantizedCosine } from "../../src/core/embed/quantize";

describe("int8 vector quantization", () => {
  it("approximates cosine similarity across deterministic normalized vectors", () => {
    let seed = 991;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647) * 2 - 1;
    };
    for (let trial = 0; trial < 1_000; trial++) {
      const left = Float32Array.from({ length: 384 }, random);
      const right = Float32Array.from({ length: 384 }, random);
      let dot = 0;
      let leftNorm = 0;
      let rightNorm = 0;
      for (let index = 0; index < 384; index++) {
        const a = left[index] ?? 0;
        const b = right[index] ?? 0;
        dot += a * b;
        leftNorm += a * a;
        rightNorm += b * b;
      }
      const expected = dot / Math.sqrt(leftNorm * rightNorm);
      expect(
        Math.abs(
          quantizedCosine(quantizeVector(left), quantizeVector(right)) -
            expected,
        ),
      ).toBeLessThan(0.02);
    }
  });
});
