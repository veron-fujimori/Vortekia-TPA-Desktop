use tauri::State;
use crate::db::AppState;
use crate::controllers::income_handler::IncomeHandler;
use crate::models::income_summary::IncomeSummary;


#[tauri::command]
pub async fn get_daily_income(state: State<'_, AppState>) -> Result<Vec<IncomeSummary>, String> {
    let handler = IncomeHandler::new(&state.pool);
    handler
        .get_daily_income()
        .await
        .map_err(|e| e.to_string())
}
