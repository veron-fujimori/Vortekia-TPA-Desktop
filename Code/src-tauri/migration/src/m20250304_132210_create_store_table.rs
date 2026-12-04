use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(Store::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Store::StoreId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(Store::StoreName).string().not_null())
                    .col(ColumnDef::new(Store::SouvenirDetails).text().not_null())
                    .col(ColumnDef::new(Store::StorePhoto).blob().not_null())
                    .col(ColumnDef::new(Store::StorePhotoType).string().not_null())
                    .col(ColumnDef::new(Store::StoreLocation).string().not_null())
                    .col(ColumnDef::new(Store::StoreOpeningTime).string().not_null())
                    .col(ColumnDef::new(Store::StoreClosingTime).string().not_null())
                    .col(
                        ColumnDef::new(Store::StoreStatus)
                            .string()
                            .not_null()
                            .default("Closed"),
                    )
                    .col(ColumnDef::new(Store::SalesId).string().null())
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Store::Table).to_owned())
            .await
    }
}

#[derive(Iden)]
pub enum Store {
    Table,
    StoreId,
    StoreName,
    SouvenirDetails,
    StorePhoto,
    StorePhotoType,
    StoreLocation,
    StoreOpeningTime,
    StoreClosingTime,
    StoreStatus,
    SalesId,
}
