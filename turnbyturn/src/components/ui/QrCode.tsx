"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** Scannable QR code (SVG) for a path on this site, e.g. a ticket's verify link. */
export function QrCode({ path, size = 72, label }: { path: string; size?: number; label: string }) {
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const url = new URL(path, window.location.origin).toString();
    QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1f1b18", light: "#ffffff" } })
      .then((s) => !cancelled && setSvg(s))
      .catch(() => !cancelled && setSvg(null));
    return () => {
      cancelled = true;
    };
  }, [path]);

  return (
    <span
      role="img"
      aria-label={label}
      className="inline-block shrink-0 bg-white [&>svg]:h-full [&>svg]:w-full"
      style={{ width: size, height: size }}
      // The SVG is generated locally by the qrcode library from our own URL.
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
