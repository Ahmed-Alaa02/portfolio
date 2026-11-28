type IconProps = { className?: string };

const base = {
  fill: "none",
  viewBox: "0 0 24 24",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const BagIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M6 7h12l1 13H5L6 7z" />
    <path d="M9 7a3 3 0 016 0" />
  </svg>
);

export const SearchIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export const MenuIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const CloseIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const PlusIcon = ({ className = "h-4 w-4" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = ({ className = "h-4 w-4" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M5 12h14" />
  </svg>
);

export const TrashIcon = ({ className = "h-4 w-4" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
);

export const ArrowIcon = ({ className = "h-4 w-4" }: IconProps) => (
  // Points "forward" in RTL (towards the left).
  <svg className={className} {...base}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const CheckIcon = ({ className = "h-4 w-4" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const TruckIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </svg>
);

export const GiftIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13" />
    <path d="M12 7c-1.5-3-5-3.5-5-1.2C7 7 9 7 12 7zM12 7c1.5-3 5-3.5 5-1.2C17 7 15 7 12 7z" />
  </svg>
);

export const CardIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <rect x="3" y="5.5" width="18" height="13" rx="2" />
    <path d="M3 10h18M7 15h3" />
  </svg>
);

export const CashIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <rect x="2.5" y="6" width="19" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6 9.5v5M18 9.5v5" />
  </svg>
);

export const AlertIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M12 4l9 16H3L12 4z" />
    <path d="M12 10v4M12 17h.01" />
  </svg>
);

export const GridIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="7" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
    <rect x="13" y="13" width="7" height="7" rx="1.5" />
  </svg>
);

export const BoxIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z" />
    <path d="M3.5 7.5L12 12l8.5-4.5M12 12v9" />
  </svg>
);

export const TagIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M3 12V4h8l10 10-8 8L3 12z" />
    <circle cx="7.5" cy="8.5" r="1.3" />
  </svg>
);

export const ReceiptIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
    <path d="M9 8h6M9 12h6" />
  </svg>
);

export const UsersIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <svg className={className} {...base}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5" />
    <path d="M16 4.5a3.5 3.5 0 010 7M18 14.5c1.9.7 3.1 2.6 3.5 5.5" />
  </svg>
);

export const ResetIcon = ({ className = "h-4 w-4" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M4 4v6h6" />
    <path d="M5.5 15a7 7 0 101.6-7.3L4 10" />
  </svg>
);

export const PencilIcon = ({ className = "h-4 w-4" }: IconProps) => (
  <svg className={className} {...base}>
    <path d="M4 20h4L19 9l-4-4L4 16v4z" />
  </svg>
);
