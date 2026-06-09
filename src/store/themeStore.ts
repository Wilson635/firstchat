import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { secureStorage } from "@/services/secureStorage";

export type ThemeMode = "light" | "dark" | "system";
export type AccentColor = "green" | "blue" | "purple" | "orange" | "red";
export type FontSize = "small" | "medium" | "large";
export type ChatBackground =
  | "default"         // WhatsApp beige / dark navy
  | "white"           // clean white / dark purple
  | "dark"            // near-black
  | "pattern-dots"    // subtle dot grid
  | "pattern-bubble"; // WhatsApp-style chat bubble pattern

/** Map legacy ChatBackground ids (from old persisted data) to current ids. */
const LEGACY_BG_MAP: Record<string, ChatBackground> = {
  light:    "white",
  pattern1: "pattern-dots",
  pattern2: "pattern-bubble",
};

function normalizeChatBg(raw: unknown): ChatBackground {
  const valid: ChatBackground[] = [
    "default", "white", "dark", "pattern-dots", "pattern-bubble",
  ];
  const str = String(raw ?? "");
  if (valid.includes(str as ChatBackground)) return str as ChatBackground;
  return LEGACY_BG_MAP[str] ?? "default";
}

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
      // Tauri desktop : plugin-store chiffré ; web preview : sessionStorage.
      storage: createJSONStorage(() => secureStorage),
      // Normalize legacy chatBackground values during rehydration
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.chatBackground = normalizeChatBg(state.chatBackground);
        }
      },
    }
  )
);
