import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[1.15em] w-[1.15em] shrink-0"
      {...props}
    >
      {children}
    </svg>
  );
}

export const LeafIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6" />
  </Base>
);

export const SearchIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </Base>
);

export const PinIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="2.6" />
  </Base>
);

export const ClockIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5l3.2 2" />
  </Base>
);

export const TargetIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22" />
  </Base>
);

export const ArrowIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h13M12 6l6 6-6 6" />
  </Base>
);

export const BowlIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 11h17" />
    <path d="M20 11a8 8 0 0 1-16 0" />
    <path d="M12 3.5c-1.4 1.2-1.4 2.6 0 3.8" />
    <path d="M8.5 4.2c-1 .9-1 2 0 2.9" />
  </Base>
);

export const ChartIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 20.5h17" />
    <rect x="5.5" y="11" width="3" height="7" rx="1" />
    <rect x="10.5" y="6" width="3" height="12" rx="1" />
    <rect x="15.5" y="13" width="3" height="5" rx="1" />
  </Base>
);

export const RerouteIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M16 3l3.5 3.5L16 10" />
    <path d="M19.5 6.5H9A4.5 4.5 0 0 0 4.5 11" />
    <path d="M8 21l-3.5-3.5L8 14" />
    <path d="M4.5 17.5H15a4.5 4.5 0 0 0 4.5-4.5" />
  </Base>
);

export const PlusIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);

export const CartIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="9.5" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
    <path d="M2.5 3.5h2.4l2.3 12h11l1.9-8.5H6.4" />
  </Base>
);

export const BusIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="4" y="4" width="16" height="13" rx="2.5" />
    <path d="M4 11.5h16" />
    <path d="M7.5 17v2M16.5 17v2" />
    <circle cx="8" cy="14.2" r="1" />
    <circle cx="16" cy="14.2" r="1" />
  </Base>
);

export const HeartIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 20.5S3.5 15 3.5 8.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 1.9C20.5 15 12 20.5 12 20.5Z" />
  </Base>
);

export const TrophyIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M8 21h8M12 17v4M6 4h12v4a6 6 0 0 1-12 0Z" />
    <path d="M6 6H4.2A1.8 1.8 0 0 0 6 8.5M18 6h1.8A1.8 1.8 0 0 1 18 8.5" />
  </Base>
);

export const HomeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 11 12 4l8 7" />
    <path d="M6 10v10h12V10" />
  </Base>
);

export const MoreIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="5" cy="12" r="1.3" />
    <circle cx="12" cy="12" r="1.3" />
    <circle cx="19" cy="12" r="1.3" />
  </Base>
);

export const DownIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4v13M6 12l6 6 6-6" />
  </Base>
);

export const CheckIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Base>
);

export const AlertIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 9v4M12 17h.01" />
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
  </Base>
);
