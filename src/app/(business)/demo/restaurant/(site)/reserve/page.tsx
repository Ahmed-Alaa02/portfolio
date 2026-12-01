import type { Metadata } from "next";
import { Suspense } from "react";
import Reserve from "@/components/sofra/Reserve";

export const metadata: Metadata = {
  title: "احجز ترابيزة",
  description: "حجز ترابيزة تجريبي: الفرع واليوم والساعة وعدد الأفراد. الحجز افتراضي ومش بيوصل لأي مطعم.",
  alternates: { canonical: "/demo/restaurant/reserve" },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Reserve />
    </Suspense>
  );
}
