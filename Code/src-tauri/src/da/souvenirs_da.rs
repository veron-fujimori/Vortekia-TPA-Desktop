use sea_orm::*;
use crate::models::souvenirs::{Entity as Souvenir, Model as SouvenirModel, ActiveModel};
use crate::da::souvenirs_da::DbErr;
use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub struct SouvenirDA;

impl SouvenirDA {

    pub async fn update_souvenir(
        db: &DatabaseConnection,
        souvenir_id: i32,
        new_description: &str,
        new_price: f64,
    ) -> Result<SouvenirModel, DbErr> {
        let souvenir = Souvenir::find_by_id(souvenir_id)
            .one(db)
            .await?;

        if let Some(model) = souvenir {
            let mut active_model: ActiveModel = model.into();
            active_model.souvenir_description = Set(new_description.to_string());  // ✅ Sesuaikan dengan DB
            active_model.souvenir_price = Set(new_price);
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Souvenir not found".into()))
        }
    }

    pub async fn delete_souvenir(
        db: &DatabaseConnection,
        souvenir_id: i32,
    ) -> Result<(), DbErr> {
        let res = Souvenir::delete_by_id(souvenir_id)
            .exec(db)
            .await?;

        if res.rows_affected == 0 {
            Err(DbErr::Custom("Souvenir not found".into()))
        } else {
            Ok(())
        }
    }

    pub async fn get_all_souvenirs(
        db: &DatabaseConnection,
    ) -> Result<Vec<SouvenirModel>, DbErr> {
        Souvenir::find().all(db).await
    }

   pub async fn reduce_stock(
    db: &DatabaseConnection,
    souvenir_id: i32,
    quantity: i32,
) -> Result<(), DbErr> {
    let txn = db.begin().await?;

    let souvenir_opt = Souvenir::find_by_id(souvenir_id).one(&txn).await?;
    if let Some(mut souvenir_model) = souvenir_opt {
        souvenir_model.souvenir_stock -= quantity;
        let mut active_model: ActiveModel = souvenir_model.into();
        active_model.souvenir_stock = Set(active_model.souvenir_stock.unwrap());
        active_model.update(&txn).await?;
        txn.commit().await?;
        Ok(())
    } else {
        Err(DbErr::Custom("Souvenir not found".into()))
    }
}
pub async fn add_souvenir(
        db: &DatabaseConnection,
        store_id: i32,
        souvenir_name: String,
        souvenir_description: String,
        souvenir_photo: Vec<u8>,
        souvenir_photo_type: String,
        souvenir_price: f64,
        souvenir_stock: i32,
    ) -> Result<SouvenirModel, DbErr> {
        let new_souvenir = ActiveModel {
            souvenir_id: NotSet,
            store_id: Set(store_id),
            souvenir_name: Set(souvenir_name),
            souvenir_description: Set(souvenir_description),
            souvenir_photo: Set(souvenir_photo),
            souvenir_photo_type: Set(souvenir_photo_type),
            souvenir_price: Set(souvenir_price),
            souvenir_stock: Set(souvenir_stock),
        };
        new_souvenir.insert(db).await
    }
       pub async fn get_souvenirs_by_store(
        db: &DatabaseConnection,
        store_id: i32,
    ) -> Result<Vec<SouvenirModel>, DbErr> {
        Souvenir::find()
            .filter(crate::models::souvenirs::Column::StoreId.eq(store_id))
            .all(db)
            .await
    }
}
