use tauri::State;
use crate::db::AppState;
use crate::models::staff::Entity as Staff;
use sea_orm::EntityTrait;

#[tauri::command]
pub async fn staff_login(
    state: State<'_, AppState>,
    staff_id: String,
    password: String,
) -> Result<crate::models::staff::Model, String> {
    // let staff_id_int = staff_id.parse::<i32>()
    //     .map_err(|_| "Invalid staff ID format".to_string())?;
    let staff_record = Staff::find_by_id(staff_id)
        .one(&state.pool)
        .await
        .map_err(|e| format!("Database error: {}", e))?;
    match staff_record {
        Some(record) => {
            if record.password == password {
                Ok(record)
            } else {
                Err("Incorrect password".to_string())
            }
        }
        None => Err("Staff id not found".to_string()),
    }
}

#[tauri::command]
pub async fn customer_login(
    state: tauri::State<'_, crate::db::AppState>,
    customer_id: String,
) -> Result<crate::models::customers::Model, String> {
    let customer_id_int = customer_id.parse::<i32>()
        .map_err(|_| "Invalid customer ID format".to_string())?;
    let customer = crate::models::customers::Entity::find_by_id(customer_id_int)
        .one(&state.pool)
        .await
        .map_err(|e| format!("Database error: {}", e))?;
    
    match customer {
        Some(cust) => Ok(cust),
        None => Err("Customer not found".to_string()),
    }
}
