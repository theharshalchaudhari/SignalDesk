export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "signaldesk-theme";

export function readThemePreference(): ThemeMode | null {
  try {
    const preference = localStorage.getItem(THEME_STORAGE_KEY);
    return preference === "light" || preference === "dark" ? preference : null;
  } catch (error) {
    console.error("Unable to read the saved theme preference.", error);
    return null;
  }
}

export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
}

export function saveThemePreference(mode: ThemeMode) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch (error) {
    console.error("Unable to save the theme preference.", error);
  }
  applyTheme(mode);
}
