use sea_orm::*;
use crate::models::restaurant_proposal::{Model as RestaurantModel, ActiveModel as RestaurantActiveModel};
use crate::models::store_proposal::{Model as StoreProposalModel, ActiveModel as StoreActiveModel};
use crate::models::ride_proposal::{Model as RideProposalModel, ActiveModel as RideActiveModel};
use crate::models::ride_deletion_proposal::{ActiveModel, Entity};
pub struct ProposeProposalDA;
 
impl ProposeProposalDA {
     pub async fn create_restaurant_proposal(
        db: &DatabaseConnection,
        restaurant_name: &str,
        restaurant_description: &str,
        restaurant_photo: Vec<u8>,
        restaurant_photo_type: &str,
        restaurant_location: &str,
        restaurant_opening_time: &str,
        restaurant_closing_time: &str,
        restaurant_cuisine_type: &str,
        restaurant_proposal_purpose: &str,
    ) -> Result<RestaurantModel, DbErr> {
        let new_restaurant = RestaurantActiveModel {
             restaurant_proposal_id: NotSet,
            restaurant_proposal_name: Set(restaurant_name.to_string()),
            restaurant_proposal_description: Set(restaurant_description.to_string()),
            restaurant_proposal_photo: Set(restaurant_photo),
            restaurant_proposal_photo_type: Set(restaurant_photo_type.to_string()),
            restaurant_proposal_location: Set(restaurant_location.to_string()),
            restaurant_proposal_opening_time: Set(restaurant_opening_time.to_string()),
            restaurant_proposal_closing_time: Set(restaurant_closing_time.to_string()),
            restaurant_proposal_cuisine_type: Set(restaurant_cuisine_type.to_string()),
            restaurant_proposal_purpose: Set(restaurant_proposal_purpose.to_string()),
            ceo_decision: Set("In Progress".to_string()),
            cfo_decision: Set("In Progress".to_string()),
            ..Default::default()
        };
        new_restaurant.insert(db).await
    }

    pub async fn create_ride_proposal(
        db: &DatabaseConnection,
        ride_proposal_cost_reviews: &str,
        ride_proposal_prototype_design: Vec<u8>,
        ride_proposal_prototype_design_type: &str,
        ride_proposal_purpose: &str,
    ) -> Result<RideProposalModel, DbErr> {
        let new_proposal = RideActiveModel {
            ride_proposal_id: NotSet,
            ride_proposal_cost_reviews: Set(ride_proposal_cost_reviews.to_string()),
            ride_proposal_prototype_design: Set(ride_proposal_prototype_design),
            ride_proposal_prototype_design_type: Set(ride_proposal_prototype_design_type.to_string()),
            ride_proposal_purpose: Set(ride_proposal_purpose.to_string()),
            coo_decision: Set("In Progress".to_string()),
            ..Default::default()
        };
        new_proposal.insert(db).await
    }

     pub async fn create_store_proposal(
        db: &DatabaseConnection,
        store_proposal_name: &str,
        store_proposal_photo: Vec<u8>,
        store_proposal_item_details: &str,
        store_proposal_purpose: &str,
    ) -> Result<StoreProposalModel, DbErr> {
        let new_store = StoreActiveModel {
            store_proposal_id: NotSet,
            store_proposal_name: Set(store_proposal_name.to_string()),
            store_proposal_photo: Set(store_proposal_photo),
            store_proposal_item_details: Set(store_proposal_item_details.to_string()),
            store_proposal_purpose: Set(store_proposal_purpose.to_string()),
            ceo_decision: Set("In Progress".to_string()),
            ..Default::default()
        };
        new_store.insert(db).await
    }

    pub async fn create_ride_deletion_proposal(
        db: &DatabaseConnection,
        ride_id: String,
        deletion_reason: String,
    ) -> Result<i32, sea_orm::DbErr> {
        let new_proposal = ActiveModel {
            ride_id: Set(ride_id),
            deletion_reason: Set(deletion_reason),
            coo_decision: Set("pending".to_string()),
            ..Default::default()
        };
        let res = Entity::insert(new_proposal).exec(db).await?;
        Ok(res.last_insert_id)
    }
}
