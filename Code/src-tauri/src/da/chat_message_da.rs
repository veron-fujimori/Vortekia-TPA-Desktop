use sea_orm::*;
use crate::models::chat_messages::{Entity as ChatMessageEntity, Model as ChatMessageModel, ActiveModel as ChatMessageActiveModel};
use sea_orm::ActiveValue::Set;
use sea_orm::DbErr;
use chrono::Local;

pub struct ChatMessageDA;

impl ChatMessageDA {
    pub async fn insert_message(
        db: &DatabaseConnection,
        group: i32,
        sender: String,
        content: String,
    ) -> Result<ChatMessageModel, DbErr> {
        let timestamp = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
        let new_message = ChatMessageActiveModel {
            group: Set(group),
            sender: Set(sender),
            content: Set(content),
            timestamp: Set(timestamp),
            ..Default::default()
        };

        let res = ChatMessageEntity::insert(new_message).exec(db).await?;
        let inserted = ChatMessageEntity::find_by_id(res.last_insert_id)
            .one(db)
            .await?;
        inserted.ok_or(DbErr::Custom("Insert failed".into()))
    }

    pub async fn get_messages_by_group(
        db: &DatabaseConnection,
        group: i32,
    ) -> Result<Vec<ChatMessageModel>, DbErr> {
        ChatMessageEntity::find()
            .filter(crate::models::chat_messages::Column::Group.eq(group))
            .all(db)
            .await
    }
}
