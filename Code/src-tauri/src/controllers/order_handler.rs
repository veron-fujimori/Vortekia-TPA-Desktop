    use sea_orm::DatabaseConnection;
    use crate::da::order_da::OrderDA;
    use crate::da::order_da::OrderData;
    use crate::models::orders::Model as OrderModel;

    pub struct OrderHandler<'a> {
        db: &'a DatabaseConnection,
    }

    impl<'a> OrderHandler<'a> {
        pub fn new(db: &'a DatabaseConnection) -> Self {
            Self { db }
        }

        pub async fn create_order(
            &self,
            order_data: OrderData,
        ) -> Result<OrderModel, sea_orm::DbErr> {
            OrderDA::create_order(self.db, order_data).await
        }

        pub async fn update_order_status(
            &self,
            order_id: i32,
            new_status: String,
        ) -> Result<OrderModel, sea_orm::DbErr> {
            OrderDA::update_order_status(self.db, order_id, new_status).await
        }

        pub async fn get_all_orders(&self) -> Result<Vec<OrderModel>, sea_orm::DbErr> {
            OrderDA::get_all_orders(self.db).await
        }
    }
