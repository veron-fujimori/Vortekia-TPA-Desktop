use sea_orm::entity::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "rides")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = true)]
    pub ride_id: i32,
    pub ride_name: String,
    pub ride_description: String,
    pub ride_photo: Vec<u8>,
    pub ride_photo_type: String,
    pub ride_price: f64,
    pub ride_opening_time: String,
    pub ride_closing_time: String,
    pub ride_total_queue: i32,
    pub ride_status: String,
    pub ride_staff_id: Option<String>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {
   
}

impl ActiveModelBehavior for ActiveModel {}
