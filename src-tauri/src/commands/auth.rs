use crate::SharedState;
use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use ldap3::{LdapConnAsync, Scope, SearchEntry};
use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct UserProfile {
    pub id: i64,
    pub username: String,
    pub display_name: String,
    pub email: Option<String>,
    pub department: Option<String>,
    pub title: Option<String>,
    pub phone: Option<String>,
    pub avatar_path: Option<String>,
    pub role: String,
    pub presence_status: String,
    pub status_message: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
struct Claims {
    sub: String,
    user_id: i64,
    role: String,
    exp: i64,
    iat: i64,
}

#[derive(Debug, Serialize)]
pub struct LoginResult {
    pub user: UserProfile,
    pub token: String,
}

#[tauri::command]
pub async fn cmd_ldap_login(
    username: String,
    password: String,
    state: State<'_, SharedState>,
) -> Result<LoginResult, String> {
    let (pool, config, jwt_secret) = {
        let s = state.lock().await;
        let pool = s.db_pool.clone().ok_or("Base de données non connectée")?;
        let config = s.config.clone().ok_or("Application non configurée")?;
        let jwt_secret = s.jwt_secret.clone();
        (pool, config, jwt_secret)
    };

    let ldap_url = if config.ldap_use_tls {
        format!("ldaps://{}:{}", config.ldap_host, config.ldap_port)
    } else {
        format!("ldap://{}:{}", config.ldap_host, config.ldap_port)
    };

    let (conn, mut ldap) = LdapConnAsync::new(&ldap_url)
        .await
        .map_err(|e| format!("Impossible de contacter le serveur LDAP : {e}"))?;

    ldap3::drive!(conn);

    let bind_dn = format!(
        "{}={},{}",
        config.ldap_user_attribute, username, config.ldap_base_dn
    );

    ldap.simple_bind(&bind_dn, &password)
        .await
        .map_err(|e| format!("Erreur LDAP : {e}"))?
        .success()
        .map_err(|_| "Identifiants incorrects".to_string())?;

    let attrs = vec![
        "displayName",
        "mail",
        "department",
        "title",
        "telephoneNumber",
        config.ldap_user_attribute.as_str(),
    ];

    let filter = format!(
        "(&(objectClass=person)({}={}))",
        config.ldap_user_attribute, username
    );

    let (rs, _res) = ldap
        .search(&config.ldap_base_dn, Scope::Subtree, &filter, attrs)
        .await
        .map_err(|e| format!("Recherche LDAP échouée : {e}"))?
        .success()
        .map_err(|e| format!("Erreur LDAP : {e}"))?;

    let entry = rs
        .into_iter()
        .next()
        .map(SearchEntry::construct)
        .ok_or("Utilisateur introuvable dans l'AD")?;

    let get_attr = |key: &str| {
        entry
            .attrs
            .get(key)
            .and_then(|v| v.first())
            .map(|s| s.to_string())
    };

    let display_name = get_attr("displayName").unwrap_or_else(|| username.clone());
    let email = get_attr("mail");
    let department = get_attr("department");
    let title = get_attr("title");
    let phone = get_attr("telephoneNumber");

    let _ = ldap.unbind().await;

    // Use runtime query (not query! macro) to avoid compile-time DB schema checks
    let row = sqlx::query(
        r#"
        INSERT INTO users (username, display_name, email, department, title, phone, ldap_dn, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
        ON CONFLICT (username) DO UPDATE SET
            display_name = EXCLUDED.display_name,
            email        = EXCLUDED.email,
            department   = EXCLUDED.department,
            title        = EXCLUDED.title,
            phone        = EXCLUDED.phone,
            ldap_dn      = EXCLUDED.ldap_dn,
            updated_at   = NOW()
        RETURNING id, role, avatar_path, status_message, presence_status
        "#,
    )
    .bind(&username)
    .bind(&display_name)
    .bind(&email)
    .bind(&department)
    .bind(&title)
    .bind(&phone)
    .bind(&bind_dn)
    .fetch_one(&pool)
    .await
    .map_err(|e| format!("Erreur base de données : {e}"))?;

    use sqlx::Row;
    let user_id: i64 = row.try_get("id").map_err(|e| e.to_string())?;
    let role: String = row.try_get("role").map_err(|e| e.to_string())?;
    let avatar_path: Option<String> = row.try_get("avatar_path").ok().flatten();
    let status_message: Option<String> = row.try_get("status_message").ok().flatten();

    // Update presence
    sqlx::query(
        "INSERT INTO user_presence (user_id, status, last_heartbeat)
         VALUES ($1, 'online', NOW())
         ON CONFLICT (user_id) DO UPDATE SET status = 'online', last_heartbeat = NOW()",
    )
    .bind(user_id)
    .execute(&pool)
    .await
    .ok();

    // Generate JWT
    let now = Utc::now();
    let claims = Claims {
        sub: username.clone(),
        user_id,
        role: role.clone(),
        iat: now.timestamp(),
        exp: (now + Duration::hours(8)).timestamp(),
    };

    let token = encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(jwt_secret.as_bytes()),
    )
    .map_err(|e| format!("Erreur JWT : {e}"))?;

    // Audit log
    sqlx::query(
        "INSERT INTO audit_logs (actor_id, action, details) VALUES ($1, 'login', $2)",
    )
    .bind(user_id)
    .bind(serde_json::json!({ "username": username }).to_string())
    .execute(&pool)
    .await
    .ok();

    Ok(LoginResult {
        user: UserProfile {
            id: user_id,
            username,
            display_name,
            email,
            department,
            title,
            phone,
            avatar_path,
            role,
            presence_status: "online".to_string(),
            status_message,
        },
        token,
    })
}

#[tauri::command]
pub async fn cmd_logout(
    token: Option<String>,
    state: State<'_, SharedState>,
) -> Result<(), String> {
    let (pool, jwt_secret) = {
        let s = state.lock().await;
        (s.db_pool.clone(), s.jwt_secret.clone())
    };

    // Token is optional — callers that don't have one still get a clean logout
    let token = match token {
        Some(t) => t,
        None => return Ok(()),
    };

    if let (Some(pool), Ok(data)) = (
        pool,
        decode::<Claims>(
            &token,
            &DecodingKey::from_secret(jwt_secret.as_bytes()),
            &Validation::new(Algorithm::HS256),
        ),
    ) {
        let user_id = data.claims.user_id;
        sqlx::query(
            "UPDATE user_presence SET status = 'offline', last_heartbeat = NOW() WHERE user_id = $1",
        )
        .bind(user_id)
        .execute(&pool)
        .await
        .ok();

        sqlx::query(
            "INSERT INTO audit_logs (actor_id, action) VALUES ($1, 'logout')",
        )
        .bind(user_id)
        .execute(&pool)
        .await
        .ok();
    }

    Ok(())
}

#[derive(Debug, Serialize)]
pub struct SessionInfo {
    pub user_id: i64,
    pub username: String,
    pub role: String,
    pub expires_at: i64,
}

#[tauri::command]
pub async fn cmd_get_session(
    token: String,
    state: State<'_, SharedState>,
) -> Result<SessionInfo, String> {
    let jwt_secret = {
        let s = state.lock().await;
        s.jwt_secret.clone()
    };

    let data = decode::<Claims>(
        &token,
        &DecodingKey::from_secret(jwt_secret.as_bytes()),
        &Validation::new(Algorithm::HS256),
    )
    .map_err(|_| "Session expirée ou invalide".to_string())?;

    Ok(SessionInfo {
        user_id: data.claims.user_id,
        username: data.claims.sub,
        role: data.claims.role,
        expires_at: data.claims.exp,
    })
}

#[tauri::command]
pub async fn cmd_refresh_session(
    token: String,
    state: State<'_, SharedState>,
) -> Result<String, String> {
    let jwt_secret = {
        let s = state.lock().await;
        s.jwt_secret.clone()
    };

    let mut validation = Validation::new(Algorithm::HS256);
    validation.leeway = 3600;

    let data = decode::<Claims>(
        &token,
        &DecodingKey::from_secret(jwt_secret.as_bytes()),
        &validation,
    )
    .map_err(|_| "Token invalide".to_string())?;

    let now = Utc::now();
    let new_claims = Claims {
        sub: data.claims.sub,
        user_id: data.claims.user_id,
        role: data.claims.role,
        iat: now.timestamp(),
        exp: (now + Duration::hours(8)).timestamp(),
    };

    encode(
        &Header::default(),
        &new_claims,
        &EncodingKey::from_secret(jwt_secret.as_bytes()),
    )
    .map_err(|e| format!("Erreur JWT : {e}"))
}
