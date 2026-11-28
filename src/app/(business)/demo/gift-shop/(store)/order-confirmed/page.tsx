import type { Metadata } from "next";
import OrderConfirmation from "@/components/gift-shop/OrderConfirmation";

export const metadata: Metadata = {
  title: "تأكيد الطلب التجريبي",
  alternates: { canonical: "/demo/gift-shop/order-confirmed" },
};

export default function OrderConfirmedPage() {
  return <OrderConfirmation />;
}
