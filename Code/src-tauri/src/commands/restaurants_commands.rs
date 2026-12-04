use tauri::State;
use crate::db::AppState;
use crate::controllers::restaurants_handler::RestaurantHandler;
use crate::models::restaurants::Model as RestaurantModel;

#[tauri::command]
pub async fn create_restaurant(
    state: State<'_, AppState>,
    restaurant_name: String,
    restaurant_description: String,
    restaurant_photo: Vec<u8>,  
    restaurant_photo_type: String, 
    restaurant_location: String,
    restaurant_opening_time: String,
    restaurant_closing_time: String,
    restaurant_cuisine_type: String,
    restaurant_status: String,
) -> Result<RestaurantModel, String> {
    let controller = RestaurantHandler::new(&state.pool);
    controller
        .create_restaurant(
            restaurant_name.as_str(),
            restaurant_description.as_str(),
            restaurant_photo,
            restaurant_photo_type.as_str(),
            restaurant_location.as_str(),
            restaurant_opening_time.as_str(),
            restaurant_closing_time.as_str(),
            restaurant_cuisine_type.as_str(),
            restaurant_status.as_str(),
        )
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_restaurants(state: State<'_, AppState>) -> Result<Vec<RestaurantModel>, String> {
    let handler = RestaurantHandler::new(&state.pool);
    handler
        .get_all_restaurants()
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_restaurant(
    state: State<'_, AppState>,
    restaurant_id: i32,
    new_name: String,
    new_description: String,
    new_location: String,
    new_opening_time: String,
    new_closing_time: String,
    new_cuisine_type: String,
    new_photo: Option<Vec<u8>>,
    new_photo_type: Option<String>,
) -> Result<RestaurantModel, String> {
    let handler = RestaurantHandler::new(&state.pool);
    handler
        .update_restaurant(
            restaurant_id,
            new_name,
            new_description,
            new_location,
            new_opening_time,
            new_closing_time,
            new_cuisine_type,
            new_photo,
            new_photo_type,
        )
        .await
        .map_err(|e| e.to_string())
}


#[tauri::command]
pub async fn delete_restaurant(
    state: State<'_, AppState>,
    restaurant_id: i32,
) -> Result<(), String> {
    let handler = RestaurantHandler::new(&state.pool);
    handler
        .delete_restaurant(restaurant_id)
        .await
        .map_err(|e| e.to_string())
}


#[tauri::command]
pub async fn allocate_staff(
    state: State<'_, AppState>,
    restaurant_id: i32,
    chef_id: String,
    waiter_id: String,
) -> Result<RestaurantModel, String> {
    let handler = RestaurantHandler::new(&state.pool);
    handler
        .allocate_staff(restaurant_id, chef_id, waiter_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_assigned_restaurants_for_chef(
    state: State<'_, AppState>,
    chef_id: String,
) -> Result<Vec<RestaurantModel>, String> {
    let handler = RestaurantHandler::new(&state.pool);
    handler
        .get_assigned_restaurants_for_chef(chef_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_assigned_restaurants_for_waiter(
    state: State<'_, AppState>,
    waiter_id: String,
) -> Result<Vec<RestaurantModel>, String> {
    let handler = RestaurantHandler::new(&state.pool);
    handler
        .get_assigned_restaurants_for_waiter(waiter_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_restaurant_by_config_id(
    state: State<'_, AppState>,
    config_id: String,
) -> Result<RestaurantModel, String> {
    let handler = RestaurantHandler::new(&state.pool);
    handler
        .get_restaurant_by_config_id(config_id)
        .await
        .map_err(|e| e.to_string())?
        .ok_or("Restaurant not found".to_string())
}
