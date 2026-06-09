import { useThemeStore, AccentColor, FontSize } from "@/store/themeStore";
import { useAuthStore } from "@/store/authStore";
import { authService } from "@/services/authService";

const accentColors: { id: AccentColor; label: string; color: string }[] = [
  { id: "green",  label: "WhatsApp",  color: "#00a884" },
  { id: "blue",   label: "Azure",     color: "#0078d4" },
  { id: "purple", label: "Violet",    color: "#7c3aed" },
  { id: "orange", label: "Orange",    color: "#ea580c" },
  { id: "red",    label: "Rouge",     color: "#dc2626" },
];

const fontSizes: { id: FontSize; label: string }[] = [
  { id: "small",  label: "Petit" },
  { id: "medium", label: "Moyen" },
  { id: "large",  label: "Grand" },
];

export function SettingsPage() {
  const { theme, accentColor, fontSize, setTheme, setAccentColor, setFontSize } = useThemeStore();
  const { user, token, clearAuth } = useAuthStore();

  const handleLogout = async () => {
    // Invalidate session on the server (best-effort, always clear local state)
    if (token) {
      await authService.logout(token);
    }
    clearAuth();
    window.location.href = "/login";
  };

  return (
    <div className="flex flex-col h-full overflow-auto" style={{ backgroundColor: "var(--color-surface)" }}>
      <div className="px-6 py-5 border-b" style={{ borderColor: "var(--color-border)" }}>
        <h1 className="text-lg font-semibold" style={{ color: "var(--color-text-primary)" }}>Paramètres</h1>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-8 max-w-2xl">
        {/* Profile */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--color-text-muted)" }}>
            Mon profil
          </h2>
          <div className="flex items-center gap-4 p-4 rounded-xl" style={{ backgroundColor: "var(--color-surface-secondary)" }}>
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white shrink-0"
              style={{ backgroundColor: "var(--color-primary-500)" }}
            >
              {user?.displayName?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() ?? "?"}
            </div>
            <div>
              <div className="font-semibold" style={{ color: "var(--color-text-primary)" }}>{user?.displayName}</div>
              <div className="text-sm" style={{ color: "var(--color-text-muted)" }}>{user?.email}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>
                {user?.department} {user?.title ? `· ${user.title}` : ""}
              </div>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--color-text-muted)" }}>
            Apparence
          </h2>
          <div className="space-y-5">
            {/* Theme toggle */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "var(--color-text-secondary)" }}>
                Thème
              </label>
              <div className="flex gap-2">
                {(["light", "dark", "system"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className="flex-1 py-2 rounded-lg text-sm font-medium border transition-colors"
                    style={{
                      backgroundColor: theme === t ? "var(--color-primary-500)" : "var(--color-surface-secondary)",
                      color: theme === t ? "white" : "var(--color-text-secondary)",
                      borderColor: theme === t ? "var(--color-primary-500)" : "var(--color-border)",
                    }}
                  >
                    {t === "light" ? "☀️ Clair" : t === "dark" ? "🌙 Sombre" : "🖥 Système"}
                  </button>
                ))}
              </div>
            </div>

            {/* Accent color */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "var(--color-text-secondary)" }}>
                Couleur d'accent
              </label>
              <div className="flex gap-3 flex-wrap">
                {accentColors.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setAccentColor(c.id)}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div
                      className="w-10 h-10 rounded-full transition-transform"
                      style={{
                        backgroundColor: c.color,
                        transform: accentColor === c.id ? "scale(1.2)" : "scale(1)",
                        boxShadow: accentColor === c.id ? `0 0 0 3px white, 0 0 0 5px ${c.color}` : "none",
                      }}
                    />
                    <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Font size */}
            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: "var(--color-text-secondary)" }}>
                Taille de police
              </label>
              <div className="flex gap-2">
                {fontSizes.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setFontSize(s.id)}
                    className="flex-1 py-2 rounded-lg text-sm border transition-colors"
                    style={{
                      backgroundColor: fontSize === s.id ? "var(--color-primary-500)" : "var(--color-surface-secondary)",
                      color: fontSize === s.id ? "white" : "var(--color-text-secondary)",
                      borderColor: fontSize === s.id ? "var(--color-primary-500)" : "var(--color-border)",
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Account */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--color-text-muted)" }}>
            Compte
          </h2>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 border border-red-200 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Se déconnecter
          </button>
        </section>
      </div>
    </div>
  );
}
