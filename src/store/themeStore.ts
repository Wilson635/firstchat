import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { secureStorage } from "@/services/secureStorage";

export type ThemeMode = "light" | "dark" | "system";
export type AccentColor = "green" | "blue" | "purple" | "orange" | "red";
export type FontSize = "small" | "medium" | "large";
export type ChatBackground =
  | "default"     // WhatsApp beige / dark navy
  | "white"       // clean white / dark
  | "dark"        // near-black / near-black
  | "pattern-dots"    // subtle dot pattern
  | "pattern-bubble"; // WhatsApp-style bubble pattern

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
      // Persist to Tauri encrypted store (desktop) or sessionStorage (web preview).
      // Theme preferences are not secrets but keeping them in secureStorage
      // avoids any plaintext exposure and provides consistent storage behaviour.
      storage: createJSONStorage(() => secureStorage),
    }
  )
);
