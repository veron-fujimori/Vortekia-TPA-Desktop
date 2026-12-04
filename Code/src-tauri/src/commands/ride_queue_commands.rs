use tauri::State;
use crate::db::AppState;
use crate::controllers::ride_queque_handler::RideQueueHandler;
use crate::models::ride_queue::Model as RideQueueModel;

#[tauri::command]
pub async fn join_ride_queue(
    state: State<'_, AppState>,
    ride_id: i32,
    customer_id: i32,
) -> Result<RideQueueModel, String> {
    let handler = RideQueueHandler::new(&state.pool);
    handler.join_ride_queue(ride_id, customer_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_ride_queue(
    state: State<'_, AppState>,
    ride_id: i32,
) -> Result<Vec<RideQueueModel>, String> {
    let handler = RideQueueHandler::new(&state.pool);
    handler.get_queue_by_ride(ride_id).await.map_err(|e| e.to_string())
}
