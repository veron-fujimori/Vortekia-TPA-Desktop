use sea_orm::*;
use crate::models::lost_found_item::Model as LostFoundItemModel;
use crate::models::lost_found_item; 

pub struct ProposeLostFoundItemDA;

impl ProposeLostFoundItemDA {
    pub async fn create_lost_found_item(
        db: &DatabaseConnection,
        name: &str,
        item_type: &str,
        color: &str,
        last_seen_location: &str,
        owner: &str,
    ) -> Result<LostFoundItemModel, DbErr> {
        let new_item = lost_found_item::ActiveModel {
            lost_found_item_id: NotSet,
            name: Set(name.to_string()),
            item_type: Set(item_type.to_string()),
            color: Set(color.to_string()),
            last_seen_location: Set(last_seen_location.to_string()),
            owner: Set(owner.to_string()),
            finder: Set(String::new()),
            status: Set("Missing".to_string()),
            image: Set(Vec::new()),
            image_type: Set(String::new()),
        };
        new_item.insert(db).await
    }

    pub async fn update_lost_found_item_status(
        db: &DatabaseConnection,
        lost_found_item_id: i32,
        new_status: String,
        image: Option<Vec<u8>>,
        image_type: Option<String>,
        found_location: Option<String>,
        finder: Option<String>,
    ) -> Result<LostFoundItemModel, DbErr> {
        let item = lost_found_item::Entity::find_by_id(lost_found_item_id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Item not found".into()))?;

        let current_status = item.status.to_lowercase();
        let new_status_lower = new_status.to_lowercase();

        if new_status_lower == "found" {
            if image.as_ref().map(|v| v.is_empty()).unwrap_or(true) {
                return Err(DbErr::Custom("Image is required to update status to Found".into()));
            }
            if found_location.as_ref().map(|s| s.trim().is_empty()).unwrap_or(true) {
                return Err(DbErr::Custom("Found location is required to update status to Found".into()));
            }
            if finder.as_ref().map(|s| s.trim().is_empty()).unwrap_or(true) {
                return Err(DbErr::Custom("Finder information is required to update status to Found".into()));
            }
            let mut active_model: lost_found_item::ActiveModel = item.into();
            active_model.status = Set("Found".to_string());
            active_model.image = Set(image.unwrap());
            active_model.image_type = Set(image_type.unwrap_or_default());
            active_model.last_seen_location = Set(found_location.unwrap());
            active_model.finder = Set(finder.unwrap());
            active_model.update(db).await
        } else if new_status_lower == "returned to owner" {
            if current_status != "found" {
                return Err(DbErr::Custom("Item must be in Found status to update to Returned to Owner".into()));
            }
            let mut active_model: lost_found_item::ActiveModel = item.into();
            active_model.status = Set("Returned to Owner".to_string());
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Invalid new status".into()))
        }
    }
}
