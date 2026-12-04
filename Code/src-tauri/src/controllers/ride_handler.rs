use sea_orm::DatabaseConnection;
use crate::da::ride_da::RideDA;

use crate::models::ride::Model as RideModel;
use crate::models::ride::Entity as RideEntity;
use sea_orm::EntityTrait;
pub struct RideHandler<'a> {
    db: &'a DatabaseConnection,
}

#[derive(Debug, serde::Serialize)]
pub struct RideIncome {
    pub ride_id: i32,
    pub ride_name: String,
    pub daily_income: f64,
    pub total_queues: i32,
}

impl<'a> RideHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn create_ride(
        &self,
        ride_name: String,
        ride_description: String,
        ride_photo: Vec<u8>,
        ride_photo_type: String,
        ride_price: f64,
        ride_opening_time: String,
        ride_closing_time: String,
        ride_total_queue: i32,
        ride_status: String,
    ) -> Result<RideModel, sea_orm::DbErr> {
        RideDA::create_ride(
            self.db,
            &ride_name,
            &ride_description,
            ride_photo,
            &ride_photo_type,
            ride_price,
            &ride_opening_time,
            &ride_closing_time,
            ride_total_queue,
            &ride_status,
        )
        .await
    }

    pub async fn update_ride(
        &self,
        ride_id: i32,
        new_name: Option<String>,
        new_description: Option<String>,
        new_ride_photo: Option<Vec<u8>>,
        new_ride_photo_type: Option<String>,
        new_price: Option<f64>,
        new_opening_time: Option<String>,
        new_closing_time: Option<String>,
        new_total_queue: Option<i32>,
        new_status: Option<String>,
    ) -> Result<RideModel, sea_orm::DbErr> {
        RideDA::update_ride(
            self.db,
            ride_id,
            new_name.as_deref(),
            new_description.as_deref(),
            new_ride_photo,
            new_ride_photo_type.as_deref(),
            new_price,
            new_opening_time.as_deref(),
            new_closing_time.as_deref(),
            new_total_queue,
            new_status.as_deref(),
        )
        .await
    }

    pub async fn delete_ride(&self, ride_id: i32) -> Result<(), sea_orm::DbErr> {
        RideDA::delete_ride(self.db, ride_id).await
    }

    pub async fn get_all_rides(&self) -> Result<Vec<RideModel>, sea_orm::DbErr> {
        RideDA::get_all_rides(self.db).await
    }

    pub async fn assign_ride_staff(
        &self,
        ride_id: i32,
        staff_id: String,
    ) -> Result<RideModel, sea_orm::DbErr> {
        RideDA::assign_ride_staff(self.db, ride_id, staff_id).await
    }
    
    pub async fn get_ride_by_config_id(
        &self,
        config_id: String,
    ) -> Result<Option<RideModel>, sea_orm::DbErr> {
        let numeric_str = config_id.trim().to_uppercase().replace("RI-", "");
        let ride_id: i32 = numeric_str.parse().map_err(|_| {
            sea_orm::DbErr::Custom(format!("Invalid restaurant ID: {}", config_id))
        })?;

        RideEntity::find_by_id(ride_id)
            .one(self.db)
            .await
    }

   
}
