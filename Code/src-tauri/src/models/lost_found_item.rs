// src/models/lost_found_item.rs
use sea_orm::entity::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "lost_found_item")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub lost_found_item_id: i32,
    pub name: String,
    pub item_type: String,
    pub color: String,
    pub last_seen_location: String,
    pub finder: String,
    pub owner: String,
    pub status: String,
    pub image: Vec<u8>,
    pub image_type: String,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
