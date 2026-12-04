use tauri::State;
use crate::db::AppState;
use crate::controllers::order_handler::OrderHandler;
use crate::da::order_da::OrderData;
use crate::models::orders::Model as OrderModel;

#[tauri::command]
pub async fn place_order(
    state: State<'_, AppState>,
    order_data: OrderData, 
) -> Result<OrderModel, String> {
    let handler = OrderHandler::new(&state.pool);
    handler
        .create_order(order_data)
        .await
        .map_err(|e| e.to_string())
}


#[tauri::command]
pub async fn update_order_status(
    state: State<'_, AppState>,
    order_id: i32,
    new_status: String,
) -> Result<OrderModel, String> {
    let handler = OrderHandler::new(&state.pool);
    handler
        .update_order_status(order_id, new_status)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_orders(state: State<'_, AppState>) -> Result<Vec<OrderModel>, String> {
    let handler = OrderHandler::new(&state.pool);
    handler.get_all_orders().await.map_err(|e| e.to_string())
}