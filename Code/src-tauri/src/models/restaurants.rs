use sea_orm::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "restaurants")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = true)]
    pub restaurant_id: i32,
    pub restaurant_name: String,
    pub restaurant_description: String,
    pub restaurant_photo: Vec<u8>,
    pub restaurant_photo_type: String,
    pub restaurant_location: String,
    pub restaurant_opening_time: String,
    pub restaurant_closing_time: String,
    pub restaurant_cuisine_type: String,
    pub restaurant_status: String,
    pub chef_id: Option<String>,
    pub waiter_id: Option<String>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
