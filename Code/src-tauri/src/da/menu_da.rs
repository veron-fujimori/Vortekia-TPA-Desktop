use sea_orm::*;
use crate::models::menu_items::{Model as MenuItemModel, Entity as MenuItem, ActiveModel};

pub struct MenuDA;

impl MenuDA {
     pub async fn create_menu_item(
        db: &DatabaseConnection,
        menu_item_name: &str,
        menu_item_photo: Vec<u8>,
        menu_item_price: f64,
        restaurant_id: i32,
    ) -> Result<MenuItemModel, DbErr> {
        let new_menu_item = ActiveModel {
            menu_item_id: NotSet,
            menu_item_name: Set(menu_item_name.to_string()),
            menu_item_photo: Set(menu_item_photo),
            menu_item_price: Set(menu_item_price),
            restaurant_id: Set(restaurant_id),
        };
        new_menu_item.insert(db).await
    }
    pub async fn get_menu_by_restaurant(db: &DatabaseConnection, restaurant_id: i32) -> Result<Vec<MenuItemModel>, DbErr> {
        MenuItem::find()
            .filter(crate::models::menu_items::Column::RestaurantId.eq(restaurant_id))
            .all(db)
            .await
    } 
    pub async fn update_menu_item(
        db: &DatabaseConnection,
        menu_item_id: i32,
        new_name: String,
        new_price: f64,
    ) -> Result<MenuItemModel, DbErr> {
        let menu_item = MenuItem::find_by_id(menu_item_id).one(db).await?;
        if let Some(model) = menu_item {
            let mut active_model: ActiveModel = model.into();
            active_model.menu_item_name = Set(new_name);
            active_model.menu_item_price = Set(new_price);
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Menu item not found".into()))
        }
    }
}
