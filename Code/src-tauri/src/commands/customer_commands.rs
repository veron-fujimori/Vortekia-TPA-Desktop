use tauri::State;
use crate::db::AppState;
use crate::controllers::customer_handler::CustomerHandler;
use crate::models::customers::Model as CustomerModel;
use crate::models::customers::ActiveModel as CustomerActiveModel;
use crate::models::customers::Entity as Customer;
use sea_orm::*;
use sea_orm::ActiveValue::Set;

#[tauri::command]
pub async fn create_customer(
    state: State<'_, AppState>,
    customer_name: String,
) -> Result<CustomerModel, String> {
    let handler = CustomerHandler::new(&state.pool);
    handler
        .create_customer(customer_name)
        .await
        .map_err(|e| e.to_string())
}

#[derive(serde::Serialize)]
pub struct TopupResponse {
    pub balance: f64,
}

#[tauri::command]
pub async fn topup_balance(
    state: State<'_, AppState>,
    customer_id: String,
    amount: f64,
) -> Result<TopupResponse, String> {
    let db = &state.pool;
    let customer_id = customer_id.parse::<i32>().map_err(|e| e.to_string())?;

    let customer_option = Customer::find_by_id(customer_id)
        .one(db)
        .await
        .map_err(|e| format!("Database error: {}", e))?;
    
    if let Some(customer) = customer_option {
        let new_balance = customer.balance + amount;

        let mut active_model: CustomerActiveModel = customer.into();
        active_model.balance = Set(new_balance);

        let updated_customer = active_model
            .update(db)
            .await
            .map_err(|e| format!("Failed to update balance: {}", e))?;
        Ok(TopupResponse {
            balance: updated_customer.balance,
        })
    } else {
        Err("Customer not found".to_string())
    }
}