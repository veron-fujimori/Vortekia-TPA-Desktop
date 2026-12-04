use sea_orm::{DatabaseConnection, EntityTrait, DbErr};
use crate::da::souvenirs_da::SouvenirDA;
use crate::models::souvenirs::{Entity as SouvenirEntity, Model as SouvenirModel};
use crate::models::customers::Entity as CustomerEntity;
use crate::da::customer_da::CustomerDA;
pub struct SouvenirHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> SouvenirHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn update_souvenir(
        &self,
        souvenir_id: i32,
        new_description: &str,
        new_price: f64,
    ) -> Result<SouvenirModel, sea_orm::DbErr> {
        SouvenirDA::update_souvenir(self.db, souvenir_id, new_description, new_price).await
    }

    pub async fn delete_souvenir(
        &self,
        souvenir_id: i32,
    ) -> Result<(), sea_orm::DbErr> {
        SouvenirDA::delete_souvenir(self.db, souvenir_id).await
    }

    pub async fn get_all_souvenirs(&self) -> Result<Vec<SouvenirModel>, sea_orm::DbErr> {
        SouvenirDA::get_all_souvenirs(self.db).await
    }

    pub async fn buy_souvenir(
        &self,
        souvenir_id: i32,
        quantity: i32,
        customer_id: i32,
    ) -> Result<(), sea_orm::DbErr> {
        
        let souvenir_opt = SouvenirEntity::find_by_id(souvenir_id).one(self.db).await?;
      
        if let Some(souvenir_model) = souvenir_opt {
            
            println!("Stock: {}", quantity);
            println!("Stock: {}", souvenir_model.souvenir_stock);
            if quantity > souvenir_model.souvenir_stock {
                return Err(DbErr::Custom("Not enough stock available".into()));
            }
            let souvenir_price = souvenir_model.souvenir_price;  
            let total_price = (quantity as f64) * souvenir_price;  
            let customer = CustomerEntity::find_by_id(customer_id).one(self.db).await?;
            if let Some(cust) = customer {
                if cust.balance < total_price {
                    return Err(DbErr::Custom("Don't Forget to Topup hehe".into()));
                }
            }
            CustomerDA::reduce_balance(self.db, customer_id, total_price).await?;
            SouvenirDA::reduce_stock(self.db, souvenir_id, quantity).await
        }else {
        Err(DbErr::Custom("Souvenir not found".into()))
    }
    }

    pub async fn add_souvenir_to_store(
        &self,
        store_id: i32,
        souvenir_name: String,
        souvenir_description: String,
        souvenir_photo: Vec<u8>,
        souvenir_photo_type: String,
        souvenir_price: f64,
        souvenir_stock: i32,
    ) -> Result<SouvenirModel, sea_orm::DbErr> {
        SouvenirDA::add_souvenir(
            self.db,
            store_id,
            souvenir_name,
            souvenir_description,
            souvenir_photo,
            souvenir_photo_type,
            souvenir_price,
            souvenir_stock,
        )
        .await
    }
        pub async fn get_souvenirs_by_store(
        &self,
        store_id: i32,
    ) -> Result<Vec<SouvenirModel>, sea_orm::DbErr> {
        SouvenirDA::get_souvenirs_by_store(self.db, store_id).await
    }

    pub async fn get_specific_souvenir_detail(
    &self,
    souvenir_id: i32,
) -> Result<SouvenirModel, String> {
    SouvenirEntity::find_by_id(souvenir_id)
        .one(self.db)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "Souvenir not found".to_string())
}   
}
