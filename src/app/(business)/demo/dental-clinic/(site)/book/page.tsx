import type { Metadata } from "next";
import { Suspense } from "react";
import BookingWizard from "@/components/lumina/BookingWizard";

export const metadata: Metadata = {
  title: "احجز موعد",
  description: "تجربة حجز موعد في عيادة أسنان تجريبية: اختار الخدمة والطبيب والمعاد. الحجز افتراضي ومش بيوصل لأي عيادة.",
  alternates: { canonical: "/demo/dental-clinic/book" },
};

export default function LuminaBookPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <BookingWizard />
    </Suspense>
  );
}
