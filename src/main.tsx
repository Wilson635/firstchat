import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "@/router";
import { useThemeStore } from "@/store/themeStore";
import { AppInitializer } from "@/components/AppInitializer";
import "@/index.css";

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, accentColor, fontSize } = useThemeStore();

  React.useEffect(() => {
    const root = document.documentElement;

    // System theme detection
    const effectiveTheme =
      theme === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : theme;

    root.classList.toggle("dark", effectiveTheme === "dark");
    root.classList.toggle("light", effectiveTheme === "light");
    root.setAttribute("data-font-size", fontSize);

    const accentMap: Record<string, Record<string, string>> = {
      green: {
        "--color-primary-50":  "#e6f7f4",
        "--color-primary-100": "#b3e8df",
        "--color-primary-200": "#80d9ca",
        "--color-primary-300": "#4dcab5",
        "--color-primary-400": "#26bda6",
        "--color-primary-500": "#00a884",
        "--color-primary-600": "#009878",
        "--color-primary-700": "#008469",
        "--color-primary-800": "#00715a",
        "--color-primary-900": "#004d3e",
      },
      blue: {
        "--color-primary-50":  "#eff6ff",
        "--color-primary-100": "#dbeafe",
        "--color-primary-200": "#bfdbfe",
        "--color-primary-300": "#93c5fd",
        "--color-primary-400": "#60a5fa",
        "--color-primary-500": "#0078d4",
        "--color-primary-600": "#0066b3",
        "--color-primary-700": "#005592",
        "--color-primary-800": "#004471",
        "--color-primary-900": "#003050",
      },
      purple: {
        "--color-primary-50":  "#f5f3ff",
        "--color-primary-100": "#ede9fe",
        "--color-primary-200": "#ddd6fe",
        "--color-primary-300": "#c4b5fd",
        "--color-primary-400": "#a78bfa",
        "--color-primary-500": "#7c3aed",
        "--color-primary-600": "#6d28d9",
        "--color-primary-700": "#5b21b6",
        "--color-primary-800": "#4c1d95",
        "--color-primary-900": "#3b1474",
      },
      orange: {
        "--color-primary-50":  "#fff7ed",
        "--color-primary-100": "#ffedd5",
        "--color-primary-200": "#fed7aa",
        "--color-primary-300": "#fdba74",
        "--color-primary-400": "#fb923c",
        "--color-primary-500": "#ea580c",
        "--color-primary-600": "#c2410c",
        "--color-primary-700": "#9a3412",
        "--color-primary-800": "#7c2d12",
        "--color-primary-900": "#5e1f0a",
      },
      red: {
        "--color-primary-50":  "#fef2f2",
        "--color-primary-100": "#fee2e2",
        "--color-primary-200": "#fecaca",
        "--color-primary-300": "#fca5a5",
        "--color-primary-400": "#f87171",
        "--color-primary-500": "#dc2626",
        "--color-primary-600": "#b91c1c",
        "--color-primary-700": "#991b1b",
        "--color-primary-800": "#7f1d1d",
        "--color-primary-900": "#5e1515",
      },
    };

    const palette = accentMap[accentColor] ?? accentMap.green;
    Object.entries(palette).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    // Listen for system theme changes
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = (e: MediaQueryListEvent) => {
        root.classList.toggle("dark", e.matches);
        root.classList.toggle("light", !e.matches);
      };
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme, accentColor, fontSize]);

  return <>{children}</>;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <AppInitializer>
        <RouterProvider router={router} />
      </AppInitializer>
    </ThemeProvider>
  </React.StrictMode>
);
