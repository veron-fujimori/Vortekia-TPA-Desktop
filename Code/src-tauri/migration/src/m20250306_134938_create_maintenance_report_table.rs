use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(MaintenanceReport::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MaintenanceReport::ReportId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(MaintenanceReport::RideId).integer().not_null())
                    .col(
                        ColumnDef::new(MaintenanceReport::IssueDescription)
                            .string()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(MaintenanceReport::ReportTimestamp)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(MaintenanceReport::Status)
                            .string()
                            .not_null()
                            .default("Pending"), // Default status is "Pending"
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .from(MaintenanceReport::Table, MaintenanceReport::RideId)
                            .to(Rides::Table, Rides::RideId)
                            .on_delete(ForeignKeyAction::Cascade),
                    )
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(MaintenanceReport::Table).to_owned())
            .await
    }
}

#[derive(Iden)]
enum MaintenanceReport {
    Table,
    ReportId,
    RideId,
    IssueDescription,
    ReportTimestamp,
    Status,
}

#[derive(Iden)]
enum Rides {
    Table,
    RideId,
}
