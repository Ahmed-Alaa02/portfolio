import { SiteChrome } from "@/components/lumina/Chrome";

export default function LuminaSiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
