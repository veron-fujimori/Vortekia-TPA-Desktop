use sea_orm::*;
use chrono::Utc; 
use crate::models::maintenance_report::{Model as MaintenanceReport, ActiveModel};
use crate::models::maintenance_report;

pub struct MaintenanceReportDA;

impl MaintenanceReportDA {
    pub async fn create_maintenance_report(
        db: &DatabaseConnection,
        ride_id: i32,
        issue_description: String,
    ) -> Result<MaintenanceReport, DbErr> {
        let new_report = maintenance_report::ActiveModel {
            report_id: NotSet,
            ride_id: Set(ride_id),
            issue_description: Set(issue_description),
            report_timestamp: Set(Some(Utc::now())), 
            status: Set("Pending".to_string()), 
        };
        new_report.insert(db).await
    }

    pub async fn update_maintenance_report_status(
        db: &DatabaseConnection,
        report_id: i32,
        new_status: String,
    ) -> Result<MaintenanceReport, DbErr> {
        let report = maintenance_report::Entity::find_by_id(report_id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Report not found".into()))?;

        let mut active_model: ActiveModel = report.into();
        active_model.status = Set(new_status);
        active_model.update(db).await
    }
}
