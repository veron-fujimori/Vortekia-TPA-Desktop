use sea_orm::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "restaurant_proposal")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub restaurant_proposal_id: i32,
    pub restaurant_proposal_name: String,
    pub restaurant_proposal_description: String,
    pub restaurant_proposal_photo: Vec<u8>,
    pub restaurant_proposal_photo_type: String,
    pub restaurant_proposal_location: String,
    pub restaurant_proposal_opening_time: String,
    pub restaurant_proposal_closing_time: String,
    pub restaurant_proposal_cuisine_type: String,
    pub restaurant_proposal_purpose: String,
    pub ceo_decision: String,
    pub cfo_decision: String,
}   

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]/* 
 */pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
