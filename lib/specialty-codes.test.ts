import { test } from "node:test";
import assert from "node:assert/strict";
import { expandSpecialty, specialtyCode } from "@/lib/specialty-codes";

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

test("card corner marks are short and hand-picked", () => {
  assert.equal(specialtyCode("Cardiology"), "CAR");
  assert.equal(specialtyCode("Orthopedics"), "ORT");
  assert.equal(specialtyCode("General Medicine"), "MED");
});

test("lookalike specialties never share a corner mark", () => {
  // The whole reason the map is hand-written rather than a truncation.
  assert.notEqual(specialtyCode("Neurology"), specialtyCode("Nephrology"));
  assert.notEqual(specialtyCode("Neurology"), specialtyCode("Neurosurgery"));
  assert.notEqual(specialtyCode("Dermatology"), specialtyCode("Dentistry"));
});

test("a raw portal code still resolves to its mark", () => {
  assert.equal(specialtyCode("ORT"), "ORT");
  assert.equal(specialtyCode("GYN"), "GYN");
});

test("every card gets a mark — unknown falls back, empty never blank", () => {
  assert.equal(specialtyCode("Interventional Radiology"), "INT");
  assert.equal(specialtyCode(""), "GEN");
  assert.equal(specialtyCode(null), "GEN");
  assert.equal(specialtyCode(undefined), "GEN");
});

test("marks are always 2–3 characters", () => {
  for (const s of ["Cardiology", "ENT", "Plastic Surgery", "Zymology", ""]) {
    const code = specialtyCode(s);
    assert.ok(code.length >= 2 && code.length <= 3, `${s} → ${code}`);
  }
});
