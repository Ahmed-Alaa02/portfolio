import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetails } from "@/components/lumina/Pages";
import { seedServices } from "@/data/lumina";

export const dynamicParams = false;

export function generateStaticParams() {
  return seedServices.map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = seedServices.find((s) => s.id === slug);
  if (!service) return {};
  return {
    title: service.name.ar,
    description: `${service.summary.ar} (خدمة في عيادة أسنان تجريبية، والسعر افتراضي.)`,
    alternates: { canonical: `/demo/dental-clinic/services/${slug}` },
  };
}

export default async function LuminaServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!seedServices.some((s) => s.id === slug)) notFound();
  return <ServiceDetails slug={slug} />;
}
