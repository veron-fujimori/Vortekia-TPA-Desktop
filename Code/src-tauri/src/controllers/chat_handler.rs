use sea_orm::DatabaseConnection;
use crate::da::chat_message_da::ChatMessageDA;
use crate::models::chat_messages::Model as ChatMessageModel;
use sea_orm::DbErr;

pub struct ChatHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> ChatHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn send_message(
        &self,
        group: i32,
        sender: String,
        content: String,
    ) -> Result<ChatMessageModel, DbErr> {
        ChatMessageDA::insert_message(self.db, group, sender, content).await
    }

    pub async fn get_messages(
        &self,
        group: i32,
    ) -> Result<Vec<ChatMessageModel>, DbErr> {
        ChatMessageDA::get_messages_by_group(self.db, group).await
    }
}
