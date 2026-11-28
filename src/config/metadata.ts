import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/config/site";

/** Shared by both root layouts: the portfolio and the Arabic business pages. */
export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: "/favicon.png",
  },
  authors: [{ name: "Ahmed Alaa", url: SITE_URL }],
  creator: "Ahmed Alaa",
};

export const baseViewport: Viewport = {
  themeColor: "#0D0C0A",
};
