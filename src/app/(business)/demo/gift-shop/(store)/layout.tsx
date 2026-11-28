import { StoreFooter, StoreHeader } from "@/components/gift-shop/StoreChrome";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreHeader />
      <main id="main">{children}</main>
      <StoreFooter />
    </>
  );
}
