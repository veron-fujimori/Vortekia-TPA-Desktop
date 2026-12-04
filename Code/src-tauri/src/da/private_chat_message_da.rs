use sea_orm::*;
use crate::models::private_chat_messages::{
    Entity as PrivateChatEntity,
    Model as PrivateChatModel,
    ActiveModel as PrivateChatActiveModel
};
use sea_orm::ActiveValue::Set;
use sea_orm::DbErr;
use chrono::{Local, DateTime, Utc};

pub struct PrivateChatMessageDA;

impl PrivateChatMessageDA {
    /// Inserts a new private chat message.
    pub async fn insert_message(
        db: &DatabaseConnection,
        sender_id: String,
        receiver_id: String,
        sender: String,
        content: String,
    ) -> Result<PrivateChatModel, DbErr> {
        let timestamp: DateTime<Utc> = Local::now().into();
        let new_message = PrivateChatActiveModel {
            sender_id: Set(sender_id),
            receiver_id: Set(receiver_id),
            sender: Set(sender),
            content: Set(content),
            timestamp: Set(timestamp),
            ..Default::default()
        };
        let res = PrivateChatEntity::insert(new_message).exec(db).await?;
        let inserted = PrivateChatEntity::find_by_id(res.last_insert_id)
            .one(db)
            .await?;
        inserted.ok_or(DbErr::Custom("Insert failed".into()))
    }

    /// Retrieves all private chat messages between two staff members.
    /// This query returns messages in both directions.
    pub async fn get_messages(
        db: &DatabaseConnection,
        sender_id: String,
        receiver_id: String,
    ) -> Result<Vec<PrivateChatModel>, DbErr> {
        PrivateChatEntity::find()
            .filter(
                Condition::any()
                    .add(
                        Condition::all()
                            .add(crate::models::private_chat_messages::Column::SenderId.eq(sender_id.clone()))
                            .add(crate::models::private_chat_messages::Column::ReceiverId.eq(receiver_id.clone()))
                    )
                    .add(
                        Condition::all()
                            .add(crate::models::private_chat_messages::Column::SenderId.eq(receiver_id))
                            .add(crate::models::private_chat_messages::Column::ReceiverId.eq(sender_id))
                    )
            )
            .order_by_asc(crate::models::private_chat_messages::Column::Timestamp)
            .all(db)
            .await
    }
}
