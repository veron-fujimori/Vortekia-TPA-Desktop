use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(SouvenirOrder::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(SouvenirOrder::OrderId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(SouvenirOrder::StoreId).integer().not_null())
                    .col(ColumnDef::new(SouvenirOrder::CustomerId).integer().not_null())
                    .col(ColumnDef::new(SouvenirOrder::SouvenirId).integer().not_null())
                    .col(ColumnDef::new(SouvenirOrder::Quantity).integer().not_null())
                    .col(
                        ColumnDef::new(SouvenirOrder::CreatedAt)
                            .timestamp_with_time_zone()
                            .not_null()
                            .default(Expr::current_timestamp()),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_souvenir_order_store")
                            .from(SouvenirOrder::Table, SouvenirOrder::StoreId)
                            .to(Store::Table, Store::StoreId),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_souvenir_order_souvenir")
                            .from(SouvenirOrder::Table, SouvenirOrder::SouvenirId)
                            .to(Souvenirs::Table, Souvenirs::SouvenirId),
                    )
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(SouvenirOrder::Table).to_owned())
            .await
    }
}

#[derive(Iden)]
enum SouvenirOrder {
    Table,
    OrderId,
    StoreId,
    CustomerId,
    SouvenirId,
    Quantity,
    CreatedAt,
}

#[derive(Iden)]
enum Store {
    Table,
    StoreId,
}

#[derive(Iden)]
enum Souvenirs {
    Table,
    SouvenirId,
}
