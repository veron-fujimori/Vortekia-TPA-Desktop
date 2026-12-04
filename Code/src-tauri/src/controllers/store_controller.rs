use sea_orm::DatabaseConnection;
use crate::commands::store_commands::StoreIncome;

use crate::models::store;
use crate::models::store::Model as StoreModel;
use crate::models::store::Entity as StoreEntity;
use crate::da::store_da::StoreDA;

use sea_orm::{DbErr, EntityTrait, QueryFilter, ColumnTrait, ConnectionTrait, ActiveValue::Set, ActiveModelTrait};
use crate::models::souvenir_order::ActiveModel as SouvenirOrderActiveModel;
use crate::models::souvenirs::{Entity as SouvenirEntity, ActiveModel};
use crate::models::customers::{Entity as CustomerEntity, ActiveModel as CustomerActiveModel};

pub struct StoreHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> StoreHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

     pub async fn create_store(
        &self,
        store_name: &str,
        souvenir_details: &str,
        store_photo: Vec<u8>,
        store_photo_type: &str,
        store_location: &str,
        store_opening_time: &str,
        store_closing_time: &str,
        store_status: &str,
        sales_id: Option<String>,
    ) -> Result<StoreModel, sea_orm::DbErr> {
        StoreDA::create_store(
            self.db,
            store_name,
            souvenir_details,
            store_photo,
            store_photo_type,
            store_location,
            store_opening_time,
            store_closing_time,
            store_status,
            sales_id,
        )
        .await
    }

    pub async fn update_store(
        &self,
        store_id: i32,
        new_name: String,
        new_souvenir_details: String,
        new_opening_time: String,
        new_closing_time: String,
        new_photo: Option<Vec<u8>>,
        new_photo_type: Option<String>,
    ) -> Result<StoreModel, sea_orm::DbErr> {
        StoreDA::update_store(
            self.db,
            store_id,
            new_name,
            new_souvenir_details,
            new_opening_time,
            new_closing_time,
            new_photo,
            new_photo_type,
        )
        .await
    }

    pub async fn delete_store(&self, store_id: i32) -> Result<(), sea_orm::DbErr> {
        StoreDA::delete_store(self.db, store_id).await
    }
    pub async fn get_all_stores(&self) -> Result<Vec<StoreModel>, sea_orm::DbErr> {
        StoreDA::get_all_stores(self.db).await
    }

    pub async fn assign_sales(
        &self,
        store_id: i32,
        sales_id: String,
    ) -> Result<StoreModel, sea_orm::DbErr> {
        StoreDA::assign_sales(self.db, store_id, sales_id).await
    }

    pub async fn get_assigned_stores_for_sales(
        &self,
        sales_id: String,
    ) -> Result<Vec<StoreModel>, DbErr> {
        StoreEntity::find()
            .filter(store::Column::SalesId.eq(sales_id))
            .all(self.db)
            .await
    }

     pub async fn get_store_by_config_id(
        &self,
        config_id: String,
    ) -> Result<Option<StoreModel>, DbErr> {
        let numeric_str = config_id.trim().to_uppercase().replace("ST-", "");
        let store_id: i32 = numeric_str.parse().map_err(|_| {
            DbErr::Custom(format!("Invalid store ID: {}", config_id))
        })?;

        StoreEntity::find()
            .filter(store::Column::StoreId.eq(store_id))
            .one(self.db)
            .await
    }

    pub async fn place_souvenir_order(
        &self,
        store_id: i32,
        customer_id: i32,
        items: Vec<(i32, i32)>,
    ) -> Result<(), DbErr> {
        let mut total_cost = 0.0;
        let mut items_to_update = Vec::new();

        for (souvenir_id, quantity) in &items {
            let souvenir = SouvenirEntity::find_by_id(*souvenir_id)
                .one(self.db)
                .await?
                .ok_or(DbErr::Custom(format!("Souvenir with ID {} not found", souvenir_id)))?;

            if souvenir.souvenir_stock < *quantity {
                return Err(DbErr::Custom(format!(
                    "Insufficient stock for souvenir ID {}",
                    souvenir_id
                )));
            }

            total_cost += souvenir.souvenir_price * (*quantity as f64);
            items_to_update.push((souvenir, quantity));
        }

        let customer = CustomerEntity::find_by_id(customer_id)
            .one(self.db)
            .await?
            .ok_or(DbErr::Custom("Customer not found".to_string()))?;

        if customer.balance < total_cost {
            return Err(DbErr::Custom(format!(
                "Insufficient balance. Required: ${}, Available: ${}",
                total_cost, customer.balance
            )));
        }


        let mut customer_active: CustomerActiveModel = customer.into();
        customer_active.balance = Set(customer_active.balance.unwrap() - total_cost);
        customer_active.update(self.db).await?;

        for (souvenir, quantity) in items_to_update {
            let new_order = SouvenirOrderActiveModel {
                store_id: Set(store_id),
                customer_id: Set(customer_id),
                souvenir_id: Set(souvenir.souvenir_id),
                quantity: Set(*quantity),
                ..Default::default()
            };
            new_order.insert(self.db).await?;

            let mut active_souvenir: ActiveModel = souvenir.into();
            active_souvenir.souvenir_stock = Set(active_souvenir.souvenir_stock.unwrap() - quantity);
            active_souvenir.update(self.db).await?;
        }

        Ok(())
    }

    pub async fn get_daily_store_income(&self) -> Result<Vec<StoreIncome>, DbErr> {
        let today = chrono::Local::now().naive_local().date();
        
        let result = self.db
            .query_all(
                sea_orm::Statement::from_string(
                    sea_orm::DatabaseBackend::Postgres,
                    format!(
                        r#"
                    SELECT 
                        s.store_id,
                        s.store_name,
                        COALESCE(SUM(so.quantity * sv.souvenir_price), 0) as daily_income,
                        COUNT(DISTINCT so.order_id) as total_orders
                    FROM store s
                    LEFT JOIN souvenir_order so ON s.store_id = so.store_id 
                        AND DATE(so.created_at) = '{}'
                    LEFT JOIN souvenirs sv ON so.souvenir_id = sv.souvenir_id
                    GROUP BY s.store_id, s.store_name
                    ORDER BY daily_income DESC
                    "#,
                        today
                    ),
                )
            )
            .await?;

        Ok(result
            .into_iter()
            .map(|row| StoreIncome {
                store_id: row.try_get("", "store_id").unwrap_or(0),
                store_name: row.try_get("", "store_name").unwrap_or_default(),
                daily_income: row.try_get("", "daily_income").unwrap_or(0.0),
                total_orders: row.try_get("", "total_orders").unwrap_or(0),
            })
            .collect())
    }

    pub async fn get_sales_assigned_store_income(&self, sales_id: String) -> Result<Vec<StoreIncome>, DbErr> {
        let today = chrono::Local::now().naive_local().date();
        let formatted_date = today.format("%Y-%m-%d").to_string();
        
        println!("Executing query for sales_id: {}, date: {}", sales_id, formatted_date); 

        let result = self.db
            .query_all(
                sea_orm::Statement::from_string(
                    sea_orm::DatabaseBackend::MySql,
                    format!(
                        r#"
                        SELECT 
                            s.store_id,
                            s.store_name,
                            COALESCE(SUM(so.quantity * sv.souvenir_price), 0.0) as daily_income,
                            COUNT(so.order_id) as total_orders
                        FROM store s
                        LEFT JOIN souvenir_order so ON s.store_id = so.store_id 
                            AND DATE(so.created_at) = '{}'
                        LEFT JOIN souvenirs sv ON so.souvenir_id = sv.souvenir_id
                        WHERE s.sales_id = '{}'
                        GROUP BY s.store_id, s.store_name
                        "#,
                        formatted_date, sales_id
                    ),
                )
            )
            .await?;

        println!("Query result: {:?}", result); 

        let stores = result
            .into_iter()
            .map(|row| StoreIncome {
                store_id: row.try_get("", "store_id").unwrap_or(0),
                store_name: row.try_get("", "store_name").unwrap_or_default(),
                daily_income: row.try_get("", "daily_income").unwrap_or(0.0),
                total_orders: row.try_get("", "total_orders").unwrap_or(0),
            })
            .collect();

        
        Ok(stores)
    }
}
