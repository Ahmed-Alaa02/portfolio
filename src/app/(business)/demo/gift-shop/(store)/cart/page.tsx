import type { Metadata } from "next";
import CartView from "@/components/gift-shop/CartView";

export const metadata: Metadata = {
  title: "السلة",
  alternates: { canonical: "/demo/gift-shop/cart" },
};

export default function CartPage() {
  return <CartView />;
}
