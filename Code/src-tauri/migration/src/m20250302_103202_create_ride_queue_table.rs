use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    // Up migration: create the ride_queue table.
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.create_table(
            Table::create()
                .table(RideQueue::Table)
                .if_not_exists()
                .col(
                    ColumnDef::new(RideQueue::Id)
                        .integer()
                        .not_null()
                        .auto_increment()
                        .primary_key(),
                )
                .col(
                    ColumnDef::new(RideQueue::RideId)
                        .integer()
                        .not_null(),
                )
                .col(
                    ColumnDef::new(RideQueue::CustomerId)
                        .integer()
                        .not_null(),
                )
                .col(
                    ColumnDef::new(RideQueue::QueuePosition)
                        .integer()
                        .not_null(),
                )
                .col(
                    ColumnDef::new(RideQueue::JoinedAt)
                        .date_time()
                        .not_null()
                        .default(Expr::current_timestamp()),
                )
                .to_owned(),
        ).await?;
        Ok(())
    }

    // Down migration: drop the ride_queue table.
    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(
            Table::drop()
                .table(RideQueue::Table)
                .if_exists()
                .to_owned(),
        ).await?;
        Ok(())
    }
}

#[derive(Iden)]
enum RideQueue {
    Table,
    Id,
    RideId,
    CustomerId,
    QueuePosition,
    JoinedAt,
}
