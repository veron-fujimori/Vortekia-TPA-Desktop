use tauri::State;
use crate::db::AppState;
use crate::controllers::maintenance_handler::MaintenanceReportHandler;
use crate::models::maintenance_report::Model as MaintenanceReport;

use crate::models::maintenance_report::Entity as MaintenanceEntity;
use sea_orm::EntityTrait;

#[tauri::command]
pub async fn create_maintenance_report(
    state: State<'_, AppState>,
    ride_id: i32,
    issue_description: String,
) -> Result<MaintenanceReport, String> {
    let handler = MaintenanceReportHandler::new(&state.pool);
    handler.create_maintenance_report(ride_id, issue_description).await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_maintenance_report_status(
    state: State<'_, AppState>,
    report_id: i32,
    new_status: String,
) -> Result<MaintenanceReport, String> {
    let handler = MaintenanceReportHandler::new(&state.pool);
    handler.update_maintenance_report_status(report_id, new_status).await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_maintenance_reports(
    state: State<'_, AppState>,
) -> Result<Vec<MaintenanceReport>, String> {
    MaintenanceEntity::find().all(&state.pool).await.map_err(|err| err.to_string())
}
