import { test } from "node:test";
import assert from "node:assert/strict";
import { expandSpecialty } from "@/lib/specialty-codes";

test("expands the codes seen in a real portal export", () => {
  assert.equal(expandSpecialty("ORT"), "Orthopedics");
  assert.equal(expandSpecialty("SUR"), "General Surgery");
  assert.equal(expandSpecialty("MED"), "General Medicine");
  assert.equal(expandSpecialty("GYN"), "Gynecology");
  assert.equal(expandSpecialty("PED"), "Pediatrics");
});

test("tolerant of case, dots, and spacing", () => {
  assert.equal(expandSpecialty("ort"), "Orthopedics");
  assert.equal(expandSpecialty(" Ortho "), "Orthopedics");
  assert.equal(expandSpecialty("ORT."), "Orthopedics");
});

test("already-full specialties pass through unchanged", () => {
  assert.equal(expandSpecialty("Cardiology"), "Cardiology");
  assert.equal(expandSpecialty("General Medicine"), "General Medicine");
});

test("unknown values are kept verbatim, never mangled", () => {
  assert.equal(expandSpecialty("Interventional Radiology"), "Interventional Radiology");
  assert.equal(expandSpecialty("XYZ"), "XYZ");
});

test("empty stays empty", () => {
  assert.equal(expandSpecialty(""), "");
  assert.equal(expandSpecialty(null), "");
  assert.equal(expandSpecialty(undefined), "");
});
