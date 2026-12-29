import { useSyncExternalStore } from "react";

export type ThemeChoice = "system" | "light" | "dark";
type ResolvedTheme = "light" | "dark";

// index.html içindeki ilk boyama betiği aynı anahtarı okur.
const STORAGE_KEY = "saha360.theme";
const TRANSITION_MS = 220;

const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();
let choice: ThemeChoice = readChoice();
let transitionTimer = 0;

function readChoice(): ThemeChoice {
  const saved = readPreference(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

function resolved(): ResolvedTheme {
  if (choice === "system") {
    return deviceDark.matches ? "dark" : "light";
  }
  return choice;
}

function apply(animate: boolean): void {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-transition");
    window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(
      () => root.classList.remove("theme-transition"),
      TRANSITION_MS,
    );
  }
  root.dataset.theme = resolved();
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

deviceDark.addEventListener("change", () => {
  if (choice === "system") {
    apply(true);
  }
});
apply(false);

export function setThemeChoice(next: ThemeChoice): void {
  choice = next;
  savePreference(STORAGE_KEY, next === "system" ? null : next);
  apply(true);
}

export function useTheme(): { choice: ThemeChoice; resolved: ResolvedTheme } {
  return {
    choice: useSyncExternalStore(subscribe, () => choice),
    resolved: useSyncExternalStore(subscribe, resolved),
  };
}

// Tarayıcı depolamayı kapatmışsa tercih yalnızca açık sekmede geçerli olur.
export function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function savePreference(key: string, value: string | null): void {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    if (import.meta.env.DEV) {
      console.warn("Görünüm tercihi saklanamadı.");
    }
  }
}
