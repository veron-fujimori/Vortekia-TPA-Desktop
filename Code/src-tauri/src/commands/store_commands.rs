use tauri::State;
use crate::db::AppState;
use crate::controllers::store_controller::StoreHandler;
use crate::models::store::Model as StoreModel;

#[tauri::command]
pub async fn create_store(
    state: State<'_, AppState>,
    store_name: String,
    souvenir_details: String,
    store_photo: Vec<u8>,
    store_photo_type: String,
    store_location: String,
    store_opening_time: String,
    store_closing_time: String,
    store_status: String,
    sales_id: Option<String>,
) -> Result<StoreModel, String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .create_store(
            store_name.as_str(),
            souvenir_details.as_str(),
            store_photo,
            store_photo_type.as_str(),
            store_location.as_str(),
            store_opening_time.as_str(),
            store_closing_time.as_str(),
            store_status.as_str(),
            sales_id,
        )
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_store(
    state: State<'_, AppState>,
    store_id: i32,
    new_name: String,
    new_souvenir_details: String,
    new_opening_time: String,
    new_closing_time: String,
    new_photo: Option<Vec<u8>>,
    new_photo_type: Option<String>,
) -> Result<StoreModel, String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .update_store(
            store_id,
            new_name,
            new_souvenir_details,
            new_opening_time,
            new_closing_time,
            new_photo,
            new_photo_type,
        )
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_store(
    state: State<'_, AppState>,
    store_id: i32,
) -> Result<(), String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .delete_store(store_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_stores(state: State<'_, AppState>) -> Result<Vec<StoreModel>, String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .get_all_stores()
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn assign_store_sales(
    state: State<'_, AppState>,
    store_id: i32,
    sales_id: String,
) -> Result<StoreModel, String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .assign_sales(store_id, sales_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_assigned_stores_for_sales(
    state: State<'_, AppState>,
    sales_id: String,
) -> Result<Vec<StoreModel>, String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .get_assigned_stores_for_sales(sales_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_store_by_config_id(
    state: State<'_, AppState>,
    config_id: String,
) -> Result<StoreModel, String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .get_store_by_config_id(config_id)
        .await
        .map_err(|e| e.to_string())?
        .ok_or("Store not found".to_string())
}

#[tauri::command]
pub async fn place_souvenir_order(
    state: State<'_, AppState>,
    store_id: i32,
    customer_id: i32,
    items: Vec<(i32, i32)>,
) -> Result<(), String> {
    let handler = StoreHandler::new(&state.pool);

    handler
        .place_souvenir_order(store_id, customer_id, items)
        .await
        .map_err(|e| e.to_string())
}

#[derive(serde::Serialize)]
pub struct StoreIncome {
    pub store_id: i32,
    pub store_name: String,
    pub daily_income: f64,
    pub total_orders: i64,
}

#[tauri::command]
pub async fn get_daily_store_income(state: State<'_, AppState>) -> Result<Vec<StoreIncome>, String> {
    let handler = StoreHandler::new(&state.pool);
    handler
        .get_daily_store_income()
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_sales_assigned_store_income(
    state: State<'_, AppState>,
    sales_id: String,
) -> Result<Vec<StoreIncome>, String> {
    let store_handler = StoreHandler::new(&state.pool);
    store_handler
        .get_sales_assigned_store_income(sales_id)
        .await
        .map_err(|e| e.to_string())
}
