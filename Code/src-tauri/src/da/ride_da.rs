use sea_orm::*;
use crate::models::ride::{Entity as Ride, Model as RideModel, ActiveModel};
use chrono::Local;
use chrono::Timelike;
pub struct RideDA;

impl RideDA {
    pub async fn create_ride(
        db: &DatabaseConnection,
        ride_name: &str,
        ride_description: &str,
        ride_photo: Vec<u8>,
        ride_photo_type: &str,
        ride_price: f64,
        ride_opening_time: &str,
        ride_closing_time: &str,
        ride_total_queue: i32,
        ride_status: &str,
    ) -> Result<RideModel, DbErr> {
        let new_ride = ActiveModel {
            ride_id: NotSet,
            ride_name: Set(ride_name.to_string()),
            ride_description: Set(ride_description.to_string()),
            ride_photo: Set(ride_photo),
            ride_photo_type: Set(ride_photo_type.to_string()),
            ride_price: Set(ride_price),
            ride_opening_time: Set(ride_opening_time.to_string()),
            ride_closing_time: Set(ride_closing_time.to_string()),
            ride_total_queue: Set(ride_total_queue),
            ride_status: Set(ride_status.to_string()),
            ..Default::default()
        };
        new_ride.insert(db).await
    }

    pub async fn update_ride(
        db: &DatabaseConnection,
        ride_id: i32,
        new_name: Option<&str>,
        new_description: Option<&str>,
        new_ride_photo: Option<Vec<u8>>,
        new_ride_photo_type: Option<&str>,
        new_price: Option<f64>,
        new_opening_time: Option<&str>,
        new_closing_time: Option<&str>,
        new_total_queue: Option<i32>,
        new_status: Option<&str>,
    ) -> Result<RideModel, DbErr> {
        let ride_opt = Ride::find_by_id(ride_id).one(db).await?;
        if let Some(model) = ride_opt {
            let mut active_model: ActiveModel = model.into();
            if let Some(name) = new_name {
                active_model.ride_name = Set(name.to_string());
            }
            if let Some(desc) = new_description {
                active_model.ride_description = Set(desc.to_string());
            }
            if let Some(photo) = new_ride_photo {
                active_model.ride_photo = Set(photo);
            }
            if let Some(photo_type) = new_ride_photo_type {
                active_model.ride_photo_type = Set(photo_type.to_string());
            }
            if let Some(price) = new_price {
                active_model.ride_price = Set(price);
            }
            if let Some(opening) = new_opening_time {
                active_model.ride_opening_time = Set(opening.to_string());
            }
            if let Some(closing) = new_closing_time {
                active_model.ride_closing_time = Set(closing.to_string());
            }
            if let Some(queue) = new_total_queue {
                active_model.ride_total_queue = Set(queue);
            }
            if let Some(status) = new_status {
                active_model.ride_status = Set(status.to_string());
            }
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Ride not found".into()))
        }
    }

    pub async fn delete_ride(
        db: &DatabaseConnection,
        ride_id: i32,
    ) -> Result<(), DbErr> {
        let res = Ride::delete_by_id(ride_id).exec(db).await?;
        if res.rows_affected == 0 {
            Err(DbErr::Custom("Ride not found".into()))
        } else {
            Ok(())
        }
    }

    pub async fn get_all_rides(db: &DatabaseConnection) -> Result<Vec<RideModel>, DbErr> {
        Ride::find().all(db).await
    }

    pub async fn assign_ride_staff(
        db: &DatabaseConnection,
        ride_id: i32,
        staff_id: String,
    ) -> Result<RideModel, DbErr> {
        let ride_opt = Ride::find_by_id(ride_id).one(db).await?;
        if let Some(model) = ride_opt {
            let mut active_model: ActiveModel = model.into();
            active_model.ride_staff_id = Set(Some(staff_id));

            let now = Local::now();
            let current_minutes = now.hour() * 60 + now.minute();
            let open_parts: Vec<u32> = active_model
                .ride_opening_time
                .as_ref()
                .split(':')
                .filter_map(|s| s.parse::<u32>().ok())
                .collect();
            let close_parts: Vec<u32> = active_model
                .ride_closing_time
                .as_ref()
                .split(':')
                .filter_map(|s| s.parse::<u32>().ok())
                .collect();

            if open_parts.len() == 2 && close_parts.len() == 2 {
                let opening_minutes = open_parts[0] * 60 + open_parts[1];
                let closing_minutes = close_parts[0] * 60 + close_parts[1];
                if current_minutes >= opening_minutes && current_minutes < closing_minutes {
                    active_model.ride_status = Set("open".to_string());
                } else {
                    active_model.ride_status = Set("closed".to_string());
                }
            } else {
                active_model.ride_status = Set("closed".to_string());
            }

            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Ride not found".into()))
        }
    }

    pub async fn get_ride_by_id(
        db: &DatabaseConnection,
        ride_id: i32,
    ) -> Result<Option<RideModel>, DbErr> {
        Ride::find_by_id(ride_id).one(db).await
    }
}
