use sea_orm::*;
use crate::models::customers::{Entity as CustomerEntity, Model as CustomerModel, ActiveModel as CustomerActiveModel};
use sea_orm::ActiveValue::Set;
use sea_orm::DbErr;
use rand::Rng;

pub struct  CustomerDA;

impl CustomerDA {
    pub async fn reduce_balance(
    db: &impl ConnectionTrait,
    customer_id: i32,
    amount: f64,
    ) -> Result<(), DbErr> {
        let customer = CustomerEntity::find_by_id(customer_id).one(db).await?;
        if let Some(cust) = customer {
            if cust.balance < amount {
                return Err(DbErr::Custom("Saldo Lu Gak Cukup Hahaha".into()));
            }
            let new_balance = cust.balance - amount;
            let mut active: CustomerActiveModel = cust.into();
            active.balance = Set(new_balance);
            active.update(db).await?;
            Ok(())
        } else {
            Err(DbErr::Custom("Customer not found".into()))
        }
    }
    pub async fn create_customer(
        db: &DatabaseConnection,
        customer_name: String,
    ) -> Result<CustomerModel, DbErr> {
        let txn = db.begin().await?;
        
        let mut customer_id = Self::generate_customer_id();
        let mut attempts = 0;
        loop {
            let new_customer = CustomerActiveModel {
                customer_id: Set(customer_id.clone()),
                customer_name: Set(customer_name.clone()),
                balance: Set(0.0), // balance default 0
                ..Default::default()
            };
            match new_customer.insert(&txn).await {
                Ok(inserted_customer) => {
                    txn.commit().await?;
                    return Ok(inserted_customer);
                },
                Err(e) => {
                    if e.to_string().contains("UNIQUE constraint failed") && attempts < 5 {
                        attempts += 1;
                        customer_id = Self::generate_customer_id();
                        continue;
                    } else {
                        txn.rollback().await?;
                        return Err(e);
                    }
                }
            }
        }
    }

    pub fn generate_customer_id() -> i32 {
        rand::thread_rng().gen_range(10000..=99999)
    }

}
