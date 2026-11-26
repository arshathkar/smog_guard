"use client";

import { useEffect } from "react";
import { useStore } from "@/domain/store";

/** Apply theme, glass reduction, high-contrast, text-size, and reduced-motion preferences onto html dataset attributes. */
export function PreferenceApplier() {
  const preferences = useStore((s) => s.preferences);

  useEffect(() => {
    const root = document.documentElement;

    // Theme
    if (preferences.theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      root.setAttribute("data-theme", mediaQuery.matches ? "dark" : "light");

      const handleChange = (e: MediaQueryListEvent) => {
        root.setAttribute("data-theme", e.matches ? "dark" : "light");
      };
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    } else {
      root.setAttribute("data-theme", preferences.theme);
    }

    // Contrast
    if (preferences.contrastHigh) {
      root.setAttribute("data-contrast", "high");
    } else {
      root.removeAttribute("data-contrast");
    }

    // Glass
    if (preferences.glassReduced) {
      root.setAttribute("data-glass", "reduced");
    } else {
      root.removeAttribute("data-glass");
    }

    // Motion
    if (preferences.motionReduced) {
      root.setAttribute("data-motion", "reduced");
    } else {
      root.removeAttribute("data-motion");
    }

    // Text Size
    if (preferences.textSize && preferences.textSize !== "normal") {
      root.setAttribute("data-text-size", preferences.textSize);
    } else {
      root.removeAttribute("data-text-size");
    }
  }, [preferences]);

  return null;
}
