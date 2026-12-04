use sea_orm::{DatabaseConnection, DbErr};
use crate::da::ride_queue_da::RideQueueDA;
use crate::da::ride_da::RideDA;
use crate::da::customer_da::CustomerDA;
use crate::models::ride_queue::Model as RideQueueModel;

pub struct RideQueueHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> RideQueueHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn join_ride_queue(
        &self,
        ride_id: i32,
        customer_id: i32,
    ) -> Result<RideQueueModel, sea_orm::DbErr> {
        let new_entry = RideQueueDA::join_ride_queue(self.db, ride_id, customer_id).await?;
    
        let ride = RideDA::get_ride_by_id(self.db, ride_id).await?
            .ok_or(DbErr::Custom("Ride not found".into()))?;
        let cost = ride.ride_price;
        CustomerDA::reduce_balance(self.db, customer_id, cost).await?;
        Ok(new_entry)
    }

    pub async fn get_queue_by_ride(
        &self,
        ride_id: i32,
    ) -> Result<Vec<RideQueueModel>, sea_orm::DbErr> {
        RideQueueDA::get_queue_by_ride(self.db, ride_id).await
    }
}
