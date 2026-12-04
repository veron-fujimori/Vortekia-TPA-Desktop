use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

/// This migration creates the "private_chat_messages" table without a foreign key on receiver_id.
#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.create_table(
            Table::create()
                .table(PrivateChatMessages::Table)
                .if_not_exists()
                .col(
                    ColumnDef::new(PrivateChatMessages::Id)
                        .integer()
                        .not_null()
                        .auto_increment()
                        .primary_key(),
                )
                .col(
                    ColumnDef::new(PrivateChatMessages::SenderId)
                        .string()
                        .not_null(),
                )
                .col(
                    ColumnDef::new(PrivateChatMessages::ReceiverId)
                        .string()
                        .not_null(),
                )
                .col(
                    ColumnDef::new(PrivateChatMessages::Sender)
                        .string()
                        .not_null(),
                )
                .col(
                    ColumnDef::new(PrivateChatMessages::Content)
                        .string()
                        .not_null(),
                )
                .col(
                    ColumnDef::new(PrivateChatMessages::Timestamp)
                        .date_time()
                        .not_null(),
                )
                // We remove the foreign key on receiver_id to allow non-staff values.
                .to_owned(),
        ).await
    }
  
    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager.drop_table(
            Table::drop().table(PrivateChatMessages::Table).to_owned()
        ).await
    }
}

#[derive(Iden)]
enum PrivateChatMessages {
    Table,
    Id,
    SenderId,
    ReceiverId,
    Sender,
    Content,
    Timestamp,
}
