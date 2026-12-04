use sea_orm::{DatabaseConnection, DbErr};
use crate::models::restaurant_proposal::Model as RestaurantModel;
use crate::models::store_proposal::Model as StoreProposalModel;
use crate::models::ride_proposal::Model as RideProposalModel;
use crate::da::propose_proposal_da::ProposeProposalDA;

pub struct ProposeProposalHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> ProposeProposalHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn create_restaurant_proposal(
        &self,
        restaurant_name: &str,
        restaurant_description: &str,
        restaurant_photo: Vec<u8>,
        restaurant_photo_type: &str,
        restaurant_location: &str,
        restaurant_opening_time: &str,
        restaurant_closing_time: &str,
        restaurant_cuisine_type: &str,
        restaurant_proposal_purpose: &str,
    ) -> Result<RestaurantModel, sea_orm::DbErr> {
        if restaurant_name.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Restaurant name cannot be blank".to_string()));
        }
        if restaurant_description.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Restaurant concept cannot be blank".to_string()));
        }
        if restaurant_location.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Restaurant location cannot be blank".to_string()));
        }
        if restaurant_opening_time.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Restaurant opening time cannot be blank".to_string()));
        }
        if restaurant_closing_time.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Restaurant closing time cannot be blank".to_string()));
        }
        if restaurant_cuisine_type.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Restaurant cuisine type cannot be blank".to_string()));
        }
        ProposeProposalDA::create_restaurant_proposal(
            self.db,
            restaurant_name,
            restaurant_description,
            restaurant_photo,
            restaurant_photo_type,
            restaurant_location,
            restaurant_opening_time,
            restaurant_closing_time,
            restaurant_cuisine_type,
            restaurant_proposal_purpose,
        )
        .await
    }
    pub async fn create_store_proposal(
        &self,
        store_proposal_name: &str,
        store_proposal_photo: Vec<u8>,
        store_proposal_item_details: &str,
        store_proposal_purpose: &str,
    ) -> Result<StoreProposalModel, DbErr> {
        if store_proposal_item_details.trim().is_empty() {
            return Err(DbErr::Custom("Store proposal item details cannot be blank".to_string()));
        }
        if store_proposal_photo.is_empty() {
            return Err(DbErr::Custom("Store proposal photo cannot be blank".to_string()));
        }
        ProposeProposalDA::create_store_proposal(
            self.db,
            store_proposal_name,
            store_proposal_photo,
            store_proposal_item_details,
            store_proposal_purpose,
        ).await
    }

     pub async fn create_ride_proposal(
        &self,
        ride_proposal_cost_reviews: &str,
        ride_proposal_prototype_design: Vec<u8>,
        ride_proposal_prototype_design_type: &str,
        ride_proposal_purpose: &str,
    ) -> Result<RideProposalModel, DbErr> {
        if ride_proposal_cost_reviews.trim().is_empty() {
            return Err(DbErr::Custom("Cost reviews cannot be blank".to_string()));
        }
        if ride_proposal_prototype_design.is_empty() {
            return Err(DbErr::Custom("Prototype design cannot be blank".to_string()));
        }
        ProposeProposalDA::create_ride_proposal(
            self.db,
            ride_proposal_cost_reviews,
            ride_proposal_prototype_design,
            ride_proposal_prototype_design_type,
            ride_proposal_purpose,
        ).await
    }

    pub async fn create_ride_deletion_proposal(
        &self,
        ride_id: String,
        deletion_reason: String,
    ) -> Result<i32, String> {
        ProposeProposalDA::create_ride_deletion_proposal(self.db, ride_id, deletion_reason)
            .await
            .map_err(|e| e.to_string())
    }

}
