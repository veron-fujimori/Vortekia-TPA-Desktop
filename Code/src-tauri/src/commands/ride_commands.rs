use tauri::State;
use crate::db::AppState;
use crate::controllers::ride_handler::RideHandler;
use crate::models::ride::Model as RideModel;

#[tauri::command]
pub async fn create_ride(
    state: State<'_, AppState>,
    ride_name: String,
    ride_description: String,
    ride_photo: Vec<u8>,
    ride_photo_type: String,
    ride_price: f64,
    ride_opening_time: String,
    ride_closing_time: String,
    ride_total_queue: i32,
    ride_status: String,
) -> Result<RideModel, String> {
    let handler = RideHandler::new(&state.pool);
    handler
        .create_ride(
            ride_name,
            ride_description,
            ride_photo,
            ride_photo_type,
            ride_price,
            ride_opening_time,
            ride_closing_time,
            ride_total_queue,
            ride_status,
        )
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_ride(
    state: State<'_, AppState>,
    ride_id: i32,
    new_name: Option<String>,
    new_description: Option<String>,
    new_ride_photo: Option<Vec<u8>>,
    new_ride_photo_type: Option<String>,
    new_price: Option<f64>,
    new_opening_time: Option<String>,
    new_closing_time: Option<String>,
    new_total_queue: Option<i32>,
    new_status: Option<String>,
) -> Result<RideModel, String> {
    let handler = RideHandler::new(&state.pool);
    handler
        .update_ride(
            ride_id,
            new_name,
            new_description,
            new_ride_photo,
            new_ride_photo_type,
            new_price,
            new_opening_time,
            new_closing_time,
            new_total_queue,
            new_status,
        )
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_ride(
    state: State<'_, AppState>,
    ride_id: i32,
) -> Result<(), String> {
    let handler = RideHandler::new(&state.pool);
    handler.delete_ride(ride_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_rides(state: State<'_, AppState>) -> Result<Vec<RideModel>, String> {
    let handler = RideHandler::new(&state.pool);
    handler.get_all_rides().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn assign_ride_staff(
    state: State<'_, AppState>,
    ride_id: i32,
    staff_id: String,
) -> Result<RideModel, String> {
    let handler = RideHandler::new(&state.pool);
    handler
        .assign_ride_staff(ride_id, staff_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_ride_by_config_id(
    state: State<'_, AppState>,
    config_id: String,
) -> Result<RideModel, String> {
    let handler = RideHandler::new(&state.pool);
    handler
        .get_ride_by_config_id(config_id)
        .await
        .map_err(|e| e.to_string())?
        .ok_or("Ride not found".to_string())
}
