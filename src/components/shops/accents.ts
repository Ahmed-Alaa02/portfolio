/**
 * Brand accents of the three demos, tuned for the dark /shops background.
 * Each demo keeps its own colour (berry/rose, teal/mint, terracotta/saffron)
 * inside the page's dark-and-gold frame. Class names are spelled out in full
 * so Tailwind can see them.
 */
export const ACCENTS = {
  store: {
    text: "text-[#E3A891]",
    dot: "bg-[#E3A891]",
    pill: "border-[#E3A891]/35 bg-[#E3A891]/10 text-[#F0C3B0]",
    button: "bg-[#7A2E3A] hover:bg-[#93394A] text-white shadow-[0_18px_40px_-18px_rgba(122,46,58,0.9)]",
    glow: "bg-[radial-gradient(ellipse_60%_70%_at_85%_20%,rgba(196,134,106,0.20),transparent_70%)]",
    rule: "from-transparent via-[#E3A891]/60 to-transparent",
    selected: "border-[#E3A891]/60 bg-[#E3A891]/[0.08]",
    chip: "border-[#E3A891]/60 bg-[#E3A891]/15 text-[#F6D3C4]",
  },
  booking: {
    text: "text-[#7FD3C3]",
    dot: "bg-[#7FD3C3]",
    pill: "border-[#7FD3C3]/35 bg-[#7FD3C3]/10 text-[#A6E3D7]",
    button: "bg-[#0E5E6F] hover:bg-[#12768A] text-white shadow-[0_18px_40px_-18px_rgba(14,94,111,0.95)]",
    glow: "bg-[radial-gradient(ellipse_60%_70%_at_15%_25%,rgba(14,94,111,0.34),transparent_70%)]",
    rule: "from-transparent via-[#7FD3C3]/60 to-transparent",
    selected: "border-[#7FD3C3]/60 bg-[#7FD3C3]/[0.08]",
    chip: "border-[#7FD3C3]/60 bg-[#7FD3C3]/15 text-[#C3EEE5]",
  },
  restaurant: {
    text: "text-[#F0B84A]",
    dot: "bg-[#F0B84A]",
    pill: "border-[#F0B84A]/35 bg-[#F0B84A]/10 text-[#F6CE7A]",
    button: "bg-[#C4532F] hover:bg-[#D9643E] text-white shadow-[0_18px_40px_-18px_rgba(196,83,47,0.95)]",
    glow: "bg-[radial-gradient(ellipse_60%_70%_at_80%_80%,rgba(196,83,47,0.24),transparent_70%)]",
    rule: "from-transparent via-[#F0B84A]/60 to-transparent",
    selected: "border-[#F0B84A]/60 bg-[#F0B84A]/[0.08]",
    chip: "border-[#F0B84A]/60 bg-[#F0B84A]/15 text-[#FADDA0]",
  },
} as const;

export type AccentKey = keyof typeof ACCENTS;

export const accentOf = (id: string) => ACCENTS[(id in ACCENTS ? id : "store") as AccentKey];
