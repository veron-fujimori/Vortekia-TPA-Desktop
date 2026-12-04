use sea_orm::{Database, DatabaseConnection};

pub struct AppState {
    pub pool: DatabaseConnection,
}

pub async fn init_pool(database_url: &str) -> DatabaseConnection {
    Database::connect(database_url).await.expect("Failed to connect to database")
}
