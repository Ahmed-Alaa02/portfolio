import type { ReactNode } from "react";
import type { ServiceIcon } from "@/data/lumina";

type IconProps = { className?: string };

function Svg({ className = "h-5 w-5", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const CalendarIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </Svg>
);
export const ClockIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
);
export const PinIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.4" />
  </Svg>
);
export const UserIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
  </Svg>
);
export const CheckIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);
export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const MenuIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);
export const GlobeIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5Z" />
  </Svg>
);
export const PhoneIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />
  </Svg>
);
/** Points to the "forward" direction; flipped in RTL by the caller. */
export const ArrowIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <Svg className={`${className} rtl:-scale-x-100`}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);
export const ChevronIcon = ({ className = "h-5 w-5" }: IconProps) => (
  <Svg className={`${className} rtl:-scale-x-100`}>
    <path d="m9 6 6 6-6 6" />
  </Svg>
);
export const ChevronDownIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m6 9 6 6 6-6" />
  </Svg>
);
export const InfoIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 8h.01" />
  </Svg>
);
export const ShieldIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-2.5Z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);
export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Svg>
);
export const PlusIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);
export const PencilIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.5 19.5 5.5 15 15.8 4.7a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L9 18.5l-4.5 1Z" />
  </Svg>
);
export const ResetIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" />
    <path d="M4.5 4.5V9H9" />
  </Svg>
);
export const ListIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />
  </Svg>
);
export const ColumnsIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M9.5 4.5v15M14.5 4.5v15" />
  </Svg>
);
export const StethoscopeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 3.5v5a4 4 0 0 0 8 0v-5M6 3.5H4.5M14 3.5h1.5M10 12.5v2.5a4.5 4.5 0 0 0 9 0v-2" />
    <circle cx="19" cy="11" r="2" />
  </Svg>
);
export const ToothIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 6c-1.8-1.6-4.5-2.4-6.3-.6C3.8 7.3 4.4 11 5.6 13.6c.9 2 1 4.4 1.8 6.2.5 1.1 1.9 1 2.2-.2l1-4.1c.3-1.2 2.5-1.2 2.8 0l1 4.1c.3 1.2 1.7 1.3 2.2.2.8-1.8.9-4.2 1.8-6.2 1.2-2.6 1.8-6.3-.1-8.2C16.5 3.6 13.8 4.4 12 6Z" />
  </Svg>
);
export const WarnIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 4 3 19.5h18L12 4Z" />
    <path d="M12 10v4.5M12 17h.01" />
  </Svg>
);
export const DownloadIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" />
  </Svg>
);

const serviceIconPaths: Record<ServiceIcon, ReactNode> = {
  check: (
    <>
      <rect x="5.5" y="4.5" width="13" height="16" rx="2" />
      <path d="M9 4.5V3.5h6v1M9 12l2 2 4-4" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 4v4M12 16v4M4 12h4M16 12h4" />
      <path d="m7 7 1.8 1.8M15.2 15.2 17 17M17 7l-1.8 1.8M8.8 15.2 7 17" />
    </>
  ),
  fill: (
    <>
      <path d="M12 6c-1.8-1.6-4.5-2.4-6.3-.6C3.8 7.3 4.4 11 5.6 13.6c.9 2 1 4.4 1.8 6.2.5 1.1 1.9 1 2.2-.2l1-4.1c.3-1.2 2.5-1.2 2.8 0l1 4.1c.3 1.2 1.7 1.3 2.2.2.8-1.8.9-4.2 1.8-6.2 1.2-2.6 1.8-6.3-.1-8.2C16.5 3.6 13.8 4.4 12 6Z" />
      <circle cx="12" cy="10" r="1.8" />
    </>
  ),
  root: (
    <>
      <path d="M7 4.5c1.5-.8 3.5-.6 5 .5 1.5-1.1 3.5-1.3 5-.5 1.6 1 1.6 3.6.8 5.6-.6 1.6-1.6 2.6-2.2 4.2L14.5 20M9.5 20 8.4 14.3C7.8 12.7 6.8 11.7 6.2 10.1 5.4 8.1 5.4 5.5 7 4.5Z" />
      <path d="M12 9v6" />
    </>
  ),
  smile: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8 13.5c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  braces: (
    <>
      <path d="M3.5 9.5c2.5-1.5 5.3-2.2 8.5-2.2s6 .7 8.5 2.2M3.5 9.5c.3 3.8 3.8 6.8 8.5 6.8s8.2-3 8.5-6.8" />
      <path d="M3.8 11.5h16.4" />
      <rect x="6.6" y="10.3" width="2.2" height="2.4" rx=".5" />
      <rect x="10.9" y="10.3" width="2.2" height="2.4" rx=".5" />
      <rect x="15.2" y="10.3" width="2.2" height="2.4" rx=".5" />
    </>
  ),
  implant: (
    <>
      <path d="M7.5 3.5h9l-1 4h-7l-1-4Z" />
      <path d="M9 7.5h6M9.5 10h5M10 12.5h4M10.5 15h3M11 17.5h2L12 20.5l-1-3Z" />
    </>
  ),
  kids: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8M9 10h.01M15 10h.01M10 4c.5 1 1.5 1.5 2.5 1" />
    </>
  ),
};

export const ServiceGlyph = ({ icon, className }: IconProps & { icon: ServiceIcon }) => (
  <Svg className={className}>{serviceIconPaths[icon]}</Svg>
);
