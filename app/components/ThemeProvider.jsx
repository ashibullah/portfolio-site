"use client";

import { createContext, useContext, useCallback, useSyncExternalStore } from "react";

const ThemeContext = createContext({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

const listeners = new Set();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function applyThemeToDom(nextTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", nextTheme === "dark");
  try {
    localStorage.setItem("theme", nextTheme);
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  emitChange();
}

function subscribe(listener) {
  listeners.add(listener);
  const handleStorage = (e) => {
    if (e.key === "theme" && (e.newValue === "light" || e.newValue === "dark")) {
      document.documentElement.classList.toggle("dark", e.newValue === "dark");
      emitChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot() {
  return "dark";
}

/**
 * Provides theme state ("dark" by default, or "light") and a toggle handler
 * synchronized with the `<html>` element's `.dark` class and `localStorage`.
 */
export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((nextTheme) => {
    applyThemeToDom(nextTheme === "light" ? "light" : "dark");
  }, []);

  const toggleTheme = useCallback(() => {
    const current = getSnapshot();
    applyThemeToDom(current === "dark" ? "light" : "dark");
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
