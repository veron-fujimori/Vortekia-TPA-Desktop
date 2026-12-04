use sea_orm::*;
use chrono::Utc;
use crate::models::orders::{Model as OrderModel, ActiveModel as OrderActiveModel, Entity as Order};
use crate::models::order_items::ActiveModel as OrderItemActiveModel;
use crate::models::menu_items::Entity as MenuItemEntity;
use crate::da::customer_da::CustomerDA;
use serde::Deserialize;

#[derive(Debug, Deserialize)]
pub struct OrderData {
    pub restaurant_id: i32,
    pub customer_id: i32,
    pub items: Vec<OrderItemData>,
}

#[derive(Debug, Deserialize)]
pub struct OrderItemData {
    pub menu_item_id: i32,
    pub quantity: i32,
}

pub struct OrderDA;

impl OrderDA {
    pub async fn create_order(
        db: &DatabaseConnection,
        order_data: OrderData,
    ) -> Result<OrderModel, DbErr> {
        let txn = db.begin().await?;
        let order_active = OrderActiveModel {
            order_id: NotSet,
            restaurant_id: Set(order_data.restaurant_id),
            order_date: Set(Utc::now().naive_utc()),
            order_status: Set("Pending".to_string()),
            order_total: Set(0.0),
            ..Default::default()
        };
        let order = order_active.insert(&txn).await?;
        let mut total_price = 0.0;
        for item in order_data.items.iter() {
            let menu_item = MenuItemEntity::find_by_id(item.menu_item_id)
                .one(&txn)
                .await?;
            if let Some(menu_item) = menu_item {
                total_price += menu_item.menu_item_price * (item.quantity as f64);
            } else {
                return Err(DbErr::Custom(format!("Menu item {} not found", item.menu_item_id)));
            }
            let order_item_active = OrderItemActiveModel {
                order_item_id: NotSet,
                order_id: Set(order.order_id),
                menu_item_id: Set(item.menu_item_id),
                quantity: Set(item.quantity),
                ..Default::default()
            };
            order_item_active.insert(&txn).await?;
        }

        CustomerDA::reduce_balance(&txn, order_data.customer_id, total_price).await?;
        let mut order_to_update: OrderActiveModel = order.into();
        order_to_update.order_total = Set(total_price);
        let updated_order = order_to_update.update(&txn).await?;

        txn.commit().await?;
        Ok(updated_order)
    }

     pub async fn get_all_orders(db: &DatabaseConnection) -> Result<Vec<OrderModel>, DbErr> {
        Order::find().all(db).await
    }

    pub async fn update_order_status(
        db: &DatabaseConnection,
        order_id: i32,
        new_status: String,
    ) -> Result<OrderModel, DbErr> {
        let order = Order::find_by_id(order_id).one(db).await?;
        if let Some(model) = order {
            let current_status = model.order_status.to_lowercase();
            let allowed_next = match current_status.as_str() {
                "pending" => "cooking",
                "cooking" => "ready to serve",
                "ready to serve" => "complete",
                "complete" => return Err(DbErr::Custom("Order is already complete".into())),
                _ => return Err(DbErr::Custom("Invalid current status".into())),
            };
            if new_status.to_lowercase() != allowed_next {
                return Err(DbErr::Custom(format!(
                    "Invalid transition. Allowed next status is '{}'",
                    allowed_next
                )));
            }
            let mut active_model: OrderActiveModel = model.into();
            active_model.order_status = Set(new_status);
            active_model.update(db).await
        } else {
            Err(DbErr::Custom("Order not found".into()))
        }
    }
}
