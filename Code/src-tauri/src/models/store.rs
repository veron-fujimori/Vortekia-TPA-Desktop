use sea_orm::entity::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "store")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = true)]
    pub store_id: i32,
    pub store_name: String,
    pub souvenir_details: String,
    pub store_photo: Vec<u8>,
    pub store_photo_type: String,
    pub store_location: String,
    pub store_opening_time: String,
    pub store_closing_time: String,
    pub store_status: String,
    pub sales_id: Option<String>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
