use sea_orm::*;
use crate::models::store::{Entity as Store, Model as StoreModel, ActiveModel};

pub struct StoreDA;

impl StoreDA {
    pub async fn create_store(
        db: &DatabaseConnection,
        store_name: &str,
        souvenir_details: &str,
        store_photo: Vec<u8>,
        store_photo_type: &str,
        store_location: &str,
        store_opening_time: &str,
        store_closing_time: &str,
        store_status: &str,
        sales_id: Option<String>,
    ) -> Result<StoreModel, DbErr> {
        let new_store = ActiveModel {
            store_id: NotSet,
            store_name: Set(store_name.to_string()),
            souvenir_details: Set(souvenir_details.to_string()),
            store_photo: Set(store_photo),
            store_photo_type: Set(store_photo_type.to_string()),
            store_location: Set(store_location.to_string()),
            store_opening_time: Set(store_opening_time.to_string()),
            store_closing_time: Set(store_closing_time.to_string()),
            store_status: Set(store_status.to_string()),
            sales_id: Set(sales_id),
            ..Default::default()
        };
        new_store.insert(db).await
    }

   pub async fn update_store(
        db: &DatabaseConnection,
        store_id: i32,
        new_name: String,
        new_souvenir_details: String,
        new_opening_time: String,
        new_closing_time: String,
        new_photo: Option<Vec<u8>>,
        new_photo_type: Option<String>,
    ) -> Result<StoreModel, DbErr> {
        let store = Store::find_by_id(store_id).one(db).await?;
        if let Some(model) = store {
            let mut active_model: ActiveModel = model.into();
            active_model.store_name = Set(new_name);
            active_model.souvenir_details = Set(new_souvenir_details);
            active_model.store_opening_time = Set(new_opening_time);
            active_model.store_closing_time = Set(new_closing_time);
            if let Some(photo) = new_photo {
                active_model.store_photo = Set(photo);
            }
            if let Some(photo_type) = new_photo_type {
                active_model.store_photo_type = Set(photo_type);
            }
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Store not found".into()))
        }
    }
    pub async fn delete_store(
        db: &DatabaseConnection,
        store_id: i32,
    ) -> Result<(), DbErr> {
        let res = Store::delete_by_id(store_id).exec(db).await?;
        if res.rows_affected == 0 {
            Err(DbErr::Custom("Store not found".into()))
        } else {
            Ok(())
        }
    }  
    pub async fn get_all_stores(db: &DatabaseConnection) -> Result<Vec<StoreModel>, DbErr> {
        Store::find().all(db).await
    }

    pub async fn assign_sales(
        db: &DatabaseConnection,
        store_id: i32,
        sales_id: String,
    ) -> Result<StoreModel, DbErr> {
        let store = Store::find_by_id(store_id).one(db).await?;
        if let Some(model) = store {
            let mut active_model: ActiveModel = model.into();
            active_model.sales_id = Set(Some(sales_id));
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Store not found".into()))
        }
    }
}
