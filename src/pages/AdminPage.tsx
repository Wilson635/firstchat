import { useState } from "react";

type AdminTab = "users" | "sync" | "logs" | "stats";

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("stats");

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "stats",
      label: "Statistiques",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      id: "users",
      label: "Utilisateurs",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      id: "sync",
      label: "Sync AD",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
    },
    {
      id: "logs",
      label: "Logs",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: "var(--color-surface)" }}>
      {/* Header */}
      <div className="px-6 pt-6 pb-0" style={{ backgroundColor: "var(--color-header-bg)" }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: "var(--color-primary-500)" }}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold" style={{ color: "var(--color-text-primary)" }}>
              Administration
            </h1>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Gestion de l'application Enterprise Chat
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors"
              style={{
                backgroundColor: activeTab === tab.id ? "var(--color-surface)" : "transparent",
                color: activeTab === tab.id ? "var(--color-primary-500)" : "var(--color-text-muted)",
                borderBottom: activeTab === tab.id ? `2px solid var(--color-primary-500)` : "2px solid transparent",
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === "stats" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Utilisateurs actifs", value: "—", icon: "👥" },
                { label: "Messages aujourd'hui", value: "—", icon: "💬" },
                { label: "Groupes actifs", value: "—", icon: "🗂" },
                { label: "Fichiers partagés", value: "—", icon: "📎" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl p-4"
                  style={{ backgroundColor: "var(--color-surface-secondary)" }}
                >
                  <div className="text-2xl mb-2">{stat.icon}</div>
                  <div className="text-xl font-bold" style={{ color: "var(--color-text-primary)" }}>{stat.value}</div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{stat.label}</div>
                </div>
              ))}
            </div>
            <div
              className="rounded-xl p-6 flex items-center justify-center"
              style={{ backgroundColor: "var(--color-surface-secondary)", minHeight: 200 }}
            >
              <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                Les graphiques statistiques apparaîtront ici après connexion à la base de données.
              </p>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div
            className="rounded-xl p-6 flex items-center justify-center"
            style={{ backgroundColor: "var(--color-surface-secondary)", minHeight: 200 }}
          >
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              La liste des utilisateurs apparaîtra ici.
            </p>
          </div>
        )}

        {activeTab === "sync" && (
          <div className="space-y-4">
            <div
              className="rounded-xl p-6"
              style={{ backgroundColor: "var(--color-surface-secondary)" }}
            >
              <h3 className="font-semibold mb-2" style={{ color: "var(--color-text-primary)" }}>
                Synchronisation Active Directory
              </h3>
              <p className="text-sm mb-4" style={{ color: "var(--color-text-muted)" }}>
                Synchronisez les utilisateurs depuis l'Active Directory vers la base de données locale.
              </p>
              <button
                className="px-4 py-2 rounded-lg text-sm font-medium text-white"
                style={{ backgroundColor: "var(--color-primary-500)" }}
              >
                Lancer la synchronisation
              </button>
            </div>
          </div>
        )}

        {activeTab === "logs" && (
          <div
            className="rounded-xl p-4 font-mono text-xs overflow-auto"
            style={{ backgroundColor: "var(--color-surface-secondary)", minHeight: 300 }}
          >
            <p style={{ color: "var(--color-text-muted)" }}>Les logs applicatifs apparaîtront ici en temps réel.</p>
          </div>
        )}
      </div>
    </div>
  );
}
