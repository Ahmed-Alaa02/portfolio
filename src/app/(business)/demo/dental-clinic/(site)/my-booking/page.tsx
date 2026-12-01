import type { Metadata } from "next";
import { Suspense } from "react";
import MyBooking from "@/components/lumina/MyBooking";

export const metadata: Metadata = {
  title: "حجزي",
  description: "تعديل أو إلغاء حجز تجريبي بكود الحجز. الحجوزات التجريبية مؤقتة في جلسة المتصفح.",
  alternates: { canonical: "/demo/dental-clinic/my-booking" },
};

export default function LuminaMyBookingPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <MyBooking />
    </Suspense>
  );
}
