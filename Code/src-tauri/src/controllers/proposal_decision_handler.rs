use sea_orm::DatabaseConnection;
use crate::da::proposal_decision_da::ProposalDecisionDA;
use crate::models::restaurant_proposal::Model as RestaurantProposalModel;
use crate::models::ride_proposal::Model as RideProposalModel;
use crate::models::store_proposal::Model as StoreProposalModel;
use sea_orm::DbErr;

pub struct ProposalDecisionHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> ProposalDecisionHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn update_cfo_decision(
        &self,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<RestaurantProposalModel, sea_orm::DbErr> {
        ProposalDecisionDA::update_cfo_decision(self.db, proposal_id, new_decision).await
    }

    pub async fn update_ceo_decision(
        &self,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<RestaurantProposalModel, sea_orm::DbErr> {
        ProposalDecisionDA::update_ceo_decision(self.db, proposal_id, new_decision).await
    }

    pub async fn update_ceo_decision_store(
        &self,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<StoreProposalModel, sea_orm::DbErr> {
        ProposalDecisionDA::update_ceo_decision_store(self.db, proposal_id, new_decision).await
    }


   pub async fn update_coo_decision(
        &self,
        proposal_id: i32,
        new_decision: String,
    ) -> Result<RideProposalModel, DbErr> {
        ProposalDecisionDA::update_coo_decision(self.db, proposal_id, new_decision).await
    }

}
