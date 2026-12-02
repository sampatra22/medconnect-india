import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fromSlug } from "@/lib/hubs";
import { DoctorHub, hubMetadata, verifiedFacets } from "@/components/doctor-hub";

// /doctors/in/<city>/<specialty>: "Cardiologists in Kolkata".
async function resolve(params: Promise<{ city: string; specialty: string }>) {
  const { city: cs, specialty: ss } = await params;
  const f = await verifiedFacets();
  const city = fromSlug(cs, f.city.keys());
  const specialty = fromSlug(ss, f.spec.keys());
  if (!city || !specialty) return null;
  const count = f.both.get(`${city}\u0000${specialty}`) ?? 0;
  return count > 0 ? { city, specialty, count } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ city: string; specialty: string }> }): Promise<Metadata> {
  const r = await resolve(params);
  return r ? hubMetadata({ city: r.city, specialty: r.specialty }, r.count) : { title: "Not found" };
}

export default async function CitySpecialtyHub({ params }: { params: Promise<{ city: string; specialty: string }> }) {
  const r = await resolve(params);
  if (!r) notFound();
  return <DoctorHub kind={{ city: r.city, specialty: r.specialty }} />;
}
