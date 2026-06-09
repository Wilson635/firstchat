mod commands;
mod config;
mod db;

use std::sync::Arc;
use tauri::Manager;
use tokio::sync::Mutex;

pub struct AppState {
    pub db_pool: Option<sqlx::PgPool>,
    pub config: Option<config::AppConfig>,
    pub jwt_secret: String,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            db_pool: None,
            config: None,
            jwt_secret: uuid::Uuid::new_v4().to_string(),
        }
    }
}

pub type SharedState = Arc<Mutex<AppState>>;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "enterprise_chat=info".into()),
        )
        .init();

    let state: SharedState = Arc::new(Mutex::new(AppState::new()));

    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .manage(state.clone())
        .setup(move |app| {
            let app_handle = app.handle().clone();
            let state_clone = state.clone();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = initialize_app(app_handle, state_clone).await {
                    tracing::error!("App initialization failed: {}", e);
                }
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::app::cmd_get_app_status,
            commands::app::cmd_test_db_connection,
            commands::app::cmd_save_config,
            commands::app::cmd_load_config,
            commands::auth::cmd_ldap_login,
            commands::auth::cmd_logout,
            commands::auth::cmd_get_session,
            commands::auth::cmd_refresh_session,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Enterprise Chat");
}

async fn initialize_app(
    app_handle: tauri::AppHandle,
    state: SharedState,
) -> anyhow::Result<()> {
    tracing::info!("Initializing Enterprise Chat...");

    let config_path = app_handle
        .path()
        .app_config_dir()
        .unwrap_or_else(|_| std::path::PathBuf::from("."))
        .join("config.toml");

    if let Ok(cfg) = config::AppConfig::load(&config_path) {
        tracing::info!("Config loaded, connecting to PostgreSQL...");
        match db::create_pool(&cfg.db_url).await {
            Ok(pool) => {
                tracing::info!("PostgreSQL connected ✓");
                if let Err(e) = db::run_migrations(&pool).await {
                    tracing::error!("Migration error: {}", e);
                }
                let mut s = state.lock().await;
                s.db_pool = Some(pool);
                s.config = Some(cfg);
                tracing::info!("Enterprise Chat ready ✓");
            }
            Err(e) => {
                tracing::error!("PostgreSQL connection failed: {}", e);
            }
        }
    } else {
        tracing::info!("No config found — setup required");
    }

    Ok(())
}
