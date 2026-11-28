import type { Metadata } from "next";
import { Suspense } from "react";
import ProductListing from "@/components/gift-shop/ProductListing";

export const metadata: Metadata = {
  title: "كل المنتجات",
  alternates: { canonical: "/demo/gift-shop/products" },
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-6xl px-4 py-10" />}>
      <ProductListing />
    </Suspense>
  );
}
