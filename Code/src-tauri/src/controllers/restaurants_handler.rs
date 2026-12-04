use sea_orm::DatabaseConnection;
use crate::models::restaurants;
use crate::models::restaurants::Model as RestaurantModel;
use crate::models::restaurants::Entity as RestaurantEntity;
use crate::da::restaurants_da::RestaurantDA;
use sea_orm::{DbErr, EntityTrait, QueryFilter, ColumnTrait};

pub struct RestaurantHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> RestaurantHandler<'a> {
  pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn create_restaurant(
        &self,
        restaurant_name: &str,
        restaurant_description: &str,
        restaurant_photo: Vec<u8>,
        restaurant_photo_type: &str, 
        restaurant_location: &str,
        restaurant_opening_time: &str,
        restaurant_closing_time: &str,
        restaurant_cuisine_type: &str,
        restaurant_status: &str,
    ) -> Result<RestaurantModel, sea_orm::DbErr> {
        RestaurantDA::create_restaurant(
            self.db,
            restaurant_name,
            restaurant_description,
            restaurant_photo,
            restaurant_photo_type,
            restaurant_location,
            restaurant_opening_time,
            restaurant_closing_time,
            restaurant_cuisine_type,
            restaurant_status,
        )
        .await
    }

    pub async fn get_all_restaurants(
        &self,
    ) -> Result<Vec<RestaurantModel>, sea_orm::DbErr> {
        RestaurantDA::get_all_restaurants(self.db).await
    }


    pub async fn update_restaurant(
        &self,
        restaurant_id: i32,
        new_name: String,
        new_description: String,
        new_location: String,
        new_opening_time: String,
        new_closing_time: String,
        new_cuisine_type: String,
        new_photo: Option<Vec<u8>>,
        new_photo_type: Option<String>,
    ) -> Result<RestaurantModel, sea_orm::DbErr> {
        RestaurantDA::update_restaurant(
            self.db,
            restaurant_id,
            new_name,
            new_description,
            new_location,
            new_opening_time,
            new_closing_time,
            new_cuisine_type,
            new_photo,
            new_photo_type,
        )
        .await
    }


    pub async fn delete_restaurant(&self, restaurant_id: i32) -> Result<(), sea_orm::DbErr> {
        RestaurantDA::delete_restaurant(self.db, restaurant_id).await
    }
    pub async fn allocate_staff(
        &self,
        restaurant_id: i32,
        chef_id: String,
        waiter_id: String,
    ) -> Result<RestaurantModel, sea_orm::DbErr> {
        RestaurantDA::allocate_staff(self.db, restaurant_id, chef_id, waiter_id).await
    }

    pub async fn get_assigned_restaurants_for_chef(
        &self,
        chef_id: String,
    ) -> Result<Vec<RestaurantModel>, DbErr> {
        RestaurantEntity::find()
            .filter(restaurants::Column::ChefId.eq(chef_id))
            .all(self.db)
            .await
    }

    pub async fn get_assigned_restaurants_for_waiter(
        &self,
        waiter_id: String,
    ) -> Result<Vec<RestaurantModel>, DbErr> {
        RestaurantEntity::find()
            .filter(restaurants::Column::WaiterId.eq(waiter_id))
            .all(self.db)
            .await
    }
    pub async fn get_restaurant_by_config_id(
        &self,
        config_id: String,
    ) -> Result<Option<RestaurantModel>, DbErr> {
        let numeric_str = config_id.trim().to_uppercase().replace("RE-", "");
        let restaurant_id: i32 = numeric_str.parse().map_err(|_| {
            DbErr::Custom(format!("Invalid restaurant ID: {}", config_id))
        })?;

        RestaurantEntity::find()
            .filter(restaurants::Column::RestaurantId.eq(restaurant_id))
            .one(self.db)
            .await
    }

}

