use tauri::State;
use crate::db::AppState;
use crate::controllers::lost_found_item_handler::ProposeLostFoundItemHandler;
use crate::models::lost_found_item::Model as LostFoundItem;
#[tauri::command]
pub async fn create_lost_found_item(
    state: State<'_, AppState>,
    name: String,
    item_type: String,
    color: String,
    last_seen_location: String,
    owner: String,
) -> Result<LostFoundItem, String> {
    if last_seen_location.trim().is_empty() {
        return Err("Last seen location cannot be blank".to_string());
    }
    if owner.trim().is_empty() {
        return Err("Owner information cannot be blank".to_string());
    }
    let controller = ProposeLostFoundItemHandler::new(&state.pool);
    controller
        .create_lost_found_item(name, item_type, color, last_seen_location, owner)
        .await
        .map_err(|e| {
            println!("🔴 ERROR: {:?}", e);
            e.to_string()
        })
}

#[tauri::command]
pub async fn update_lost_found_item_status(
    state: State<'_, AppState>,
    lost_found_item_id: i32,
    new_status: String,
    image: Option<Vec<u8>>,
    image_type: Option<String>,
    found_location: Option<String>,
    finder: Option<String>,
) -> Result<LostFoundItem, String> {
    if new_status.trim().is_empty() {
        return Err("Status cannot be blank".to_string());
    }
    if image.as_ref().map_or(true, |img| img.is_empty()) {
        return Err("Image cannot be blank".to_string());
    }
    if found_location.as_ref().map_or(true, |loc| loc.trim().is_empty()) {
        return Err("Found location cannot be blank".to_string());
    }
    if finder.as_ref().map_or(true, |f| f.trim().is_empty()) {
        return Err("Finder cannot be blank".to_string());
    }
    let controller = ProposeLostFoundItemHandler::new(&state.pool);
    controller
        .update_lost_found_item_status(
            lost_found_item_id,
            new_status,
            image,
            image_type,
            found_location,
            finder,
        )
        .await
        .map_err(|e| {
            println!("🔴 ERROR: {:?}", e);
            e.to_string()
        })
}


#[tauri::command]
pub async fn get_all_lost_found_items(
    state: State<'_, AppState>,
) -> Result<Vec<LostFoundItem>, String> {
    let controller = ProposeLostFoundItemHandler::new(&state.pool);
    let result = controller.get_all_lost_found_items().await;
    if let Err(ref e) = result {
        println!("🔴 ERROR: {:?}", e);
    }
    result
}