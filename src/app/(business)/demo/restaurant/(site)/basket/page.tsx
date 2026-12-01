import type { Metadata } from "next";

import Basket from "@/components/sofra/Basket";

export const metadata: Metadata = {
  title: "السلة",
  description: "سلة طلب تجريبية: استلام أو توصيل، ورسوم التوصيل، وتأكيد طلب تجريبي. مفيش طلب حقيقي بيتبعت.",
  alternates: { canonical: "/demo/restaurant/basket" },
};

export default function Page() {
  return <Basket />;
}
