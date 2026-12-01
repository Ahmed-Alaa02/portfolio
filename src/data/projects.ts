export type ProjectData = {
  id: number;
  titleKey:
    | "ketanSchool"
    | "gym818"
    | "lmsDashboard"
    | "taskr"
    | "shehabHousing"
    | "giftShopDemo"
    | "luminaDemo"
    | "sofraDemo";
  /** "concept" marks fictional demos so they're never mistaken for client work. */
  kind?: "concept" | "business";
  tech: string[];
  /** External URL, or a site-relative path (e.g. "/demo/gift-shop") opened in the same tab. */
  liveUrl: string;
  githubUrl?: string;
  images: string[];
  isRequestDemoDashboard?: boolean;
  isRequestDemoTaskr?: boolean;
};

export const projectsData: ProjectData[] = [
  {
    id: 1,
    titleKey: "ketanSchool",
    tech: ["Laravel", "PHP", "MySQL", "API", "JavaScript", "Bootstrap"],
    liveUrl: "https://lms.cyberface-solutions.com/",
    images: [
      "/images/projects/ketan-school/1.PNG",
      "/images/projects/ketan-school/2.PNG",
      "/images/projects/ketan-school/3.PNG",
    ],
  },
  {
    id: 2,
    titleKey: "gym818",
    kind: "business",
    tech: ["Wordpress", "Elementor", "Plugins", "Custom CSS", "Custom JS"],
    liveUrl: "https://818.ae/",
    images: [
      "/images/projects/818-gym/img1.PNG",
      "/images/projects/818-gym/img2.PNG",
      "/images/projects/818-gym/img3.PNG",
      "/images/projects/818-gym/img4.PNG",
    ],
  },
  {
    id: 3,
    titleKey: "lmsDashboard",
    tech: ["Laravel", "PHP", "MySQL", "JavaScript", "Bootstrap", "Breeze"],
    liveUrl: "#contact",
    isRequestDemoDashboard: true,
    images: [
      "/images/projects/lms-dashboard/1.PNG",
      "/images/projects/lms-dashboard/2.PNG",
      "/images/projects/lms-dashboard/3.PNG",
      "/images/projects/lms-dashboard/4.PNG",
    ],
  },
  {
    id: 4,
    titleKey: "shehabHousing",
    tech: [
      "Laravel",
      "PHP",
      "MySQL",
      "JavaScript",
      "Fawaterak Payment Gateway",
      "Bootstrap",
    ],
    liveUrl: "https://alshehabb.com/",
    images: [
      "/images/projects/alshehab/1.png",
      "/images/projects/alshehab/2.png",
      "/images/projects/alshehab/3.png",
      "/images/projects/alshehab/4.png",
      "/images/projects/alshehab/5.png",
      "/images/projects/alshehab/6.png",
    ],
  },
  {
    id: 6,
    titleKey: "giftShopDemo",
    kind: "concept",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    liveUrl: "/demo/gift-shop",
    images: [
      "/images/projects/gift-shop-demo/1.webp",
      "/images/projects/gift-shop-demo/2.webp",
      "/images/projects/gift-shop-demo/3.webp",
      "/images/projects/gift-shop-demo/4.webp",
    ],
  },
  {
    id: 7,
    titleKey: "luminaDemo",
    kind: "concept",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    liveUrl: "/demo/dental-clinic",
    images: [
      "/images/projects/lumina-demo/1.webp",
      "/images/projects/lumina-demo/2.webp",
      "/images/projects/lumina-demo/3.webp",
      "/images/projects/lumina-demo/4.webp",
    ],
  },
  {
    id: 8,
    titleKey: "sofraDemo",
    kind: "concept",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    liveUrl: "/demo/restaurant",
    images: [
      "/images/projects/sofra-demo/1.webp",
      "/images/projects/sofra-demo/2.webp",
      "/images/projects/sofra-demo/3.webp",
      "/images/projects/sofra-demo/4.webp",
    ],
  },
  /* Re-enable TASKR when needed:
  {
    id: 5,
    titleKey: "taskr",
    tech: ["PHP", "MySQL", "HTML 5", "CSS", "JavaScript", "Bootstrap"],
    liveUrl: "#contact",
    isRequestDemoTaskr: true,
    images: [
      "/images/projects/taskr-app/1.PNG",
      "/images/projects/taskr-app/2.PNG",
      "/images/projects/taskr-app/3.PNG",
      "/images/projects/taskr-app/4.PNG",
    ],
  },
  */
];
