import Link from "next/link";

/**
 * LÄYRD logo (spiral mark + wordmark).
 * NOTE: built in code because the Figma asset export was blocked.
 * To use the exact brand file, export the logo from Figma as SVG into /public/brand/
 * and swap <SpiralMark /> + the text for an <img>.
 */
export function SpiralMark({ className = "", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="none">
      <circle cx="50" cy="50" r="46" stroke={color} strokeWidth="6" />
      <path
        d="M50 50c0-5 6-7 9-3 4 5-1 12-8 12-9 0-14-9-11-17 4-10 17-13 25-6 10 8 8 25-4 31-14 7-31-1-34-16-3-16 9-31 26-32"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Logo({
  variant = "horizontal",
  inverted = false,
  className = "",
  href = "/home",
}: {
  variant?: "horizontal" | "stacked";
  inverted?: boolean;
  className?: string;
  href?: string;
}) {
  const color = inverted ? "text-white" : "text-black";

  if (variant === "stacked") {
    return (
      <Link href={href} className={`flex flex-col items-center ${color} ${className}`} aria-label="LÄYRD home">
        <SpiralMark className="w-16 h-16 md:w-24 md:h-24" />
        <span className="font-montserrat text-3xl md:text-5xl tracking-[0.12em] mt-2">LÄYRD</span>
      </Link>
    );
  }

  return (
    <Link href={href} className={`flex items-center gap-2 md:gap-4 ${color} ${className}`} aria-label="LÄYRD home">
      <SpiralMark className="w-9 h-9 md:w-[72px] md:h-[72px]" />
      <span className="font-montserrat text-[28px] md:text-[56px] leading-none tracking-[0.08em]">LÄYRD</span>
    </Link>
  );
}
