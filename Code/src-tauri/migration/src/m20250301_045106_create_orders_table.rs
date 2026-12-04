use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    // Up migration: create orders table with order_total column.
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Orders::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Orders::OrderId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(Orders::RestaurantId)
                            .integer()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(Orders::OrderDate)
                            .date_time()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(Orders::OrderStatus)
                            .string()
                            .not_null()
                            .default("'Pending'"),
                    )
                    .col(
                        ColumnDef::new(Orders::OrderTotal)
                            .double()
                            .not_null()
                            .default("0.0"),
                    )
                    .to_owned(),
            )
            .await?;
        Ok(())
    }

    // Down migration: drop orders table.
    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Orders::Table).if_exists().to_owned())
            .await?;
        Ok(())
    }
}

#[derive(Iden)]
enum Orders {
    Table,
    OrderId,
    RestaurantId,
    OrderDate,
    OrderStatus,
    OrderTotal,
}
