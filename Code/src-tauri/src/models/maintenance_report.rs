use sea_orm::entity::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "maintenance_report")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub report_id: i32,
    pub ride_id: i32,
    pub issue_description: String,
    pub report_timestamp: Option<DateTimeUtc>, 
    pub status: String,
}
#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
