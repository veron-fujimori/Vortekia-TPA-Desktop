use tauri::State;
use crate::db::AppState;
use crate::controllers::souvenirs_handler::SouvenirHandler;
use crate::models::souvenirs::Model as Souvenir;

#[tauri::command]
pub async fn update_souvenir(
    state: State<'_, AppState>,
    souvenir_id: i32,
    new_description: String,
    new_price: f64,
) -> Result<Souvenir, String> {
    let handler = SouvenirHandler::new(&state.pool);
    handler
        .update_souvenir(souvenir_id, new_description.as_str(), new_price)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_souvenir(
    state: State<'_, AppState>,
    souvenir_id: i32,
) -> Result<(), String> {
    let handler = SouvenirHandler::new(&state.pool);
    handler
        .delete_souvenir(souvenir_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_souvenirs(state: State<'_, AppState>) -> Result<Vec<Souvenir>, String> {
    let handler = SouvenirHandler::new(&state.pool);
    handler
        .get_all_souvenirs()
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn buy_souvenir(
    state: State<'_, AppState>,
    souvenir_id: i32,
    quantity: i32,
    customer_id: i32, 
) -> Result<(), String> {
    let handler = SouvenirHandler::new(&state.pool);
    handler
        .buy_souvenir(souvenir_id, quantity, customer_id)
        .await
        .map_err(|e| e.to_string())
}


#[tauri::command]
pub async fn add_souvenir_to_store(
    state: State<'_, AppState>,
    store_id: i32,
    souvenir_name: String,
    souvenir_description: String,
    souvenir_photo: Vec<u8>,
    souvenir_photo_type: String,
    souvenir_price: f64,
    souvenir_stock: i32,
) -> Result<Souvenir, String> {
    let handler = SouvenirHandler::new(&state.pool);
    handler
        .add_souvenir_to_store(
            store_id,
            souvenir_name,
            souvenir_description,
            souvenir_photo,
            souvenir_photo_type,
            souvenir_price,
            souvenir_stock,
        )
        .await
        .map_err(|e| e.to_string())
}


#[tauri::command]
pub async fn get_souvenirs_by_store(
    state: State<'_, AppState>,
    store_id: i32,
) -> Result<Vec<Souvenir>, String> {
    let handler = SouvenirHandler::new(&state.pool);
    handler
        .get_souvenirs_by_store(store_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_specific_souvenir_detail(
    state: State<'_, AppState>,
    souvenir_id: i32,
) -> Result<Souvenir, String> {
    let handler = SouvenirHandler::new(&state.pool);
    handler
        .get_specific_souvenir_detail(souvenir_id)
        .await
        .map_err(|e| e.to_string())
}   