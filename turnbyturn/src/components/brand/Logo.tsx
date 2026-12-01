import Image from "next/image";

/**
 * TBT logo artwork, extracted unedited from the brand guideline PDF.
 * Pick the version by background (guideline p.5 & p.8):
 *  - primary: white / paper backgrounds
 *  - reversed: Inked Willow, Ink 900 and other dark fields (never pure black)
 *  - mono-white: Green Core
 *  - mono-ink: single-colour use on light backgrounds
 * Minimum on-screen widths (p.7): horizontal two-colour 260px, horizontal mono/reversed 176px.
 */
type Version = "primary" | "reversed" | "mono-white" | "mono-ink";

const RATIO = 239.8 / 57.0;

export function Logo({ version = "primary", width = 220, className = "", priority }: { version?: Version; width?: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src={`/brand/tbt-logo-${version}.svg`}
      alt="Turn By Turn"
      width={width}
      height={Math.round(width / RATIO)}
      className={className}
      priority={priority}
      unoptimized
    />
  );
}

export function Symbol({ version = "primary", size = 88, className = "" }: { version?: Version; size?: number; className?: string }) {
  const ratio = version === "primary" ? 139.4 / 93.9 : 80.3 / 57.0;
  return (
    <Image src={`/brand/tbt-symbol-${version}.svg`} alt="Turn By Turn" width={size} height={Math.round(size / ratio)} className={className} unoptimized />
  );
}
