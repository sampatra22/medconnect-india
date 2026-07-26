import { test } from "node:test";
import assert from "node:assert/strict";
import {
  areaOf,
  cityOf,
  coreName,
  rankCandidates,
  scoreCandidate,
  tokenize,
  type SuggestCandidate,
} from "@/lib/doctor-suggest";

const doc = (over: Partial<SuggestCandidate> & { name: string }): SuggestCandidate => ({
  id: over.name.toLowerCase().replace(/\W+/g, ""),
  specialty: "General Medicine",
  hospital: "Ruby General Hospital",
  chamberAddress: "12 Anandapur Main Road, Salt Lake, Kolkata",
  ...over,
});

const DIRECTORY: SuggestCandidate[] = [
  doc({ name: "Dr. Anjali Mehta", specialty: "Cardiology", hospital: "Fortis Hospital" }),
  doc({ name: "Dr. Anjan Roy", specialty: "Dermatology" }),
  doc({ name: "Dr. Kunal Ghosh", specialty: "Cardiology", hospital: "BM Birla Heart Institute" }),
  doc({ name: "Dr. Priya Nair", specialty: "Dermatology", hospital: "Apollo Multispecialty" }),
  doc({ name: "Dr. Sourav Banerjee", specialty: "General Medicine" }),
];

test("the honorific is not part of the name we match on", () => {
  assert.equal(coreName("Dr. Anjali Mehta"), "anjali mehta");
  assert.equal(coreName("Prof Sourav  Banerjee"), "sourav banerjee");
  assert.equal(coreName("Anjali Mehta"), "anjali mehta");
});

test("tokenize splits on punctuation and caps at four tokens", () => {
  assert.deepEqual(tokenize("anjali  cardio"), ["anjali", "cardio"]);
  assert.deepEqual(tokenize("Dr. Mehta"), ["dr", "mehta"]);
  assert.equal(tokenize("a b c d e f").length, 4);
  assert.deepEqual(tokenize("   "), []);
});

test("a name prefix outranks a hospital or specialty match", () => {
  // Same three letters: two doctors have them at the start of their NAME, one
  // only in its hospital. The names must both come first — someone typing
  // "anj" is typing a person, not a building.
  const hospitalOnly = doc({ name: "Dr. Zoya Khan", hospital: "Anjuman Memorial Hospital" });
  const names = rankCandidates([hospitalOnly, ...DIRECTORY], "anj").map((d) => d.name);
  assert.ok(names.indexOf("Dr. Anjali Mehta") < names.indexOf("Dr. Zoya Khan"));
  assert.ok(names.indexOf("Dr. Anjan Roy") < names.indexOf("Dr. Zoya Khan"));
});

test("between two equally good name matches, the shorter name leads", () => {
  // "anj" is a prefix of both; "Anjan Roy" is the tighter fit for those three
  // letters, so it sits above "Anjali Mehta". Typing one more letter separates
  // them — which is the point of a five-row list rather than a guess.
  assert.equal(rankCandidates(DIRECTORY, "anj")[0].name, "Dr. Anjan Roy");
  assert.equal(rankCandidates(DIRECTORY, "anjali")[0].name, "Dr. Anjali Mehta");
});

test("surname matches are found, not just first names", () => {
  const names = rankCandidates(DIRECTORY, "ghosh").map((d) => d.name);
  assert.deepEqual(names, ["Dr. Kunal Ghosh"]);
});

test("specialty and hospital are searchable, not only names", () => {
  assert.ok(rankCandidates(DIRECTORY, "cardio").length === 2);
  assert.deepEqual(
    rankCandidates(DIRECTORY, "fortis").map((d) => d.name),
    ["Dr. Anjali Mehta"]
  );
});

test("every token must match — a second word narrows, never widens", () => {
  const hits = rankCandidates(DIRECTORY, "anjali cardio");
  assert.deepEqual(hits.map((d) => d.name), ["Dr. Anjali Mehta"]);
  // "anjali dermatology" is a real word pair that matches nobody.
  assert.deepEqual(rankCandidates(DIRECTORY, "anjali dermatology"), []);
});

test("a token that matches nothing disqualifies the row", () => {
  assert.equal(scoreCandidate(DIRECTORY[0], ["anjali", "zzz"]), null);
  assert.notEqual(scoreCandidate(DIRECTORY[0], ["anjali"]), null);
});

test("never returns more than the limit", () => {
  const many = Array.from({ length: 50 }, (_, i) => doc({ name: `Dr. Anand ${i}` }));
  assert.equal(rankCandidates(many, "anand").length, 5);
  assert.equal(rankCandidates(many, "anand", 3).length, 3);
});

test("an empty query suggests nothing — a blank box is not a browse-all", () => {
  assert.deepEqual(rankCandidates(DIRECTORY, ""), []);
  assert.deepEqual(rankCandidates(DIRECTORY, "   "), []);
});

test("live status breaks ties but never beats a better match", () => {
  const stale = doc({ name: "Dr. Anand Rao", isLive: false });
  const live = doc({ name: "Dr. Anand Sen", isLive: true });
  // Same score (both name-prefix), same length → live one first.
  assert.equal(rankCandidates([stale, live], "anand")[0].name, "Dr. Anand Sen");

  // A live doctor matched only via hospital must NOT outrank a stale name match.
  const liveByHospital = doc({
    name: "Dr. Zoya Khan",
    hospital: "Anandapur Speciality",
    isLive: true,
  });
  assert.equal(rankCandidates([liveByHospital, stale], "anand")[0].name, "Dr. Anand Rao");
});

test("ordering is stable for the same query", () => {
  const once = rankCandidates(DIRECTORY, "d").map((d) => d.id);
  const twice = rankCandidates([...DIRECTORY].reverse(), "d").map((d) => d.id);
  assert.deepEqual(once, twice);
});

test("area shows the locality, not the city, when the address has one", () => {
  assert.equal(areaOf("12 Anandapur Main Road, Salt Lake, Kolkata"), "Salt Lake");
  assert.equal(cityOf("12 Anandapur Main Road, Salt Lake, Kolkata"), "Kolkata");
});

test("area falls back gracefully on thin addresses", () => {
  assert.equal(areaOf("Dhakuria, Kolkata"), "Kolkata");
  assert.equal(areaOf("Kolkata"), "Kolkata");
  assert.equal(areaOf(""), "");
  assert.equal(areaOf(null), "");
});

test("a leading door number is stripped from the area", () => {
  assert.equal(areaOf("Chamber, 42 Park Street, Kolkata"), "Park Street");
  // …but a segment that is ONLY a number keeps something rather than nothing.
  assert.equal(areaOf("Block A, 42, Kolkata"), "42");
});
