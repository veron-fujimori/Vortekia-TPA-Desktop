// migrations/src/m20230901_000003_create_lost_found_item_table.rs
use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
  async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
      manager
          .create_table(
              Table::create()
                  .table(LostFoundItem::Table)
                  .if_not_exists()
                  .col(
                      ColumnDef::new(LostFoundItem::LostFoundItemId)
                          .integer()
                          .not_null()
                          .auto_increment()
                          .primary_key(),
                  )
                  .col(ColumnDef::new(LostFoundItem::Name).string().not_null())
                  .col(ColumnDef::new(LostFoundItem::ItemType).string().not_null())
                  .col(ColumnDef::new(LostFoundItem::Color).string().not_null())
                  .col(ColumnDef::new(LostFoundItem::LastSeenLocation).string().not_null())
                  .col(ColumnDef::new(LostFoundItem::Finder).string().not_null())
                  .col(ColumnDef::new(LostFoundItem::Owner).string().not_null())
                  .col(ColumnDef::new(LostFoundItem::Status).string().not_null())
                  .col(ColumnDef::new(LostFoundItem::Image).blob().not_null())
                  .col(ColumnDef::new(LostFoundItem::ImageType).string().not_null())
                  .to_owned(),
          )
          .await
  }

  async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
      manager.drop_table(Table::drop().table(LostFoundItem::Table).to_owned()).await
  }
}

#[derive(Iden)]
enum LostFoundItem {
  Table,
  LostFoundItemId,
  Name,
  ItemType,
  Color,
  LastSeenLocation,
  Finder,
  Owner,
  Status,
  Image,
  ImageType,
}
