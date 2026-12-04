use tauri::State;
use crate::db::AppState;
use crate::controllers::chat_handler::ChatHandler;
use crate::models::chat_messages::Model as ChatMessageModel;

#[tauri::command]
pub async fn send_message(
    state: State<'_, AppState>,
    group: i32,
    sender: String,
    content: String,
) -> Result<ChatMessageModel, String> {
    let handler = ChatHandler::new(&state.pool);
    handler
        .send_message(group, sender, content)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_messages(
    state: State<'_, AppState>,
    group: i32,
) -> Result<Vec<ChatMessageModel>, String> {
    let handler = ChatHandler::new(&state.pool);
    handler
        .get_messages(group)
        .await
        .map_err(|e| e.to_string())
}

