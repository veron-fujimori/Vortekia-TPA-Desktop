use tauri::State;
use crate::db::AppState;
use crate::controllers::staff_handler::StaffHandler;
use crate::models::staff::Model as StaffModel;


#[tauri::command]
pub async fn create_staff(
    state: State<'_, AppState>,
    staff_name: String,
    password: String,
    role: String,
) -> Result<StaffModel, String> {
    let handler = StaffHandler::new(&state.pool);
    handler
        .create_staff(staff_name, password, role)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_staff(state: State<'_, AppState>) -> Result<Vec<StaffModel>, String> {
    let handler = StaffHandler::new(&state.pool);
    handler.get_all_staff().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_ride_staff(state: State<'_, AppState>) -> Result<Vec<StaffModel>, String> {
    let handler = StaffHandler::new(&state.pool);
    handler.get_ride_staff().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_chef(state: State<'_, AppState>) -> Result<Vec<StaffModel>, String> {
    let handler: StaffHandler<'_> = StaffHandler::new(&state.pool);
    handler.get_all_chef().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_waiter(state: State<'_, AppState>) -> Result<Vec<StaffModel>, String> {
    let handler = StaffHandler::new(&state.pool);
    handler.get_all_waiter().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_sales(state: State<'_, AppState>) -> Result<Vec<StaffModel>, String> {
    let handler = StaffHandler::new(&state.pool);
    handler.get_all_sales().await.map_err(|e| e.to_string())
}