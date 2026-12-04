use sea_orm::*;
use crate::models::ride_queue::{Entity as RideQueue, Model as RideQueueModel, ActiveModel as RideQueueActiveModel, Column as RideQueueColumn};
use chrono::Utc;

pub struct RideQueueDA;

impl RideQueueDA {
    pub async fn join_ride_queue(
        db: &DatabaseConnection,
        ride_id: i32,
        customer_id: i32,
    ) -> Result<RideQueueModel, DbErr> {
        let current_entries = RideQueue::find()
            .filter(RideQueueColumn::RideId.eq(ride_id))
            .all(db)
            .await?;
        let new_position = current_entries
            .iter()
            .map(|entry| entry.queue_position)
            .max()
            .unwrap_or(0)
            + 1;

        let new_entry = RideQueueActiveModel {
            id: NotSet,
            ride_id: Set(ride_id),
            customer_id: Set(customer_id),
            queue_position: Set(new_position),
            joined_at: Set(Utc::now()),
        };
        new_entry.insert(db).await
    }

    pub async fn get_queue_by_ride(
        db: &DatabaseConnection,
        ride_id: i32,
    ) -> Result<Vec<RideQueueModel>, DbErr> {
        RideQueue::find()
            .filter(RideQueueColumn::RideId.eq(ride_id))
            .order_by_asc(RideQueueColumn::QueuePosition)
            .all(db)
            .await
    }
}
