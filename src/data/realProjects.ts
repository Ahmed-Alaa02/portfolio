import { projectsData } from "./projects";

/**
 * Real, completed projects shown on /shops (not concept demos).
 *
 * Source of truth: the portfolio's own project entries (src/data/projects.ts
 * and the `projects.projectsList` copy in src/locales/en.ts / ar.ts). Links
 * and tech stacks are read from there so the two never drift apart. Copy for
 * /shops lives in src/locales/shops.ts under `realProjects`.
 *
 * Screenshots in public/images/shops/real/ are web-optimized versions of the
 * portfolio screenshots in public/images/projects/.
 */
export type RealProjectId = "shehabHousing" | "gym818" | "ketanSchool";

const portfolio = (key: RealProjectId) => {
  const p = projectsData.find((x) => x.titleKey === key);
  if (!p) throw new Error(`Missing portfolio project: ${key}`);
  return p;
};

export type RealProject = {
  id: RealProjectId;
  /** Public website, or null when there is no link we can vouch for. */
  href: string | null;
  tech: string[];
  images: string[];
};

export const realProjects: RealProject[] = [
  {
    id: "shehabHousing",
    href: portfolio("shehabHousing").liveUrl,
    // The portfolio lists the gateway by its full product name.
    tech: portfolio("shehabHousing").tech.map((t) => t.replace(" Payment Gateway", "")),
    images: ["/images/shops/real/shehab-1.webp", "/images/shops/real/shehab-2.webp", "/images/shops/real/shehab-3.webp"],
  },
  {
    id: "gym818",
    href: portfolio("gym818").liveUrl,
    tech: portfolio("gym818").tech,
    images: ["/images/shops/real/gym-1.webp", "/images/shops/real/gym-2.webp", "/images/shops/real/gym-3.webp"],
  },
  {
    id: "ketanSchool",
    href: portfolio("ketanSchool").liveUrl,
    tech: portfolio("ketanSchool").tech,
    images: ["/images/shops/real/ketan-1.webp", "/images/shops/real/ketan-2.webp", "/images/shops/real/ketan-3.webp"],
  },
];

/** "https://alshehabb.com/" → "alshehabb.com" */
export const displayDomain = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
