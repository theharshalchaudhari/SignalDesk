"use client";

import { useLayoutEffect } from "react";
import { applyTheme, readThemePreference } from "./theme";

export default function ThemeInit() {
  useLayoutEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = () => {
      const mode =
        readThemePreference() ?? (mediaQuery.matches ? "dark" : "light");
      applyTheme(mode);
    };

    apply();
    const onMediaChange = () => {
      if (!readThemePreference()) apply();
    };
    mediaQuery.addEventListener("change", onMediaChange);

    return () => {
      mediaQuery.removeEventListener("change", onMediaChange);
    };
  }, []);

  return null;
}
