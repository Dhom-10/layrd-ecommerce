/* eslint-disable @next/next/no-img-element -- brand SVGs are tiny and must keep their exact vector shapes */
import Link from "next/link";
import AnimatedLogo from "./AnimatedLogo";

/**
 * Official LÄYRD logo files from the brand folder (public/brand/*.svg).
 * - horizontal: icon + wordmark side by side (header)
 * - stacked: icon above wordmark (footer, admin sidebar)
 */

/** Just the spiral icon. Use tone="white" on dark backgrounds. */
export function SpiralMark({ className = "", tone = "white" }: { className?: string; tone?: "white" | "black" | "brown" }) {
  return <img src={`/brand/${tone}-icon.svg`} alt="" aria-hidden="true" className={`object-contain ${className}`} />;
}

export default function Logo({
  variant = "horizontal",
  inverted = false,
  className = "",
  href = "/home",
  animated = false,
}: {
  variant?: "horizontal" | "stacked";
  inverted?: boolean;
  className?: string;
  href?: string;
  /** play the logo animation (horizontal variant only) */
  animated?: boolean;
}) {
  const color = inverted ? "white" : "black";

  if (variant === "stacked") {
    return (
      <Link href={href} className={`block ${className}`} aria-label="LÄYRD home">
        <img src={`/brand/${color}-primary.svg`} alt="LÄYRD" className="h-28 md:h-36 w-auto" />
      </Link>
    );
  }

  return (
    <Link href={href} className={`block ${className}`} aria-label="LÄYRD home">
      {animated ? (
        <AnimatedLogo variant="horizontal" className={`block h-10 md:h-[87px] w-auto ${inverted ? "text-white" : "text-black"}`} />
      ) : (
        <img src={`/brand/${color}-horizontal.svg`} alt="LÄYRD" className="h-10 md:h-[87px] w-auto" />
      )}
    </Link>
  );
}
