use tauri::State;
use crate::da::private_chat_message_da::PrivateChatMessageDA;
use crate::models::private_chat_messages::Model as PrivateChatModel;
use sea_orm::ColumnTrait;
use serde::Serialize;
use sea_orm::QueryFilter;
use crate::models::staff::{Entity as StaffEntity, Column as StaffColumn};
use sea_orm::EntityTrait;
#[derive(Serialize)]
pub struct OfficialAccount {
    pub id: String,
    pub name: String,
}

#[derive(Serialize)]
pub struct CustomerService {
    pub id: String,
    pub name: String,
}

#[tauri::command]
pub async fn send_private_message(
    state: State<'_, crate::db::AppState>,
    sender_id: String,
    receiver_id: String,
    sender: String,
    content: String,
) -> Result<PrivateChatModel, String> {
    let db = &state.pool;
    let msg = PrivateChatMessageDA::insert_message(db, sender_id, receiver_id, sender, content)
        .await
        .map_err(|e| e.to_string())?;
    Ok(msg)
}

#[tauri::command]
pub async fn get_private_messages(
    state: State<'_, crate::db::AppState>,
    sender_id: String,
    receiver_id: String,
) -> Result<Vec<PrivateChatModel>, String> {
    let db = &state.pool;
    let msgs = PrivateChatMessageDA::get_messages(db, sender_id, receiver_id)
        .await
        .map_err(|e| e.to_string())?;
    Ok(msgs)
}

#[tauri::command]
pub async fn get_staff_for_official(
    state: State<'_, crate::db::AppState>,
    official_id: String,
) -> Result<Vec<(String, String)>, String> {
    let db = &state.pool;
    use crate::models::private_chat_messages::{Entity as PrivateChatEntity, Column as PrivateChatColumn};
    let messages = PrivateChatEntity::find()
        .filter(PrivateChatColumn::ReceiverId.eq(official_id))
        .all(db)
        .await
        .map_err(|e| e.to_string())?;
    
    let mut staff: Vec<(String, String)> = messages.into_iter()
        .map(|msg| (msg.sender_id, msg.sender))
        .collect();
    staff.sort_by_key(|(id, _)| id.clone());
    staff.dedup_by_key(|(id, _)| id.clone());
    Ok(staff)
}

#[tauri::command]
pub async fn get_customers_for_official(
    state: State<'_, crate::db::AppState>,
    official_id: String,
) -> Result<Vec<(i32, String)>, String> {
    let db = &state.pool;
    use crate::models::private_chat_messages::{Entity as PrivateChatEntity, Column as PrivateChatColumn};
    let messages = PrivateChatEntity::find()
        .filter(PrivateChatColumn::ReceiverId.eq(official_id))
        .all(db)
        .await
        .map_err(|e| e.to_string())?;
    
    let mut customers: Vec<(i32, String)> = messages.into_iter()
        .map(|msg| (msg.sender_id.parse::<i32>().unwrap(), format!("Customer {}", msg.sender_id)))
        .collect();
    customers.sort_by_key(|(id, _)| *id);
    customers.dedup_by_key(|(id, _)| *id);
    Ok(customers)
}

#[tauri::command]
pub async fn get_customer_service_list(
    state: State<'_, crate::db::AppState>
) -> Result<Vec<CustomerService>, String> {
    let db = &state.pool;
    let reps = StaffEntity::find()
        .filter(StaffColumn::Role.eq("customer service"))
        .all(db)
        .await
        .map_err(|e| e.to_string())?;
    
    let list: Vec<CustomerService> = reps.into_iter().map(|rep| {
        CustomerService {
            id: rep.staff_id,
            name: rep.staff_name,
        }
    }).collect();
    Ok(list)
}