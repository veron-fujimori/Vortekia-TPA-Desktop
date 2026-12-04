use sea_orm::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "souvenirs")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = true)]
    pub souvenir_id: i32,
    pub store_id: i32,  
    pub souvenir_name: String,  
    pub souvenir_description: String,
    pub souvenir_photo: Vec<u8>,
    pub souvenir_photo_type: String,
    pub souvenir_price: f64,
    pub souvenir_stock: i32,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
