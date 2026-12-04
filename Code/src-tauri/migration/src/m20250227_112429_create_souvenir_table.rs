use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.create_table(
            Table::create()
                .table(Souvenirs::Table)
                .if_not_exists()
                .col(
                    ColumnDef::new(Souvenirs::SouvenirId)
                        .integer()
                        .not_null()
                        .auto_increment()
                        .primary_key(),
                )
                .col(
                    ColumnDef::new(Souvenirs::StoreId)
                        .integer()
                        .not_null(),
                )
                .col(ColumnDef::new(Souvenirs::SouvenirName).string().not_null())
                .col(ColumnDef::new(Souvenirs::SouvenirDescription).text().not_null())
                .col(ColumnDef::new(Souvenirs::SouvenirPhoto).blob().not_null())
                .col(ColumnDef::new(Souvenirs::SouvenirPhotoType).string().not_null())
                .col(ColumnDef::new(Souvenirs::SouvenirPrice).double().not_null())
                .col(ColumnDef::new(Souvenirs::SouvenirStock).integer().not_null())
                .foreign_key(
                    ForeignKey::create()
                        .name("fk_souvenirs_store")
                        .from(Souvenirs::Table, Souvenirs::StoreId)
                        .to(Store::Table, Store::StoreId)
                        .on_delete(ForeignKeyAction::Cascade),
                )
                .to_owned(),
        )
        .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Souvenirs::Table).to_owned())
            .await
    }
}

#[derive(Iden)]
pub enum Souvenirs {
    Table,
    SouvenirId,
    StoreId,
    SouvenirName,
    SouvenirDescription,
    SouvenirPhoto,
    SouvenirPhotoType,
    SouvenirPrice,
    SouvenirStock,
}

#[derive(Iden)]
pub enum Store {
    Table,
    StoreId,
    // ... other store columns
}
