import type { Metadata } from "next";

import Branches from "@/components/sofra/Branches";

export const metadata: Metadata = {
  title: "الفروع",
  description: "فروع ومواعيد مطعم تجريبي، مع حالة الفتح ومناطق التوصيل. الفروع والعناوين افتراضية.",
  alternates: { canonical: "/demo/restaurant/branches" },
};

export default function Page() {
  return <Branches />;
}
