use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    // The `up` method creates the tables.
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(MenuItems::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(MenuItems::MenuItemId)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(MenuItems::MenuItemName)
                            .string()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(MenuItems::MenuItemPhoto)
                            .blob()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(MenuItems::MenuItemPrice)
                            .double()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(MenuItems::RestaurantId)
                            .integer()
                            .not_null(),
                    )
                    .foreign_key(
                        ForeignKey::create()
                            .name("fk_menuitems_restaurants")
                            .from(MenuItems::Table, MenuItems::RestaurantId)
                            .to(Restaurants::Table, Restaurants::RestaurantId)
                            .on_delete(ForeignKeyAction::Cascade)
                            .on_update(ForeignKeyAction::Cascade)
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    // The `down` method drops the tables.
    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(MenuItems::Table).to_owned())
            .await
    }
}

// Identifier for the restaurants table and its columns.
#[derive(Iden)]
enum Restaurants {
    Table,
    RestaurantId,
}

// Identifier for the menu_items table and its columns.
#[derive(Iden)]
enum MenuItems {
    Table,
    MenuItemId,
    MenuItemName,
    MenuItemPhoto,
    MenuItemPrice,
    RestaurantId,
}
