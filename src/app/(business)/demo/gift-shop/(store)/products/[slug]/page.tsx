import type { Metadata } from "next";
import ProductDetails from "@/components/gift-shop/ProductDetails";
import { seedProducts } from "@/data/giftShop";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return seedProducts.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = seedProducts.find((p) => p.id === slug);
  if (!product) return { title: "منتج" };
  return {
    title: product.name,
    description: `${product.short} — منتج افتراضي في نموذج متجر هدايا تجريبي.`,
    alternates: { canonical: `/demo/gift-shop/products/${product.id}` },
  };
}

// Products added from the demo dashboard only exist in the visitor's browser,
// so unknown slugs still render and are resolved on the client.
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  return <ProductDetails id={slug} />;
}
