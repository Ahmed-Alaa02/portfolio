import type { Metadata } from "next";
import { Suspense } from "react";
import AdminDashboard from "@/components/lumina/AdminDashboard";

export const metadata: Metadata = {
  title: "لوحة التحكم التجريبية",
  description:
    "معاينة تجريبية للوحة تحكم عيادة: جدول اليوم، المواعيد وحالاتها، الأطباء، والخدمات. التعديلات مؤقتة ومش متوصلة بأي قاعدة بيانات.",
  alternates: { canonical: "/demo/dental-clinic/admin" },
};

export default function LuminaAdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <AdminDashboard />
    </Suspense>
  );
}
