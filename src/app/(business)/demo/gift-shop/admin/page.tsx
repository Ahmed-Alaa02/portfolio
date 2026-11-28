import type { Metadata } from "next";
import { Suspense } from "react";
import AdminDashboard from "@/components/gift-shop/AdminDashboard";

export const metadata: Metadata = {
  title: "لوحة التحكم التجريبية",
  description:
    "معاينة تجريبية للوحة تحكم متجر إلكتروني: المنتجات والأسعار والتوفر والأقسام والطلبات. التعديلات مؤقتة ومش متوصلة بأي قاعدة بيانات.",
  alternates: { canonical: "/demo/gift-shop/admin" },
};

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <AdminDashboard />
    </Suspense>
  );
}
