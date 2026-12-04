use tauri::State;
use crate::db::AppState;
use crate::models::restaurant_proposal::Entity as RestaurantProposalEntity;
use crate::models::restaurant_proposal::Model as RestaurantProposalModel;
use crate::controllers::proposal_decision_handler::ProposalDecisionHandler;
use crate::models::ride_proposal::Model as RideProposalModel;
use crate::models::ride_proposal::Entity as RideProposalEntity;

use crate::models::store_proposal::Model as StoreProposalModel;
use crate::models::store_proposal::Entity as StoreProposalEntity;
use crate::models::ride_deletion_proposal::Model as RideDeletionProposalModel;
use crate::models::ride_deletion_proposal::Entity as RideDeletionProposalEntity;

use crate::models::ride_deletion_proposal::ActiveModel as RideDeletionProposalActiveModel;
use sea_orm::{EntityTrait, Set};

#[tauri::command]
pub async fn update_cfo_decision(
    state: State<'_, AppState>,
    proposal_id: i32,
    new_decision: String,
) -> Result<RestaurantProposalModel, String> {
    let handler = ProposalDecisionHandler::new(&state.pool);
    handler.update_cfo_decision(proposal_id, new_decision)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_ceo_decision(
    state: State<'_, AppState>,
    proposal_id: i32,
    new_decision: String,
) -> Result<RestaurantProposalModel, String> {
    let handler = ProposalDecisionHandler::new(&state.pool);
    handler.update_ceo_decision(proposal_id, new_decision)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_ceo_decision_store(
    state: State<'_, AppState>,
    proposal_id: i32,
    new_decision: String,
) -> Result<StoreProposalModel, String> {
    let handler = ProposalDecisionHandler::new(&state.pool);
    handler.update_ceo_decision_store(proposal_id, new_decision)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_coo_decision_ride(
    state: State<'_, AppState>,
    proposal_id: i32,
    new_decision: String,
) -> Result<RideProposalModel, String> {
    let handler = ProposalDecisionHandler::new(&state.pool);
    handler.update_coo_decision(proposal_id, new_decision)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_coo_status_deleted_ride(
    state: State<'_, AppState>,
    proposal_id: i32,
    new_status: String,
) -> Result<(), String> {
    if let Some(proposal) = RideDeletionProposalEntity::find_by_id(proposal_id)
        .one(&state.pool)
        .await
        .map_err(|e| e.to_string())?
    {
        let mut active_model: RideDeletionProposalActiveModel = proposal.into();
        active_model.coo_decision = Set(new_status);
        RideDeletionProposalEntity::update(active_model)
            .exec(&state.pool)
            .await
            .map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("Proposal not found".into())
    }
}

#[tauri::command]
pub async fn get_all_restaurant_proposals(
    state: State<'_, AppState>,
) -> Result<Vec<RestaurantProposalModel>, String> {
    RestaurantProposalEntity::find()
        .all(&state.pool)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_ride_proposals(
    state: State<'_, AppState>,
) -> Result<Vec<RideProposalModel>, String> {
    RideProposalEntity::find()
        .all(&state.pool)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_store_proposals(
    state: State<'_, AppState>,
) -> Result<Vec<StoreProposalModel>, String> {
    StoreProposalEntity::find()
        .all(&state.pool)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_deleted_ride_proposals(
    state: State<'_, AppState>,
) -> Result<Vec<RideDeletionProposalModel>, String> {
    RideDeletionProposalEntity::find()
        .all(&state.pool)
        .await
        .map_err(|e| e.to_string())
}