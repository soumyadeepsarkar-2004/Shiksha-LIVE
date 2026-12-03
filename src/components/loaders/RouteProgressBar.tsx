/**
 * @module src/components/loaders/RouteProgressBar.tsx
 * @description Sleek top-edge route transition progress indicator distinct from the initial splash.
 */
"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  // Stop bar whenever route or query finishes settling
  useEffect(() => {
    setNavigating(false);
  }, [pathname, searchParams]);

  // Listen cleanly to internal anchor navigation clicks
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || anchor.target === "_blank") return;

      try {
        const dest = new URL(href, window.location.origin);
        if (
          dest.origin === window.location.origin &&
          (dest.pathname !== window.location.pathname || dest.search !== window.location.search)
        ) {
          setNavigating(true);
        }
      } catch {
        // Ignore malformed links
      }
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  if (!navigating) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[90] h-[3px] bg-transparent overflow-hidden pointer-events-none no-print"
    >
      <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#084036] via-[#8EF3B8] to-[#F5C451] animate-route-slide shadow-[0_0_12px_rgba(142,243,184,0.85)]" />
    </div>
  );
}
