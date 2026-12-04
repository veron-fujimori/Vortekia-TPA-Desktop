use sea_orm::entity::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "store_proposal")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub store_proposal_id: i32,
    pub store_proposal_name: String,
    pub store_proposal_photo: Vec<u8>,
    pub store_proposal_item_details: String,
    pub store_proposal_purpose: String,
    pub ceo_decision: String, 
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
