use sea_orm::{DatabaseConnection, EntityTrait};
use crate::models::lost_found_item::Model as LostFoundItemModel;
use crate::models::lost_found_item::Entity as LostFoundItemEntity;
use crate::da::lost_found_item_da::ProposeLostFoundItemDA;

pub struct ProposeLostFoundItemHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> ProposeLostFoundItemHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }
    pub async fn create_lost_found_item(
        &self,
        name: String,
        item_type: String,
        color: String,
        last_seen_location: String,
        owner: String,
    ) -> Result<LostFoundItemModel, sea_orm::DbErr> {
        if last_seen_location.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Last seen location cannot be blank".to_string()));
        }
        if owner.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Owner information cannot be blank".to_string()));
        }
        ProposeLostFoundItemDA::create_lost_found_item(
            self.db,
            name.as_str(),
            item_type.as_str(),
            color.as_str(),
            last_seen_location.as_str(),
            owner.as_str(),
        )
        .await
    }
    pub async fn update_lost_found_item_status(
        &self,
        lost_found_item_id: i32,
        new_status: String,
        image: Option<Vec<u8>>,
        image_type: Option<String>,
        found_location: Option<String>,
        finder: Option<String>,
    ) -> Result<LostFoundItemModel, sea_orm::DbErr> {
        if new_status.trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Status cannot be blank".to_string()));
        }
        if image.is_none() || image.as_ref().map(|img| img.is_empty()).unwrap_or(true) {
            return Err(sea_orm::DbErr::Custom("Image cannot be blank".to_string()));
        }
        if image_type.as_deref().unwrap_or("").trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Image type cannot be blank".to_string()));
        }
        if found_location.as_deref().unwrap_or("").trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Found location cannot be blank".to_string()));
        }
        if finder.as_deref().unwrap_or("").trim().is_empty() {
            return Err(sea_orm::DbErr::Custom("Finder information cannot be blank".to_string()));
        }
        
        ProposeLostFoundItemDA::update_lost_found_item_status(
            self.db,
            lost_found_item_id,
            new_status,
            image,
            image_type,
            found_location,
            finder,
        )
        .await
    }

    pub async fn get_all_lost_found_items(&self) -> Result<Vec<LostFoundItemModel>, String> {
        LostFoundItemEntity::find()
            .all(self.db)
            .await
            .map_err(|err| err.to_string())
    }
}
