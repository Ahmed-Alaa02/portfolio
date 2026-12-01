import type { Metadata } from "next";
import { ServicesList } from "@/components/lumina/Pages";

export const metadata: Metadata = {
  title: "الخدمات والأسعار",
  description: "خدمات عيادة أسنان تجريبية بالمدة والسعر المبدئي لكل خدمة. كل البيانات افتراضية.",
  alternates: { canonical: "/demo/dental-clinic/services" },
};

export default function LuminaServicesPage() {
  return <ServicesList />;
}
