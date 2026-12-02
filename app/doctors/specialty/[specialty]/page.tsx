import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fromSlug } from "@/lib/hubs";
import { DoctorHub, hubMetadata, verifiedFacets } from "@/components/doctor-hub";

// /doctors/specialty/<specialty>: every verified doctor of a specialty, all cities.
async function resolve(params: Promise<{ specialty: string }>) {
  const { specialty: slug } = await params;
  const f = await verifiedFacets();
  const specialty = fromSlug(slug, f.spec.keys());
  return specialty ? { specialty, count: f.spec.get(specialty) ?? 0 } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ specialty: string }> }): Promise<Metadata> {
  const r = await resolve(params);
  return r ? hubMetadata({ specialty: r.specialty }, r.count) : { title: "Not found" };
}

export default async function SpecialtyHub({ params }: { params: Promise<{ specialty: string }> }) {
  const r = await resolve(params);
  if (!r) notFound();
  return <DoctorHub kind={{ specialty: r.specialty }} />;
}
