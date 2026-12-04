use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

/// This migration creates the "chat_messages" table.
#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .create_table(
                Table::create()
                    .table(ChatMessages::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(ChatMessages::Id)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(
                        ColumnDef::new(ChatMessages::Group)
                            .integer()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(ChatMessages::Sender)
                            .string()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(ChatMessages::Content)
                            .string()
                            .not_null(),
                    )
                    .col(
                        ColumnDef::new(ChatMessages::Timestamp)
                            .string()
                            .not_null(),
                    )
                    .to_owned(),
            )
            .await
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(
                Table::drop()
                    .table(ChatMessages::Table)
                    .to_owned(),
            )
            .await
    }
}

#[derive(Iden)]
enum ChatMessages {
    Table,
    Id,
    Group,
    Sender,
    Content,
    Timestamp,
}
