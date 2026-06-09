import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { invoke } from "@tauri-apps/api/core";
import { useAppStore } from "@/store/appStore";

interface SetupConfig {
  ldapHost: string;
  ldapPort: string;
  ldapBaseDn: string;
  ldapUserAttribute: string;
  ldapUseTls: boolean;
  dbUrl: string;
}

export function SetupPage() {
  const navigate = useNavigate();
  const { setConfig, setDbConnected } = useAppStore();
  const [step, setStep] = useState<"db" | "ldap">("db");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfigState] = useState<SetupConfig>({
    ldapHost: "",
    ldapPort: "389",
    ldapBaseDn: "",
    ldapUserAttribute: "sAMAccountName",
    ldapUseTls: false,
    dbUrl: "postgresql://user:password@localhost:5432/enterprise_chat",
  });

  const handleChange = (key: keyof SetupConfig, value: string | boolean) => {
    setConfigState((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const testDb = async () => {
    setLoading(true);
    setError(null);
    try {
      await invoke("cmd_test_db_connection", { url: config.dbUrl });
      setDbConnected(true);
      setStep("ldap");
    } catch (e) {
      setError(`Connexion DB échouée : ${e}`);
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    setLoading(true);
    setError(null);
    try {
      await invoke("cmd_save_config", {
        config: {
          ldap_host: config.ldapHost,
          ldap_port: parseInt(config.ldapPort, 10),
          ldap_base_dn: config.ldapBaseDn,
          ldap_user_attribute: config.ldapUserAttribute,
          ldap_use_tls: config.ldapUseTls,
          db_url: config.dbUrl,
        },
      });
      setConfig({
        ldapHost: config.ldapHost,
        ldapPort: parseInt(config.ldapPort, 10),
        ldapBaseDn: config.ldapBaseDn,
        ldapUserAttribute: config.ldapUserAttribute,
        ldapUseTls: config.ldapUseTls,
        dbUrl: config.dbUrl,
        appName: "Enterprise Chat",
      });
      navigate("/login");
    } catch (e) {
      setError(`Erreur de configuration : ${e}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--color-surface-secondary)" }}
    >
      <div
        className="w-full max-w-md rounded-2xl shadow-xl p-8"
        style={{ backgroundColor: "var(--color-surface)" }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: "var(--color-primary-500)" }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--color-text-primary)" }}>
            Enterprise Chat
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            Configuration initiale
          </p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className="flex items-center gap-2 flex-1">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ backgroundColor: "var(--color-primary-500)" }}
            >1</div>
            <span className="text-sm font-medium" style={{ color: step === "db" ? "var(--color-primary-500)" : "var(--color-text-muted)" }}>
              Base de données
            </span>
          </div>
          <div className="flex-1 h-px" style={{ backgroundColor: "var(--color-border)" }} />
          <div className="flex items-center gap-2 flex-1 justify-end">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{
                backgroundColor: step === "ldap" ? "var(--color-primary-500)" : "var(--color-surface-secondary)",
                color: step === "ldap" ? "white" : "var(--color-text-muted)",
              }}
            >2</div>
            <span className="text-sm font-medium" style={{ color: step === "ldap" ? "var(--color-primary-500)" : "var(--color-text-muted)" }}>
              Active Directory
            </span>
          </div>
        </div>

        {step === "db" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--color-text-secondary)" }}>
                URL PostgreSQL
              </label>
              <input
                type="text"
                value={config.dbUrl}
                onChange={(e) => handleChange("dbUrl", e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none border"
                style={{
                  backgroundColor: "var(--color-input-bg)",
                  color: "var(--color-text-primary)",
                  borderColor: "var(--color-border)",
                }}
                placeholder="postgresql://user:pass@host:5432/dbname"
              />
            </div>

            {error && (
              <div className="rounded-lg p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              onClick={testDb}
              disabled={loading || !config.dbUrl}
              className="w-full py-2.5 rounded-lg font-medium text-white text-sm transition-opacity disabled:opacity-60"
              style={{ backgroundColor: "var(--color-primary-500)" }}
            >
              {loading ? "Test en cours…" : "Tester et continuer"}
            </button>
          </div>
        )}

        {step === "ldap" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--color-text-secondary)" }}>Serveur LDAP</label>
                <input
                  type="text"
                  value={config.ldapHost}
                  onChange={(e) => handleChange("ldapHost", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none border"
                  style={{ backgroundColor: "var(--color-input-bg)", color: "var(--color-text-primary)", borderColor: "var(--color-border)" }}
                  placeholder="ldap.entreprise.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--color-text-secondary)" }}>Port</label>
                <input
                  type="number"
                  value={config.ldapPort}
                  onChange={(e) => handleChange("ldapPort", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none border"
                  style={{ backgroundColor: "var(--color-input-bg)", color: "var(--color-text-primary)", borderColor: "var(--color-border)" }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--color-text-secondary)" }}>Base DN</label>
              <input
                type="text"
                value={config.ldapBaseDn}
                onChange={(e) => handleChange("ldapBaseDn", e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none border"
                style={{ backgroundColor: "var(--color-input-bg)", color: "var(--color-text-primary)", borderColor: "var(--color-border)" }}
                placeholder="DC=entreprise,DC=com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--color-text-secondary)" }}>Attribut utilisateur</label>
              <input
                type="text"
                value={config.ldapUserAttribute}
                onChange={(e) => handleChange("ldapUserAttribute", e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm outline-none border"
                style={{ backgroundColor: "var(--color-input-bg)", color: "var(--color-text-primary)", borderColor: "var(--color-border)" }}
                placeholder="sAMAccountName"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="tls"
                checked={config.ldapUseTls}
                onChange={(e) => handleChange("ldapUseTls", e.target.checked)}
                className="w-4 h-4 rounded accent-primary-500"
              />
              <label htmlFor="tls" className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
                Utiliser TLS / LDAPS
              </label>
            </div>

            {error && (
              <div className="rounded-lg p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setStep("db")}
                className="flex-1 py-2.5 rounded-lg font-medium text-sm border transition-colors"
                style={{ borderColor: "var(--color-border)", color: "var(--color-text-secondary)" }}
              >
                Retour
              </button>
              <button
                onClick={saveConfig}
                disabled={loading || !config.ldapHost || !config.ldapBaseDn}
                className="flex-1 py-2.5 rounded-lg font-medium text-white text-sm transition-opacity disabled:opacity-60"
                style={{ backgroundColor: "var(--color-primary-500)" }}
              >
                {loading ? "Enregistrement…" : "Terminer la configuration"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
