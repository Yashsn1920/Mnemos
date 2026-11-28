import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyContentType,
  classifyError,
  hasPdfSignature,
  isOversized,
  MAX_PDF_BYTES,
} from "../src/guards.js";

test("accepts PDF and generic binary content types only", () => {
  assert.equal(classifyContentType("application/pdf"), true);
  assert.equal(classifyContentType(" Application/PDF ; charset=binary"), true);
  assert.equal(classifyContentType("application/octet-stream"), true);
  assert.equal(classifyContentType("text/html"), false);
  assert.equal(classifyContentType(""), false);
});

test("enforces the inclusive 50 MiB limit", () => {
  assert.equal(isOversized(MAX_PDF_BYTES), false);
  assert.equal(isOversized(MAX_PDF_BYTES + 1), true);
});

test("recognizes the PDF magic signature", () => {
  assert.equal(hasPdfSignature(new TextEncoder().encode("%PDF-")), true);
  assert.equal(hasPdfSignature(new TextEncoder().encode("<html")), false);
  assert.equal(hasPdfSignature(new Uint8Array([0x25, 0x50])), false);
});

test("classifies timeout and parser errors for browser-safe reporting", () => {
  assert.equal(classifyError(new Error("aborted"), true), "timeout");
  assert.equal(classifyError(new Error("PDF worker failed"), false), "parse-error");
  assert.equal(classifyError(new TypeError("Failed to fetch"), false), "network-error");
});
