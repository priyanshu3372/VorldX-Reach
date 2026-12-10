import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";

export type Theme = "light" | "dark";
const KEY = "vorldx-theme";
type Ctx = {
  theme: Theme;
  /** Chart palette derived from the active theme so charts never re-mount on switch. */
  palette: { ink: string; muted: string; line: string; grid: string; a: string; b: string; c: string; surface: string };
};

const ThemeCtx = createContext<Ctx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme: Theme = "dark";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    try {
      localStorage.setItem(KEY, "dark");
    } catch {
      /* private mode / storage blocked — dark mode still applies */
    }
    const meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (!meta) {
      const m = document.createElement("meta");
      m.setAttribute("name", "theme-color");
      m.setAttribute("content", "#000000");
      document.head.appendChild(m);
    } else {
      meta.setAttribute("content", "#000000");
    }
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      theme,
      palette: {
        ink: "#f4f4fb",
        muted: "#b6bec8",
        line: "#202832",
        grid: "rgba(22,133,232,0.12)",
        a: "#1685e8",
        b: "#1685e8",
        c: "#ffc42e",
        surface: "#101419",
      },
    }),
    [],
  );

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
