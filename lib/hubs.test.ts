import { test } from "node:test";
import assert from "node:assert/strict";
import { cityOf, fromSlug, hubCounts, hubSlug, isThin, peopleOf, THIN_MIN } from "@/lib/hubs";

test("city is the last comma segment, trimmed", () => {
  assert.equal(cityOf("Apollo Clinic, Andheri West, Mumbai"), "Mumbai");
  assert.equal(cityOf("  Salt Lake , Kolkata  "), "Kolkata");
  assert.equal(cityOf(""), "");
  assert.equal(cityOf(null), "");
});

test("a slug maps back to the real value, unknown slugs to null (404)", () => {
  const cities = ["New Delhi", "Kolkata"];
  assert.equal(hubSlug("New Delhi"), "new-delhi");
  assert.equal(fromSlug("new-delhi", cities), "New Delhi");
  assert.equal(fromSlug("NEW-DELHI", cities), "New Delhi");
  assert.equal(fromSlug("delhi", cities), null);
});

test("thin pages: fewer than THIN_MIN doctors", () => {
  assert.equal(isThin(THIN_MIN - 1), true);
  assert.equal(isThin(THIN_MIN), false);
});

test("specialty names read as people", () => {
  assert.equal(peopleOf("Cardiology"), "Cardiologists");
  assert.equal(peopleOf("Sports Medicine"), "Sports Medicine doctors");
});

test("counts per city, specialty and both", () => {
  const { city, spec, both } = hubCounts([
    { specialty: "Cardiology", chamberAddress: "A, Kolkata" },
    { specialty: "Cardiology", chamberAddress: "B, Kolkata" },
    { specialty: "Dermatology", chamberAddress: "C, Mumbai" },
  ]);
  assert.equal(city.get("Kolkata"), 2);
  assert.equal(spec.get("Cardiology"), 2);
  assert.equal(both.get("Kolkata\u0000Cardiology"), 2);
  assert.equal(both.get("Mumbai\u0000Cardiology"), undefined);
});
