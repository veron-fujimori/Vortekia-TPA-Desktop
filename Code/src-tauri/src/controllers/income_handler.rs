use sea_orm::DatabaseConnection;
use crate::da::income_da::IncomeDA;
use crate::models::income_summary::IncomeSummary;

pub struct IncomeHandler<'a> {
    db: &'a DatabaseConnection,
}

impl<'a> IncomeHandler<'a> {
    pub fn new(db: &'a DatabaseConnection) -> Self {
        Self { db }
    }

    pub async fn get_daily_income(&self) -> Result<Vec<IncomeSummary>, sea_orm::DbErr> {
        IncomeDA::get_daily_income(self.db).await
    }
}
