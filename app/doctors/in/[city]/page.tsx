import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fromSlug } from "@/lib/hubs";
import { DoctorHub, hubMetadata, verifiedFacets } from "@/components/doctor-hub";

// /doctors/in/<city>: every verified doctor in a city.
async function resolve(params: Promise<{ city: string }>) {
  const { city: slug } = await params;
  const f = await verifiedFacets();
  const city = fromSlug(slug, f.city.keys());
  return city ? { city, count: f.city.get(city) ?? 0 } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const r = await resolve(params);
  return r ? hubMetadata({ city: r.city }, r.count) : { title: "Not found" };
}

export default async function CityHub({ params }: { params: Promise<{ city: string }> }) {
  const r = await resolve(params);
  if (!r) notFound();
  return <DoctorHub kind={{ city: r.city }} />;
}
