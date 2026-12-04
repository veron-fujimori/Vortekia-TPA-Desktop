use sea_orm::*;
use crate::models::restaurant_proposal::{Model as RestaurantProposalModel, ActiveModel as RestaurantActiveModel};
use crate::models::ride_proposal::Model as RideProposalModel;
use crate::models::store_proposal::Model as StoreProposalModel;
use crate::models::restaurant_proposal;
use crate::da::restaurants_da::RestaurantDA;

pub struct ProposalDecisionDA;

impl ProposalDecisionDA {
    pub async fn update_cfo_decision(
        db: &DatabaseConnection,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<RestaurantProposalModel, DbErr> {
        let proposal = restaurant_proposal::Entity::find_by_id(proposal_id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Proposal not found".into()))?;
        let mut active_model: RestaurantActiveModel = proposal.into();
        active_model.cfo_decision = Set(new_decision.clone());
        let updated = active_model.update(db).await?;
        
        if updated.ceo_decision.to_lowercase() == "approve" &&
           updated.cfo_decision.to_lowercase() == "approve" {
            let _ = RestaurantDA::create_restaurant(
                db,
                &updated.restaurant_proposal_name,
                &updated.restaurant_proposal_description,
                updated.restaurant_proposal_photo.clone(),
                &updated.restaurant_proposal_photo_type,
                &updated.restaurant_proposal_location,
                &updated.restaurant_proposal_opening_time,
                &updated.restaurant_proposal_closing_time,
                &updated.restaurant_proposal_cuisine_type,
                "Active", 
            ).await?;
        }
        Ok(updated)
    }

    pub async fn update_ceo_decision(
        db: &DatabaseConnection,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<RestaurantProposalModel, DbErr> {
        let proposal = restaurant_proposal::Entity::find_by_id(proposal_id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Proposal not found".into()))?;
        let mut active_model: RestaurantActiveModel = proposal.into();
        active_model.ceo_decision = Set(new_decision.clone());
        let updated = active_model.update(db).await?;
        
        if updated.ceo_decision.to_lowercase() == "approve" &&
           updated.cfo_decision.to_lowercase() == "approve" {
            let _ = RestaurantDA::create_restaurant(
                db,
                &updated.restaurant_proposal_name,
                &updated.restaurant_proposal_description,
                updated.restaurant_proposal_photo.clone(),
                &updated.restaurant_proposal_photo_type,
                &updated.restaurant_proposal_location,
                &updated.restaurant_proposal_opening_time,
                &updated.restaurant_proposal_closing_time,
                &updated.restaurant_proposal_cuisine_type,
                "Active",
            ).await?;
        }
        Ok(updated)
    }

    pub async fn update_ceo_decision_store(
        db: &DatabaseConnection,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<StoreProposalModel, DbErr> {
        let proposal = crate::models::store_proposal::Entity::find_by_id(proposal_id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Proposal not found".into()))?;
        let mut active_model: crate::models::store_proposal::ActiveModel = proposal.into();
        active_model.ceo_decision = Set(new_decision);
        active_model.update(db).await
    }

   pub async fn update_coo_decision(
        db: &DatabaseConnection,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<RideProposalModel, DbErr> {
        let proposal = crate::models::ride_proposal::Entity::find_by_id(proposal_id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Proposal not found".into()))?;
        let mut active_model: crate::models::ride_proposal::ActiveModel = proposal.into();
        active_model.coo_decision = Set(new_decision);
        active_model.update(db).await
    }
}
