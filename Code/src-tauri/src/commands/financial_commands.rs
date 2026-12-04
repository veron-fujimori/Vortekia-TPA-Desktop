use tauri::State;
use crate::db::AppState;
use crate::controllers::financial_controller::FinancialController;
use crate::models::financial_report::*;

#[tauri::command]
pub async fn get_marketing_consumption_report(
    state: State<'_, AppState>,
    start_date: String,
    end_date: String,
) -> Result<MarketingConsumptionReport, String> {
    let controller = FinancialController::new(&state.pool);
    controller
        .get_marketing_consumption_report(start_date, end_date)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_consumption_report(
    state: State<'_, AppState>,
    start_date: String,
    end_date: String,
) -> Result<ConsumptionReport, String> {
    let controller = FinancialController::new(&state.pool);
    controller
        .get_consumption_report(start_date, end_date)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_date_range_report(
    state: State<'_, AppState>,
    range_type: String,
) -> Result<(String, String), String> {
    let controller = FinancialController::new(&state.pool);
    controller
        .get_date_range_report(&range_type)
        .await
        .map_err(|e| e.to_string())
}
