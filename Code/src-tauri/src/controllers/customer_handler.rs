use sea_orm::DatabaseConnection;
use crate::da::customer_da::CustomerDA;
use crate::models::customers::Model as CustomerModel;
use sea_orm::DbErr;

pub struct CustomerHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> CustomerHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn create_customer(
        &self,
        customer_name: String,
    ) -> Result<CustomerModel, DbErr> {
        CustomerDA::create_customer(self.db, customer_name).await
    }
}
