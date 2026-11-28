import type { Metadata } from "next";
import CheckoutForm from "@/components/gift-shop/CheckoutForm";

export const metadata: Metadata = {
  title: "إتمام الطلب",
  alternates: { canonical: "/demo/gift-shop/checkout" },
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
