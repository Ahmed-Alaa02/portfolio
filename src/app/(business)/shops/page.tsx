import ShopsLanding, { type DemoProductPreview } from "@/components/shops/ShopsLanding";
import { SITE_URL } from "@/config/site";
import { formatEGP, seedProducts } from "@/data/giftShop";

// Rendered on the server, so only these four previews reach the browser.
const demoProducts: DemoProductPreview[] = ["blush-box", "red-roses-box", "heart-chocolates", "initials-tote"].flatMap((id) => {
  const p = seedProducts.find((x) => x.id === id);
  return p ? [{ id: p.id, name: p.name, price: formatEGP(p.price), image: p.images[0] }] : [];
});

// Describes the real service on offer. Only the two published starting prices
// are included; the custom store has no fixed price, so it's left out here.
const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "تصميم وتطوير مواقع للمحلات والعيادات والمطاعم والمشاريع الصغيرة",
  serviceType: "Website design and development",
  url: `${SITE_URL}/shops`,
  areaServed: { "@type": "Country", name: "Egypt" },
  availableLanguage: ["ar", "en"],
  provider: {
    "@type": "Person",
    name: "Ahmed Alaa",
    alternateName: "أحمد علاء",
    url: SITE_URL,
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "باقات المواقع",
    itemListElement: [
      {
        "@type": "Offer",
        name: "موقع تعريفي لبيزنسك",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 5000,
          priceCurrency: "EGP",
        },
      },
      {
        "@type": "Offer",
        name: "كتالوج منتجات متكامل",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 10000,
          priceCurrency: "EGP",
        },
      },
    ],
  },
};

export default function ShopsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <ShopsLanding demoProducts={demoProducts} />
    </>
  );
}
