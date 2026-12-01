import type { Metadata } from "next";
import { Suspense } from "react";
import Admin from "@/components/sofra/Admin";

export const metadata: Metadata = {
  title: "لوحة التحكم التجريبية",
  description: "معاينة تجريبية للوحة تحكم مطعم: الطلبات، الحجوزات، المنيو والأصناف، والفروع ومواعيدها. التعديلات مؤقتة ومش متوصلة بأي قاعدة بيانات.",
  alternates: { canonical: "/demo/restaurant/admin" },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Admin />
    </Suspense>
  );
}
