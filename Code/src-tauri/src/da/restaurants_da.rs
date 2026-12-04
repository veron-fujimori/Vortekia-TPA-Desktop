use sea_orm::*;
use crate::models::restaurants::{Entity as Restaurant, Model as RestaurantModel, ActiveModel};
use chrono::Local;
use chrono::Timelike;
pub struct RestaurantDA;
 
impl RestaurantDA {
    pub async fn create_restaurant(
        db: &DatabaseConnection,
        restaurant_name: &str,
        restaurant_description: &str,
        restaurant_photo: Vec<u8>,
        restaurant_photo_type: &str, 
        restaurant_location: &str,
        restaurant_opening_time: &str,
        restaurant_closing_time: &str,
        restaurant_cuisine_type: &str,
        restaurant_status: &str,
    ) -> Result<RestaurantModel, DbErr> {
        let new_restaurant = ActiveModel {
            restaurant_id: NotSet,
            restaurant_name: Set(restaurant_name.to_string()),
            restaurant_description: Set(restaurant_description.to_string()),
            restaurant_photo: Set(restaurant_photo),
            restaurant_photo_type: Set(restaurant_photo_type.to_string()),
            restaurant_location: Set(restaurant_location.to_string()),
            restaurant_opening_time: Set(restaurant_opening_time.to_string()),
            restaurant_closing_time: Set(restaurant_closing_time.to_string()),
            restaurant_cuisine_type: Set(restaurant_cuisine_type.to_string()),
            restaurant_status: Set(restaurant_status.to_string()),
            ..Default::default()
        };
        new_restaurant.insert(db).await
    }
    pub async fn get_all_restaurants(
        db: &DatabaseConnection,
    ) -> Result<Vec<RestaurantModel>, DbErr> {
        Restaurant::find().all(db).await
    }

     pub async fn update_restaurant(
        db: &DatabaseConnection,
        restaurant_id: i32,
        new_name: String,
        new_description: String,
        new_location: String,
        new_opening_time: String,
        new_closing_time: String,
        new_cuisine_type: String,
        new_photo: Option<Vec<u8>>,
        new_photo_type: Option<String>,
    ) -> Result<RestaurantModel, DbErr> {
        let restaurant = Restaurant::find_by_id(restaurant_id).one(db).await?;
        if let Some(model) = restaurant {
            let mut active_model: ActiveModel = model.into();
            active_model.restaurant_name = Set(new_name);
            active_model.restaurant_description = Set(new_description);
            active_model.restaurant_location = Set(new_location);
            active_model.restaurant_opening_time = Set(new_opening_time);
            active_model.restaurant_closing_time = Set(new_closing_time);
            active_model.restaurant_cuisine_type = Set(new_cuisine_type);
            if let Some(photo) = new_photo {
                active_model.restaurant_photo = Set(photo);
            }
            if let Some(pt) = new_photo_type {
                active_model.restaurant_photo_type = Set(pt);
            }
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Restaurant not found".into()))
        }
    }

      pub async fn delete_restaurant(
        db: &DatabaseConnection,
        restaurant_id: i32,
    ) -> Result<(), DbErr> {
        let res = Restaurant::delete_by_id(restaurant_id).exec(db).await?;
        if res.rows_affected == 0 {
            Err(DbErr::Custom("Restaurant not found".into()))
        } else {
            Ok(())
        }
    }
    
    pub async fn allocate_staff(
        db: &DatabaseConnection,
        restaurant_id: i32,
        chef_id: String,
        waiter_id: String,
    ) -> Result<RestaurantModel, DbErr> {
        let restaurant = Restaurant::find_by_id(restaurant_id).one(db).await?;
        if let Some(model) = restaurant {
            let mut active_model: ActiveModel = model.into();
            active_model.chef_id = Set(Some(chef_id));
            active_model.waiter_id = Set(Some(waiter_id));

            let now = Local::now();
            let current_minutes = now.hour() * 60 + now.minute();
            let open_parts: Vec<u32> = active_model
                .restaurant_opening_time
                .as_ref()
                .split(':')
                .map(|s| s.parse::<u32>().unwrap_or(0))
                .collect();
            let close_parts: Vec<u32> = active_model
                .restaurant_closing_time
                .as_ref()
                .split(':')
                .map(|s| s.parse::<u32>().unwrap_or(0))
                .collect();
            if open_parts.len() == 2 && close_parts.len() == 2 {
                let opening_minutes = open_parts[0] * 60 + open_parts[1];
                let closing_minutes = close_parts[0] * 60 + close_parts[1];
                if current_minutes >= opening_minutes && current_minutes < closing_minutes {
                    active_model.restaurant_status = Set("Open".to_string());
                } else {
                    active_model.restaurant_status = Set("Closed".to_string());
                }
            } else {
                active_model.restaurant_status = Set("Closed".to_string());
            }
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Restaurant not found".into()))
        }
    }
}
