import type { Metadata } from "next";
import { DoctorsList } from "@/components/lumina/Pages";

export const metadata: Metadata = {
  title: "الأطباء",
  description: "أطباء عيادة أسنان تجريبية بالتخصصات وأيام العمل. الأطباء شخصيات افتراضية.",
  alternates: { canonical: "/demo/dental-clinic/doctors" },
};

export default function LuminaDoctorsPage() {
  return <DoctorsList />;
}
