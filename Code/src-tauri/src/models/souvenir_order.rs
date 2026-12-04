use sea_orm::entity::prelude::*;

#[derive(Clone, Debug, PartialEq, DeriveEntityModel)]
#[sea_orm(table_name = "souvenir_order")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub order_id: i32,
    pub store_id: i32,
    pub customer_id: i32,
    pub souvenir_id: i32,
    pub quantity: i32,
    pub created_at: DateTimeWithTimeZone,
}

#[derive(Copy, Clone, Debug, EnumIter)]
pub enum Relation {
    Store,
    Souvenir,
}

impl RelationTrait for Relation {
    fn def(&self) -> RelationDef {
        match self {
            Self::Store => Entity::belongs_to(super::store::Entity)
                .from(Column::StoreId)
                .to(super::store::Column::StoreId)
                .into(),
            Self::Souvenir => Entity::belongs_to(super::souvenirs::Entity)
                .from(Column::SouvenirId)
                .to(super::souvenirs::Column::SouvenirId)
                .into(),
        }
    }
}

impl ActiveModelBehavior for ActiveModel {}
