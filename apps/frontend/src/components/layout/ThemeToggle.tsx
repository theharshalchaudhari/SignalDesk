"use client";

import * as React from "react";
import {
  applyTheme,
  readThemePreference,
  saveThemePreference,
  type ThemeMode,
} from "./theme";

const THEME_CHANGE_EVENT = "signaldesk-theme-change";

function SunIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function getSystemTheme(media: MediaQueryList): ThemeMode {
  return media.matches ? "dark" : "light";
}

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onMediaChange = () => {
    if (!readThemePreference()) applyTheme(getSystemTheme(media));
    callback();
  };
  const onCustomChange = () => {
    callback();
  };

  media.addEventListener("change", onMediaChange);
  window.addEventListener(THEME_CHANGE_EVENT, onCustomChange);

  return () => {
    media.removeEventListener("change", onMediaChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onCustomChange);
  };
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = React.useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const [mounted, setMounted] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? theme === "dark" : false;

  const toggleTheme = () => {
    const nextMode: ThemeMode = isDark ? "light" : "dark";
    saveThemePreference(nextMode);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  const showSun = hovered ? !isDark : isDark;

  return (
    <div className="relative flex shrink-0 items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-secondary/40 blur-[18px]"
      />
      <button
        type="button"
        onClick={toggleTheme}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={
          mounted
            ? isDark
              ? "Switch to light theme"
              : "Switch to dark theme"
            : "Toggle theme"
        }
        aria-pressed={mounted ? isDark : undefined}
        className={`relative flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-md transition-all duration-200 ease-out hover:opacity-95 hover:shadow-lg active:scale-95 active:shadow-sm ${className}`}
      >
        <span className="relative h-5 w-5">
          <SunIcon
            className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
              showSun ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"
            }`}
          />
          <MoonIcon
            className={`absolute inset-0 h-5 w-5 transition-all duration-200 ${
              !showSun ? "rotate-0 opacity-100" : "rotate-90 opacity-0"
            }`}
          />
        </span>
      </button>
    </div>
  );
}
