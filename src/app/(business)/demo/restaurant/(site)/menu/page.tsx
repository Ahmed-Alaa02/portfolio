import type { Metadata } from "next";
import { Suspense } from "react";
import Menu from "@/components/sofra/Menu";

export const metadata: Metadata = {
  title: "المنيو",
  description: "منيو مطعم تجريبي بالصور والأسعار والإضافات، مع بحث وفلاتر ووضع طلب من الترابيزة. الأصناف والأسعار افتراضية.",
  alternates: { canonical: "/demo/restaurant/menu" },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Menu />
    </Suspense>
  );
}
