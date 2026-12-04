use tauri::State;
use crate::db::AppState;
use crate::controllers::propose_proposal_handler::ProposeProposalHandler;
use crate::models::restaurant_proposal::Model as Restaurant;
use crate::models::store_proposal::Model as StoreProposalModel;
use crate::models::ride_proposal::Model as RideProposalModel;


#[tauri::command]
pub async fn create_restaurant_proposal(
    state: State<'_, AppState>,
    restaurant_name: String,
    restaurant_description: String,
    restaurant_photo: Vec<u8>,
    restaurant_photo_type: String,
    restaurant_location: String,
    restaurant_opening_time: String,
    restaurant_closing_time: String,
    restaurant_cuisine_type: String,
    restaurant_proposal_purpose: String,
) -> Result<Restaurant, String> {
    let controller = ProposeProposalHandler::new(&state.pool);
    controller
        .create_restaurant_proposal(
            restaurant_name.as_str(),
            restaurant_description.as_str(),
            restaurant_photo,
            restaurant_photo_type.as_str(),
            restaurant_location.as_str(),
            restaurant_opening_time.as_str(),
            restaurant_closing_time.as_str(),
            restaurant_cuisine_type.as_str(),
            restaurant_proposal_purpose.as_str(),
        )
        .await
                .map_err(|e| e.to_string())
}


#[tauri::command]
pub async fn create_store_proposal(
    state: State<'_, AppState>,
    store_proposal_name: String,
    store_proposal_item_details: String,
    store_proposal_photo: Vec<u8>,
    store_proposal_purpose: String,
) -> Result<StoreProposalModel, String> {
    let handler = ProposeProposalHandler::new(&state.pool);
    handler.create_store_proposal(
        store_proposal_name.as_str(),
        store_proposal_photo,
        store_proposal_item_details.as_str(),
        store_proposal_purpose.as_str(),
    ).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn create_ride_proposal(
    state: State<'_, AppState>,
    ride_proposal_cost_reviews: String,
    ride_proposal_prototype_design: Vec<u8>,
    ride_proposal_prototype_design_type: String,
    ride_proposal_purpose: String,
) -> Result<RideProposalModel, String> {

    let handler = ProposeProposalHandler::new(&state.pool);
    handler.create_ride_proposal(
        ride_proposal_cost_reviews.as_str(),
        ride_proposal_prototype_design,
        ride_proposal_prototype_design_type.as_str(),
        ride_proposal_purpose.as_str(),
    )
    .await
    .map_err(|e| e.to_string())
}


#[tauri::command]
pub async fn create_ride_deletion_proposal(
    state: State<'_, AppState>,
    ride_id: String,
    deletion_reason: String,
) -> Result<i32, String> {
    let handler = ProposeProposalHandler::new(&state.pool);
    handler.create_ride_deletion_proposal(ride_id, deletion_reason).await
}