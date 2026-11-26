"use client";

import { useEffect } from "react";
import { useStore } from "@/domain/store";

function applyFlag(el: HTMLElement, attr: string, enabled: boolean | undefined, value: string) {
  if (enabled) el.setAttribute(attr, value);
  else el.removeAttribute(attr);
}

/** Apply theme, glass reduction, high-contrast, text-size, and reduced-motion preferences onto html dataset attributes. */
export function PreferenceApplier() {
  const preferences = useStore((s) => s.preferences);

  useEffect(() => {
    const root = document.documentElement;
    let cleanup: (() => void) | undefined;

    if (preferences.theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      root.setAttribute("data-theme", mediaQuery.matches ? "dark" : "light");
      const handleChange = (e: MediaQueryListEvent) => {
        root.setAttribute("data-theme", e.matches ? "dark" : "light");
      };
      mediaQuery.addEventListener("change", handleChange);
      cleanup = () => mediaQuery.removeEventListener("change", handleChange);
    } else {
      root.setAttribute("data-theme", preferences.theme);
    }

    applyFlag(root, "data-contrast", preferences.contrastHigh, "high");
    applyFlag(root, "data-glass", preferences.glassReduced, "reduced");
    applyFlag(root, "data-motion", preferences.motionReduced, "reduced");
    applyFlag(root, "data-text-size", preferences.textSize !== "normal", preferences.textSize);
    return cleanup;
  }, [preferences]);

  return null;
}
