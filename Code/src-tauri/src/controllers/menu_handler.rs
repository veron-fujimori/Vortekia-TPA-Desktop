use sea_orm::DatabaseConnection;
use crate::models::menu_items::Model as MenuItemModel;
use crate::da::menu_da::MenuDA;

pub struct MenuHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> MenuHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }
    pub async fn create_menu_item(
        &self,
        menu_item_name: &str,
        menu_item_photo: Vec<u8>,
        menu_item_price: f64,
        restaurant_id: i32,
    ) -> Result<MenuItemModel, sea_orm::DbErr> {
        MenuDA::create_menu_item(
            self.db,
            menu_item_name,
            menu_item_photo,
            menu_item_price,
            restaurant_id,
        )
        .await
    }

    pub async fn get_menu_by_restaurant(&self, restaurant_id: i32) -> Result<Vec<MenuItemModel>, sea_orm::DbErr> {
        MenuDA::get_menu_by_restaurant(self.db, restaurant_id).await
    }


    pub async fn update_menu_item(
        &self,
        menu_item_id: i32,
        new_name: String,
        new_price: f64,
    ) -> Result<MenuItemModel, sea_orm::DbErr> {
        MenuDA::update_menu_item(self.db, menu_item_id, new_name, new_price).await
    }
}
