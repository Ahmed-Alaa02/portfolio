import type { Metadata } from "next";
import { Suspense } from "react";
import OrderStatus from "@/components/sofra/OrderStatus";

export const metadata: Metadata = {
  title: "تتبّع الطلب",
  description: "متابعة حالة طلب تجريبي. الطلبات التجريبية مؤقتة في جلسة المتصفح.",
  alternates: { canonical: "/demo/restaurant/order" },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <OrderStatus />
    </Suspense>
  );
}
