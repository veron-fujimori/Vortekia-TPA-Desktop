use sea_orm::DatabaseConnection;
use crate::models::maintenance_report::Model as MaintenanceReport;
use crate::da::maintenance_da::MaintenanceReportDA;

pub struct MaintenanceReportHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> MaintenanceReportHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn create_maintenance_report(
        &self,
        ride_id: i32,
        issue_description: String,
    ) -> Result<MaintenanceReport, sea_orm::DbErr> {
        MaintenanceReportDA::create_maintenance_report(self.db, ride_id, issue_description).await
    }

    pub async fn update_maintenance_report_status(
        &self,
        report_id: i32,
        new_status: String,
    ) -> Result<MaintenanceReport, sea_orm::DbErr> {
        MaintenanceReportDA::update_maintenance_report_status(self.db, report_id, new_status).await
    }
}
