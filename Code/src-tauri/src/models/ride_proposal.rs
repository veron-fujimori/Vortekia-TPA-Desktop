use sea_orm::entity::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "ride_proposal")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub ride_proposal_id: i32,
    pub ride_proposal_cost_reviews: String,
    pub ride_proposal_prototype_design: Vec<u8>,
    pub ride_proposal_prototype_design_type: String,
    pub ride_proposal_purpose: String,
    pub coo_decision: String,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
