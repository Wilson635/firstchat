import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ThemeMode = "light" | "dark" | "system";
export type AccentColor = "green" | "blue" | "purple" | "orange" | "red";
export type FontSize = "small" | "medium" | "large";
export type ChatBackground = "default" | "dark" | "light" | "pattern1" | "pattern2";

interface ThemeState {
  theme: ThemeMode;
  accentColor: AccentColor;
  fontSize: FontSize;
  chatBackground: ChatBackground;
  setTheme: (theme: ThemeMode) => void;
  setAccentColor: (color: AccentColor) => void;
  setFontSize: (size: FontSize) => void;
  setChatBackground: (bg: ChatBackground) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "system",
      accentColor: "green",
      fontSize: "medium",
      chatBackground: "default",
      setTheme: (theme) => set({ theme }),
      setAccentColor: (accentColor) => set({ accentColor }),
      setFontSize: (fontSize) => set({ fontSize }),
      setChatBackground: (chatBackground) => set({ chatBackground }),
    }),
    {
      name: "enterprise-chat-theme",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
