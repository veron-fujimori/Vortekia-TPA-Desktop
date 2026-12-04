use tauri::State;
use crate::db::AppState;
use crate::controllers::menu_handler::MenuHandler;
use crate::models::menu_items::Model as MenuItemModel;

#[tauri::command]
pub async fn create_menu_item(
    state: State<'_, AppState>,
    menu_item_name: String,
    menu_item_photo: Vec<u8>,
    menu_item_price: f64,
    restaurant_id: i32,
) -> Result<MenuItemModel, String> {
    let handler = MenuHandler::new(&state.pool);
    handler
        .create_menu_item(
            &menu_item_name,
            menu_item_photo,
            menu_item_price,
            restaurant_id,
        )
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_menu_by_restaurant(state: State<'_, AppState>, restaurant_id: i32) -> Result<Vec<MenuItemModel>, String> {
    let handler = MenuHandler::new(&state.pool);
    handler.get_menu_by_restaurant(restaurant_id).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_menu_item(
    state: State<'_, AppState>,
    menu_item_id: i32,
    new_name: String,
    new_price: f64,
) -> Result<MenuItemModel, String> {
    let handler = MenuHandler::new(&state.pool);
    handler
        .update_menu_item(menu_item_id, new_name, new_price)
        .await
        .map_err(|e| e.to_string())
}