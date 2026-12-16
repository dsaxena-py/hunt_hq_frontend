"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A company logo that falls back to its initial if the image won't load. */
export function LogoImage({ src, className, fallback }: { src: string; className: string; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // The image may have failed before React attached onError.
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  if (failed) return fallback;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote logos from many hosts
    <img ref={ref} src={src} alt="" loading="lazy" onError={() => setFailed(true)} className={className} />
  );
}
