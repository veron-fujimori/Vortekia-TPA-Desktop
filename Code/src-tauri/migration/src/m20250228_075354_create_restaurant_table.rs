use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    // Up migration: create or update restaurants table with new columns.
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // Create table if not exists.
        manager
            .create_table(
                Table::create()
                    .table(Restaurants::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Restaurants::RestaurantId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(Restaurants::RestaurantName).string().not_null())
                    .col(ColumnDef::new(Restaurants::RestaurantDescription).string().not_null())
                    .col(ColumnDef::new(Restaurants::RestaurantPhoto).blob().not_null())
                    .col(ColumnDef::new(Restaurants::RestaurantPhotoType).string().not_null())
                    .col(ColumnDef::new(Restaurants::RestaurantLocation).string().not_null())
                    .col(ColumnDef::new(Restaurants::RestaurantOpeningTime).string().not_null())
                    .col(ColumnDef::new(Restaurants::RestaurantClosingTime).string().not_null())
                    .col(ColumnDef::new(Restaurants::RestaurantCuisineType).string().not_null())
                    .col(
                        ColumnDef::new(Restaurants::RestaurantStatus)
                            .string()
                            .not_null()
                            .default("'Closed'"),
                    )
                    // New optional fields for allocation.
                    .col(ColumnDef::new(Restaurants::ChefId).string().null())
                    .col(ColumnDef::new(Restaurants::WaiterId).string().null())
                    .to_owned(),
            )
            .await?;
        Ok(())
    }

    // Down migration: drop restaurants table.
    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(Restaurants::Table).if_exists().to_owned())
            .await?;
        Ok(())
    }
}

#[derive(Iden)]
enum Restaurants {
    Table,
    RestaurantId,
    RestaurantName,
    RestaurantDescription,
    RestaurantPhoto,
    RestaurantPhotoType,
    RestaurantLocation,
    RestaurantOpeningTime,
    RestaurantClosingTime,
    RestaurantCuisineType,
    RestaurantStatus,
    ChefId,
    WaiterId,
}