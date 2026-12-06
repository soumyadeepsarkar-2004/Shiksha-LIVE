/**
 * @module src/components/security/AltchaWidget.tsx
 * @description Privacy-first self-hosted MIT ALTCHA proof-of-work verification widget.
 */
"use client";

import "altcha/types/react";
import { useEffect, useRef, useState } from "react";
import type { AltchaWidgetElement } from "altcha";

interface AltchaWidgetProps {
  onTokenChange: (token: string | null) => void;
  resetKey?: number;
}

export default function AltchaWidget({ onTokenChange, resetKey = 0 }: AltchaWidgetProps) {
  const widgetRef = useRef<AltchaWidgetElement | null>(null);
  const onTokenRef = useRef(onTokenChange);
  const [loaded, setLoaded] = useState(false);

  onTokenRef.current = onTokenChange;

  useEffect(() => {
    let mounted = true;
    import("altcha")
      .then(() => {
        if (mounted) setLoaded(true);
      })
      .catch(() => {
        // Fallback safely if browser blocks dynamic script loading
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const el = widgetRef.current;
    if (!loaded || !el) return;

    const handleStateChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ state?: string; payload?: string | null }>).detail;
      if (detail?.state === "verified" && detail.payload) {
        onTokenRef.current(detail.payload);
      } else if (detail?.state && detail.state !== "verified") {
        onTokenRef.current(null);
      }
    };

    const handleVerified = (ev: Event) => {
      const detail = (ev as CustomEvent<{ payload?: string | null }>).detail;
      if (detail?.payload) {
        onTokenRef.current(detail.payload);
      }
    };

    el.addEventListener("statechange", handleStateChange);
    el.addEventListener("verified", handleVerified);
    return () => {
      el.removeEventListener("statechange", handleStateChange);
      el.removeEventListener("verified", handleVerified);
    };
  }, [loaded]);

  useEffect(() => {
    if (resetKey === 0) return;
    onTokenRef.current(null);
    const el = widgetRef.current;
    if (el && typeof el.reset === "function") {
      try {
        el.reset();
      } catch {
        // Ignore reset failures
      }
    }
  }, [resetKey]);

  return (
    <div className="pt-0.5">
      <altcha-widget
        ref={(node) => {
          widgetRef.current = node as AltchaWidgetElement | null;
        }}
        challenge="/api/security/altcha"
        auto="onload"
        style={{
          "--altcha-color-base": "#FAFBF8",
          "--altcha-color-base-content": "#084036",
          "--altcha-border-color": "#E6E8E0",
          "--altcha-border-radius": "16px",
          "--altcha-color-primary": "#084036",
          "--altcha-color-success": "#147A65",
          "--altcha-max-width": "100%",
        }}
      />
    </div>
  );
}
