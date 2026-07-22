// ─────────────────────────────────────────────────────────────────────────────
// Company portals export specialties as short codes ("ORT", "SUR", "MED") —
// unreadable on a patient's card. This expands the common ones to the full
// names the directory uses, at import time. Anything not a known code is left
// exactly as typed, so a real specialty ("Cardiology") or an unusual one we
// don't map is never mangled.
//
// Keyed by the code UPPERCASED with non-letters stripped, so "ort", "ORT.",
// "Ortho" all resolve. Full aliases (already-spelled specialties) are included
// too, so a mixed file normalises to one canonical spelling.
// ─────────────────────────────────────────────────────────────────────────────

const CODE_MAP: Record<string, string> = {
  // General
  MED: "General Medicine", GM: "General Medicine", MEDICINE: "General Medicine",
  GP: "General Practice", GEN: "General Practice",
  SUR: "General Surgery", SURG: "General Surgery", GS: "General Surgery", SURGERY: "General Surgery",
  // Bones & movement
  ORT: "Orthopedics", ORTH: "Orthopedics", ORTHO: "Orthopedics", ORTHOPEDIC: "Orthopedics", ORTHOPAEDIC: "Orthopedics", ORTHOPAEDICS: "Orthopedics",
  PHY: "Physiotherapy", PT: "Physiotherapy", PHYSIO: "Physiotherapy",
  RHEU: "Rheumatology", RHEUM: "Rheumatology",
  // Heart, chest, vessels
  CAR: "Cardiology", CARD: "Cardiology", CARDIO: "Cardiology",
  PUL: "Pulmonology", PULM: "Pulmonology", CHEST: "Pulmonology", RESP: "Pulmonology",
  // Head & nerves
  NEU: "Neurology", NEURO: "Neurology",
  NS: "Neurosurgery", NSUR: "Neurosurgery",
  PSY: "Psychiatry", PSYCH: "Psychiatry",
  ENT: "ENT", ORL: "ENT",
  OPH: "Ophthalmology", OPHTH: "Ophthalmology", EYE: "Ophthalmology", OPTHAL: "Ophthalmology",
  // Skin
  DER: "Dermatology", DERM: "Dermatology", SKIN: "Dermatology", DVL: "Dermatology",
  // Abdomen, kidney, hormones
  GAS: "Gastroenterology", GASTRO: "Gastroenterology", GE: "Gastroenterology",
  NEP: "Nephrology", NEPH: "Nephrology", NEPHRO: "Nephrology",
  END: "Endocrinology", ENDO: "Endocrinology", DIAB: "Diabetology", DIABETES: "Diabetology",
  URO: "Urology", UROLOGY: "Urology",
  // Women & children
  GYN: "Gynecology", GYNAE: "Gynecology", GYNEC: "Gynecology", OBG: "Gynecology", OBGY: "Gynecology", OG: "Gynecology",
  PED: "Pediatrics", PAED: "Pediatrics", PEDIA: "Pediatrics", PAEDS: "Pediatrics", CHILD: "Pediatrics",
  // Cancer, blood, imaging, labs
  ONC: "Oncology", ONCO: "Oncology", CANCER: "Oncology",
  HEM: "Hematology", HAEM: "Hematology", HEMATO: "Hematology",
  RAD: "Radiology", RADIO: "Radiology",
  PATH: "Pathology", PATHO: "Pathology",
  ANE: "Anesthesiology", ANAE: "Anesthesiology", ANES: "Anesthesiology",
  // Teeth & AYUSH
  DEN: "Dentistry", DENT: "Dentistry", DENTAL: "Dentistry", BDS: "Dentistry",
  AYU: "Ayurveda", AYUR: "Ayurveda",
  HOM: "Homeopathy", HOMEO: "Homeopathy",
};

export function expandSpecialty(raw: string | null | undefined): string {
  const v = (raw ?? "").trim();
  if (!v) return "";
  const key = v.toUpperCase().replace(/[^A-Z]/g, "");
  return CODE_MAP[key] ?? v; // unknown → keep exactly as given
}
