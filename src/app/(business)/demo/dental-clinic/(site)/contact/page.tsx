import type { Metadata } from "next";
import { Contact } from "@/components/lumina/Pages";

export const metadata: Metadata = {
  title: "الفروع والتواصل",
  description: "فروع ومواعيد عيادة أسنان تجريبية. العناوين والخرايط توضيحية وافتراضية.",
  alternates: { canonical: "/demo/dental-clinic/contact" },
};

export default function LuminaContactPage() {
  return <Contact />;
}
